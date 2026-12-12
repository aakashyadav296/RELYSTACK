import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const COOKIE_NAME = 'relystack_sid';
const RUNTIME_SECRET = process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
  ? process.env.SESSION_SECRET.trim()
  : crypto.randomBytes(32).toString('hex');
const ENC_KEY = crypto.createHash('sha256').update(RUNTIME_SECRET).digest();

interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  landing_path?: string;
}

interface StoredProfile {
  visitorId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  consentStatus: 'pending' | 'accepted' | 'rejected';
  sources: string[];
  attribution: AttributionData;
  createdAt: string;
  updatedAt: string;
}

interface ServerQuote {
  id: string;
  visitorId: string;
  stackType: 'wordpress' | 'woocommerce' | 'multisite' | 'automation_ai';
  siteCount: number;
  slaTier: '4h' | '30m' | '15m';
  addOns: string[];
  estimatedMonthlyUsd: number;
  projectedAnnualSavingsUsd: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}

interface ServerTicket {
  id: string;
  visitorId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  serviceName: string;
  slaTier: '4h' | '30m' | '15m';
  priority: 'standard' | 'high' | 'emergency';
  issueSummary: string;
  status: 'open' | 'in_progress' | 'resolved';
  estimatedMonthlyUsd?: number;
  attribution?: AttributionData;
  createdAt: string;
  updatedAt: string;
}

// Scoped in-memory stores keyed by server-issued visitorId (plus client localStorage fallback for static GitHub Pages)
const quotesByVisitor = new Map<string, ServerQuote[]>();
const ticketsByVisitor = new Map<string, ServerTicket[]>();

function cleanText(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

function isValidPhone(phone: string): boolean {
  if (!phone) return true;
  return /^[+\d\s().\-]{6,32}$/.test(phone);
}

function sanitizeHttpUrl(raw: unknown): string {
  const s = cleanText(raw, 300);
  if (!s) return '';
  const normalized = /^https?:\/\//i.test(s) ? s : `https://${s}`;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.toString().slice(0, 300);
  } catch {
    return '';
  }
}

function encryptSession(payload: StoredProfile): string {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', ENC_KEY, iv);
  const json = JSON.stringify(payload);
  const encrypted = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`;
}

function decryptSession(token: string): StoredProfile | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const iv = Buffer.from(parts[0], 'base64url');
    const tag = Buffer.from(parts[1], 'base64url');
    const data = Buffer.from(parts[2], 'base64url');
    const decipher = crypto.createDecipheriv('aes-256-gcm', ENC_KEY, iv);
    decipher.setAuthTag(tag);
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8');
    const parsed = JSON.parse(decrypted) as StoredProfile;
    if (!parsed || typeof parsed.visitorId !== 'string') return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(header: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function buildCookieHeader(req: Request, value: string, maxAgeSeconds: number): string {
  const isHttps = req.secure || req.get('x-forwarded-proto') === 'https';
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    ...(isHttps
      ? ['Secure', 'SameSite=None', 'Partitioned']
      : ['SameSite=Lax']),
    `Max-Age=${maxAgeSeconds}`,
  ];
  return parts.join('; ');
}

function verifySameOrigin(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.get('origin');
  const forwardedHost = req.get('x-forwarded-host') || req.get('host');
  if (origin && forwardedHost) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== forwardedHost) {
        res.status(403).json({ error: 'Cross-origin request rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid request origin.' });
      return;
    }
  } else if (!req.get('x-requested-with')) {
    res.status(403).json({ error: 'Missing same-origin verification header.' });
    return;
  }
  next();
}

function generateTicketId(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const now = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  const stamp = `${now.getUTCFullYear()}${p(now.getUTCMonth() + 1)}${p(now.getUTCDate())}`;
  const bytes = crypto.randomBytes(4);
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += alphabet[bytes[i] % alphabet.length];
  }
  return `TPM-${stamp}-${rand}`;
}

function computeSlaPricing(
  stackType: ServerQuote['stackType'],
  siteCount: number,
  slaTier: ServerQuote['slaTier'],
  addOns: string[],
): { estimatedMonthlyUsd: number; projectedAnnualSavingsUsd: number } {
  const baseByStack: Record<ServerQuote['stackType'], number> = {
    wordpress: 199,
    woocommerce: 349,
    multisite: 599,
    automation_ai: 499,
  };
  const slaMultiplier: Record<ServerQuote['slaTier'], number> = {
    '4h': 1,
    '30m': 1.45,
    '15m': 1.95,
  };
  const addOnPrices: Record<string, number> = {
    hpos_migration: 120,
    malware_hardening: 95,
    cwv_90_plus: 140,
    crm_whatsapp_bridge: 180,
  };

  const clampedSites = Math.max(1, Math.min(50, Math.round(siteCount)));
  const extraSitesCost = clampedSites > 1 ? (clampedSites - 1) * 75 : 0;
  const addOnTotal = addOns.reduce((sum, key) => sum + (addOnPrices[key] || 0), 0);
  const rawMonthly = (baseByStack[stackType] + extraSitesCost) * slaMultiplier[slaTier] + addOnTotal;
  const estimatedMonthlyUsd = Math.round(rawMonthly);
  // Conservative modeled annual savings (avoided downtime + Zapier/agency consolidation)
  const projectedAnnualSavingsUsd = Math.round(estimatedMonthlyUsd * 4.6 + clampedSites * 1200);
  return { estimatedMonthlyUsd, projectedAnnualSavingsUsd };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Unified security headers (compatible with Vite, Google Fonts, and iframe preview)
  app.use((_req, res, next) => {
    const isDev = process.env.NODE_ENV !== 'production';
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      isDev
        ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
        : "script-src 'self'",
      "connect-src 'self' ws: wss:",
    ].join('; ');
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'accelerometer=(), camera=(), geolocation=(), microphone=(), usb=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, mode: 'express-secured', timestamp: new Date().toISOString() });
  });

  app.get('/api/session/profile', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const rawToken = cookies[COOKIE_NAME];
    const profile = rawToken ? decryptSession(rawToken) : null;
    if (!profile) {
      res.json({ hasSession: false, profile: null });
      return;
    }
    res.json({ hasSession: true, profile });
  });

  app.post('/api/session/profile', verifySameOrigin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const firstName = cleanText(body.firstName, 80);
    const lastName = cleanText(body.lastName, 80);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 32);
    const company = cleanText(body.company, 120);
    const websiteUrl = sanitizeHttpUrl(body.websiteUrl);
    const consentStatus =
      body.consentStatus === 'accepted' || body.consentStatus === 'rejected'
        ? body.consentStatus
        : 'pending';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please enter a valid phone number.' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    const existing = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    const now = new Date().toISOString();
    const rawSources = Array.isArray(body.sources) ? body.sources : [];
    const safeSources = rawSources
      .map((s) => cleanText(s, 30))
      .filter((s) => ['autofill', 'cookie', 'session', 'form', 'extension'].includes(s));
    const mergedSources = Array.from(new Set([...(existing?.sources || []), ...safeSources, 'encrypted_session']));

    const rawAttr = (body.attribution && typeof body.attribution === 'object' ? body.attribution : {}) as Record<string, unknown>;
    const attribution: AttributionData = {
      utm_source: cleanText(rawAttr.utm_source ?? existing?.attribution?.utm_source, 100) || undefined,
      utm_medium: cleanText(rawAttr.utm_medium ?? existing?.attribution?.utm_medium, 100) || undefined,
      utm_campaign: cleanText(rawAttr.utm_campaign ?? existing?.attribution?.utm_campaign, 120) || undefined,
      utm_term: cleanText(rawAttr.utm_term ?? existing?.attribution?.utm_term, 120) || undefined,
      utm_content: cleanText(rawAttr.utm_content ?? existing?.attribution?.utm_content, 120) || undefined,
      gclid: cleanText(rawAttr.gclid ?? existing?.attribution?.gclid, 150) || undefined,
      landing_path: cleanText(rawAttr.landing_path ?? existing?.attribution?.landing_path, 200) || undefined,
    };

    const profile: StoredProfile = {
      visitorId: existing?.visitorId || crypto.randomUUID(),
      firstName: firstName || existing?.firstName || '',
      lastName: lastName || existing?.lastName || '',
      email: email || existing?.email || '',
      phone: phone || existing?.phone || '',
      company: company || existing?.company || '',
      websiteUrl: websiteUrl || existing?.websiteUrl || '',
      consentStatus,
      sources: mergedSources,
      attribution,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    const maxAge = consentStatus === 'accepted' ? 60 * 60 * 24 * 30 : 60 * 60 * 8;
    const encryptedToken = encryptSession(profile);
    res.setHeader('Set-Cookie', buildCookieHeader(req, encryptedToken, maxAge));
    res.json({ ok: true, profile });
  });

  app.delete('/api/session/profile', verifySameOrigin, (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const existing = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    if (existing) {
      quotesByVisitor.delete(existing.visitorId);
      ticketsByVisitor.delete(existing.visitorId);
    }
    res.setHeader('Set-Cookie', buildCookieHeader(req, '', 0));
    res.json({ ok: true });
  });

  app.get('/api/quotes', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    if (!session) {
      res.json({ quotes: [] });
      return;
    }
    res.json({ quotes: quotesByVisitor.get(session.visitorId) || [] });
  });

  app.post('/api/quotes', verifySameOrigin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const stackType = ['wordpress', 'woocommerce', 'multisite', 'automation_ai'].includes(String(body.stackType))
      ? (body.stackType as ServerQuote['stackType'])
      : 'wordpress';
    const slaTier = ['4h', '30m', '15m'].includes(String(body.slaTier))
      ? (body.slaTier as ServerQuote['slaTier'])
      : '30m';
    const siteCount = Number(body.siteCount) || 1;
    const addOns = Array.isArray(body.addOns)
      ? body.addOns.map((a) => cleanText(a, 40)).filter(Boolean).slice(0, 6)
      : [];

    const firstName = cleanText(body.firstName, 80);
    const lastName = cleanText(body.lastName, 80);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 32);

    if (!isValidEmail(email) || !isValidPhone(phone)) {
      res.status(400).json({ error: 'Invalid contact details on quote request.' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    let session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    const now = new Date().toISOString();
    if (!session) {
      session = {
        visitorId: crypto.randomUUID(),
        firstName,
        lastName,
        email,
        phone,
        company: '',
        websiteUrl: '',
        consentStatus: 'pending',
        sources: ['encrypted_session'],
        attribution: {},
        createdAt: now,
        updatedAt: now,
      };
    } else {
      session = {
        ...session,
        firstName: firstName || session.firstName,
        lastName: lastName || session.lastName,
        email: email || session.email,
        phone: phone || session.phone,
        updatedAt: now,
      };
    }

    const pricing = computeSlaPricing(stackType, siteCount, slaTier, addOns);
    const quote: ServerQuote = {
      id: `Q-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      visitorId: session.visitorId,
      stackType,
      siteCount: Math.max(1, Math.min(50, Math.round(siteCount))),
      slaTier,
      addOns,
      estimatedMonthlyUsd: pricing.estimatedMonthlyUsd,
      projectedAnnualSavingsUsd: pricing.projectedAnnualSavingsUsd,
      firstName: session.firstName,
      lastName: session.lastName,
      email: session.email,
      phone: session.phone,
      createdAt: now,
    };

    const existingQuotes = quotesByVisitor.get(session.visitorId) || [];
    quotesByVisitor.set(session.visitorId, [quote, ...existingQuotes].slice(0, 20));
    res.setHeader('Set-Cookie', buildCookieHeader(req, encryptSession(session), 60 * 60 * 24 * 30));
    res.status(201).json({ ok: true, quote, profile: session });
  });

  app.get('/api/tickets', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    if (!session) {
      res.json({ tickets: [] });
      return;
    }
    res.json({ tickets: ticketsByVisitor.get(session.visitorId) || [] });
  });

  app.post('/api/tickets', verifySameOrigin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const firstName = cleanText(body.firstName, 80);
    const lastName = cleanText(body.lastName, 80);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 32);
    const company = cleanText(body.company, 120);
    const websiteUrl = sanitizeHttpUrl(body.websiteUrl);
    const serviceName = cleanText(body.serviceName, 140) || 'WordPress Emergency Support';
    const slaTier = ['4h', '30m', '15m'].includes(String(body.slaTier))
      ? (body.slaTier as ServerTicket['slaTier'])
      : '30m';
    const priority = ['standard', 'high', 'emergency'].includes(String(body.priority))
      ? (body.priority as ServerTicket['priority'])
      : 'high';
    const issueSummary = cleanText(body.issueSummary, 2000);
    const estimatedMonthlyUsd = typeof body.estimatedMonthlyUsd === 'number' ? Math.round(body.estimatedMonthlyUsd) : undefined;

    if (!firstName || !email || !isValidEmail(email)) {
      res.status(400).json({ error: 'First name and a valid email address are required.' });
      return;
    }
    if (!isValidPhone(phone)) {
      res.status(400).json({ error: 'Please provide a valid phone number.' });
      return;
    }
    if (!issueSummary || issueSummary.length < 10) {
      res.status(400).json({ error: 'Please describe the issue or scope (at least 10 characters).' });
      return;
    }

    const cookies = parseCookies(req.headers.cookie);
    let session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    const now = new Date().toISOString();
    if (!session) {
      session = {
        visitorId: crypto.randomUUID(),
        firstName,
        lastName,
        email,
        phone,
        company,
        websiteUrl,
        consentStatus: 'pending',
        sources: ['form', 'encrypted_session'],
        attribution: {},
        createdAt: now,
        updatedAt: now,
      };
    } else {
      session = {
        ...session,
        firstName,
        lastName: lastName || session.lastName,
        email,
        phone: phone || session.phone,
        company: company || session.company,
        websiteUrl: websiteUrl || session.websiteUrl,
        sources: Array.from(new Set([...session.sources, 'form', 'encrypted_session'])),
        updatedAt: now,
      };
    }

    const ticket: ServerTicket = {
      id: generateTicketId(),
      visitorId: session.visitorId,
      firstName,
      lastName,
      email,
      phone,
      company,
      websiteUrl,
      serviceName,
      slaTier,
      priority,
      issueSummary,
      status: 'open',
      estimatedMonthlyUsd,
      attribution: session.attribution,
      createdAt: now,
      updatedAt: now,
    };

    const existingTickets = ticketsByVisitor.get(session.visitorId) || [];
    ticketsByVisitor.set(session.visitorId, [ticket, ...existingTickets].slice(0, 50));
    res.setHeader('Set-Cookie', buildCookieHeader(req, encryptSession(session), 60 * 60 * 24 * 30));
    res.status(201).json({ ok: true, ticket, profile: session });
  });

  app.patch('/api/tickets/:id', verifySameOrigin, (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    if (!session) {
      res.status(401).json({ error: 'No active visitor session.' });
      return;
    }
    const id = cleanText(req.params.id, 40);
    const status = req.body?.status;
    if (!['open', 'in_progress', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid ticket status.' });
      return;
    }
    const list = ticketsByVisitor.get(session.visitorId) || [];
    const target = list.find((t) => t.id === id);
    if (!target) {
      res.status(404).json({ error: 'Ticket not found in your session.' });
      return;
    }
    target.status = status;
    target.updatedAt = new Date().toISOString();
    res.json({ ok: true, ticket: target });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RelyStack server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start RelyStack server:', err);
  process.exit(1);
});
