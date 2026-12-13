import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import dns from 'dns/promises';
import net from 'net';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const COOKIE_NAME = 'relystack_sid';
const RUNTIME_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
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

interface TicketComment {
  id: string;
  author: string;
  from: 'admin' | 'client';
  text: string;
  ts: string;
}

interface TicketAttachment {
  id: string;
  name: string;
  size: number;
  author: string;
  ts: string;
}

interface ServerTicket {
  id: string;
  visitorId: string;
  firstName: string;
  lastName: string;
  name?: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  serviceName: string;
  subject?: string;
  slaTier: '4h' | '30m' | '15m';
  priority: 'standard' | 'high' | 'emergency';
  issueSummary: string;
  status: 'open' | 'in_progress' | 'resolved';
  paymentStatus?: 'unpaid' | 'requested' | 'paid';
  payLink?: string;
  coinbaseUrl?: string;
  estimatedMonthlyUsd?: number;
  magicToken?: string;
  attribution?: AttributionData;
  comments?: TicketComment[];
  attachments?: TicketAttachment[];
  createdAt: string;
  updatedAt: string;
}

interface ServerLead {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  serviceName: string;
  packageName: string;
  estimatedAmountUsd: number;
  status: 'new' | 'contacted' | 'qualified' | 'paid' | 'archived';
  notes: string;
  attribution?: AttributionData;
  payLink?: string;
  coinbaseUrl?: string;
  createdAt: string;
  updatedAt: string;
}

interface ChatMessage {
  id: string;
  from: 'visitor' | 'bot' | 'engineer';
  text: string;
  ts: string;
}

interface ChatSession {
  session: string;
  name: string;
  page: string;
  lang: string;
  tz: string;
  unread: boolean;
  updatedAt: string;
  messages: ChatMessage[];
}

interface PageviewEvent {
  vid: string;
  path: string;
  title: string;
  utm_source?: string;
  ts: string;
}

interface PayPalWebhookLog {
  id: string;
  eventType: string;
  orderId: string;
  amountUsd: number;
  status: string;
  ts: string;
}

interface StoredPaymentLink {
  token: string;
  checkoutUrl: string;
  paypalUrl: string;
  coinbaseUrl: string;
  amountUsd: number;
  description: string;
  method: 'both' | 'paypal' | 'coinbase';
  ticketId?: string;
  leadId?: string;
  recipientName?: string;
  email?: string;
  status: 'active' | 'paid';
  createdAt: string;
}

// Local Express stores (scoped for privacy, synchronized with upstream API when available)
const quotesByVisitor = new Map<string, ServerQuote[]>();
const ticketsByVisitor = new Map<string, ServerTicket[]>();
const allTicketsById = new Map<string, ServerTicket>();
const leadsById = new Map<string, ServerLead>();
const chatSessions = new Map<string, ChatSession>();
const pageviews: PageviewEvent[] = [];
const paypalLogs: PayPalWebhookLog[] = [];
const paymentLinksByToken = new Map<string, StoredPaymentLink>();

const siteConfig = {
  agent_online: true,
  response_minutes: 3,
  paypal_handle: process.env.PAYPAL_ME_HANDLE || 'RelyStackSupport',
  billing_email: 'aakashyadav2963@gmail.com',
  coinbase_checkout_id: (process.env.COINBASE_CHECKOUT_ID || '').trim(),
  coinbase_enabled: true,
  currency: 'USD',
  link_mode: 'paypal.me',
};

// Server-side Admin Auth state
let claimedAdminCreds: { salt: string; hash: string } | null = null;
const adminTokens = new Map<string, number>();
const adminAuthAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAdminRateLimit(ip: string): boolean {
  const now = Date.now();
  const rec = adminAuthAttempts.get(ip);
  if (!rec || rec.resetAt < now) {
    return true;
  }
  return rec.count < 10;
}

function recordAdminAuthFailure(ip: string): void {
  const now = Date.now();
  const rec = adminAuthAttempts.get(ip);
  if (!rec || rec.resetAt < now) {
    adminAuthAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    rec.count += 1;
  }
}

function clearAdminAuthFailures(ip: string): void {
  adminAuthAttempts.delete(ip);
}

function safeEqualHexOrText(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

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

function isPrivateIpAddress(ip: string): boolean {
  if (!net.isIP(ip)) return true;
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.') || ip.startsWith('127.') || ip.startsWith('169.254.') || ip.startsWith('192.168.')) {
    return true;
  }
  if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) return true;
  const lower = ip.toLowerCase();
  if (lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80') || lower.startsWith('::ffff:127.') || lower.startsWith('::ffff:10.')) {
    return true;
  }
  return false;
}

async function assertSafeExternalUrl(rawUrl: string): Promise<URL> {
  const parsed = new URL(rawUrl);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS URLs are permitted.');
  }
  const host = parsed.hostname.toLowerCase();
  if (host === 'localhost' || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Private or local hostnames are blocked.');
  }
  if (net.isIP(host) && isPrivateIpAddress(host)) {
    throw new Error('Private IP addresses are blocked.');
  }
  const resolved = await dns.lookup(host, { all: true }).catch(() => []);
  if (!resolved.length) {
    throw new Error('Could not resolve target domain via DNS.');
  }
  for (const addr of resolved) {
    if (isPrivateIpAddress(addr.address)) {
      throw new Error('Target domain resolved to a private network address.');
    }
  }
  return parsed;
}

function resolveUpstreamBase(): string {
  const envBase = (process.env.WP_SUPPORT_API_BASE || '').trim().replace(/\/+$/, '');
  if (envBase) return envBase;
  try {
    const filePath = path.resolve(process.cwd(), 'public', 'api-base.json');
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8')) as { api_base?: string };
      if (parsed.api_base) return String(parsed.api_base).trim().replace(/\/+$/, '');
    }
  } catch {
    // ignore
  }
  return '';
}

async function fetchUpstream<T = Record<string, unknown>>(
  apiPath: string,
  options: { method?: string; body?: unknown; includeAdminKey?: boolean; timeoutMs?: number } = {},
): Promise<{ ok: boolean; status: number; data: T | null }> {
  const base = resolveUpstreamBase();
  if (!base) return { ok: false, status: 503, data: null };
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), options.timeoutMs || 4500);
  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (options.includeAdminKey && process.env.WP_SUPPORT_ADMIN_KEY) {
      headers['x-wps-admin'] = process.env.WP_SUPPORT_ADMIN_KEY.trim();
    }
    const res = await fetch(`${base}${apiPath}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: ctl.signal,
    });
    const text = await res.text();
    let data: T | null = null;
    try {
      data = text ? (JSON.parse(text) as T) : null;
    } catch {
      data = null;
    }
    return { ok: res.ok, status: res.status, data };
  } catch {
    return { ok: false, status: 504, data: null };
  } finally {
    clearTimeout(timer);
  }
}

function getBearerToken(req: Request): string {
  const auth = req.get('authorization') || '';
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}

function isAdminAuthenticated(req: Request): boolean {
  const token = getBearerToken(req);
  if (!token) return false;
  const exp = adminTokens.get(token);
  if (!exp || exp < Date.now()) {
    adminTokens.delete(token);
    return false;
  }
  return true;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function verifyPasscode(candidate: string): boolean {
  const envPass = (process.env.ADMIN_PASSCODE || '').trim();
  if (envPass) {
    const a = crypto.createHash('sha256').update(candidate).digest();
    const b = crypto.createHash('sha256').update(envPass).digest();
    return crypto.timingSafeEqual(a, b);
  }
  if (!claimedAdminCreds) return false;
  const derived = crypto.scryptSync(candidate, claimedAdminCreds.salt, 64);
  const stored = Buffer.from(claimedAdminCreds.hash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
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
    ...(isHttps ? ['Secure', 'SameSite=None', 'Partitioned'] : ['SameSite=Lax']),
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
  const projectedAnnualSavingsUsd = Math.round(estimatedMonthlyUsd * 4.6 + clampedSites * 1200);
  return { estimatedMonthlyUsd, projectedAnnualSavingsUsd };
}

function generateTriageReply(text: string): string {
  const q = text.toLowerCase();
  if (/hack|malware|500|down|critical|broken|virus|redirect/.test(q)) {
    return 'Emergency WordPress triage queued. Our $29 / 30-min fix covers HTTP 500 errors, checksum verification, malware cleanup, and WAF hardening with median 12-minute response. Share your site URL or open Microsoft Teams chat to begin right now.';
  }
  if (/n8n|zapier|workflow|webhook|automation/.test(q)) {
    return 'Managed n8n plans start at $99/mo (Starter Dockerized VPS), $249/mo (Growth + 4 custom workflows/mo), and $499/mo (Enterprise HA Cluster). Zero per-task billing. Want us to migrate existing Zapier flows or build CRM bridges?';
  }
  if (/agent|marketing|sales|audit|ai|librechat|rag|mcp/.test(q)) {
    return 'We deploy four specialized Business AI Agents: Marketing Agent ($195/mo), Sales Agent ($249/mo), Website Audit Agent ($149/mo), and Website Operations Agent ($299/mo)—all running on infrastructure you control.';
  }
  if (/woo|hpos|checkout|cart|speed|slow|cwv|vitals/.test(q)) {
    return 'For WooCommerce stores we migrate orders cleanly to HPOS, configure Redis object caching, and tune Core Web Vitals for sub-800ms checkout. Hourly rate is $49/hr or covered under Silver ($499/yr) / Gold ($870/yr).';
  }
  if (/price|cost|plan|quote|pay/.test(q)) {
    return 'Pay-as-you-go starts at $29/30-min or $49/hr. Subscription retainers span Basic ($195/6mo), Silver ($499/yr), Gold ($870/yr), Lifetime ($1,399), and Platinum Enterprise ($2,849/5yr). All backed by a 30-day money-back guarantee.';
  }
  return 'Thanks for reaching out to RelyStack Engineering. An engineer can review your WordPress, WooCommerce, Managed n8n, or AI setup right away—reply with your domain or escalate to Microsoft Teams for instant live screen-share.';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(
    express.json({
      limit: '128kb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    }),
  );

  app.use((_req, res, next) => {
    const isDev = process.env.NODE_ENV !== 'production';
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "img-src 'self' data: blob: https:",
      "font-src 'self' data: https://fonts.gstatic.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      isDev ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'" : "script-src 'self'",
      "connect-src 'self' https://api.coingecko.com ws: wss:",
    ].join('; ');
    res.setHeader('Content-Security-Policy', csp);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'accelerometer=(), camera=(), geolocation=(), microphone=(), usb=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  // ── Health & Public Config ───────────────────────────────────────────────────
  app.get('/api/health', async (_req, res) => {
    const upstream = await fetchUpstream<{ ok?: boolean; tickets?: number; messages?: number; leads?: number }>(
      '/api/health',
      { timeoutMs: 2500 },
    );
    res.json({
      ok: true,
      mode: upstream.ok ? 'express-synced' : 'express-local',
      upstreamConnected: upstream.ok,
      upstreamStats: upstream.data,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/config', async (_req, res) => {
    const upstream = await fetchUpstream<Record<string, unknown>>('/api/config', { timeoutMs: 2000 });
    res.json({
      ...siteConfig,
      ...(upstream.ok && upstream.data ? upstream.data : {}),
    });
  });

  // ── Admin Auth & Bootstrap ───────────────────────────────────────────────────
  app.get('/api/admin/status', async (req, res) => {
    const envConfigured = Boolean((process.env.ADMIN_PASSCODE || '').trim());
    const configured = envConfigured || claimedAdminCreds !== null;
    const authenticated = isAdminAuthenticated(req);
    const upstream = await fetchUpstream('/api/health', { timeoutMs: 2000 });
    res.json({
      configured,
      needsBootstrap: !configured,
      authenticated,
      upstreamConnected: upstream.ok,
    });
  });

  app.post('/api/admin/bootstrap', verifySameOrigin, (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAdminRateLimit(ip)) {
      res.status(429).json({ error: 'Too many authentication attempts. Try again in 15 minutes.' });
      return;
    }
    if ((process.env.ADMIN_PASSCODE || '').trim() || claimedAdminCreds !== null) {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = cleanText(req.body?.passcode, 128);
    if (passcode.length < 8) {
      recordAdminAuthFailure(ip);
      res.status(400).json({ error: 'Choose an admin passcode with at least 8 characters.' });
      return;
    }
    clearAdminAuthFailures(ip);
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
    claimedAdminCreds = { salt, hash };

    const token = crypto.randomBytes(32).toString('hex');
    adminTokens.set(token, Date.now() + 1000 * 60 * 60 * 24);
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/login', verifySameOrigin, (req, res) => {
    const ip = req.ip || 'unknown';
    if (!checkAdminRateLimit(ip)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }
    const passcode = cleanText(req.body?.passcode, 128);
    if (!passcode || !verifyPasscode(passcode)) {
      recordAdminAuthFailure(ip);
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    clearAdminAuthFailures(ip);
    const token = crypto.randomBytes(32).toString('hex');
    adminTokens.set(token, Date.now() + 1000 * 60 * 60 * 24);
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', verifySameOrigin, (req, res) => {
    const token = getBearerToken(req);
    if (token) adminTokens.delete(token);
    res.json({ ok: true });
  });

  // ── Session Profile Hydration ────────────────────────────────────────────────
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

  // ── SLA Quotes ───────────────────────────────────────────────────────────────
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

  // ── Public Ticketing & Live Upstream Sync ────────────────────────────────────
  app.get('/api/tickets', (req, res) => {
    const cookies = parseCookies(req.headers.cookie);
    const session = cookies[COOKIE_NAME] ? decryptSession(cookies[COOKIE_NAME]) : null;
    if (!session) {
      res.json({ tickets: [] });
      return;
    }
    res.json({ tickets: ticketsByVisitor.get(session.visitorId) || [] });
  });

  app.get('/api/tickets/track', async (req, res) => {
    const token = cleanText(req.query.token, 120);
    if (!token) {
      res.status(400).json({ error: 'Tracking token or ticket ID is required.' });
      return;
    }
    const upstream = await fetchUpstream<{ ticket?: unknown }>(
      `/api/tickets/track?token=${encodeURIComponent(token)}`,
      { timeoutMs: 3500 },
    );
    if (upstream.ok && upstream.data) {
      res.json(upstream.data);
      return;
    }
    const localMatch = Array.from(allTicketsById.values()).find(
      (t) => t.id.toUpperCase() === token.toUpperCase() || t.magicToken === token,
    );
    if (!localMatch) {
      res.status(404).json({ error: 'Ticket not found.' });
      return;
    }
    res.json({ ok: true, ticket: localMatch });
  });

  app.post('/api/tickets', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const firstName = cleanText(body.firstName, 80);
    const lastName = cleanText(body.lastName, 80);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 32);
    const company = cleanText(body.company, 120);
    const websiteUrl = sanitizeHttpUrl(body.websiteUrl);
    const serviceName = cleanText(body.serviceName || body.subject, 140) || 'WordPress Emergency Support';
    const slaTier = ['4h', '30m', '15m'].includes(String(body.slaTier))
      ? (body.slaTier as ServerTicket['slaTier'])
      : '30m';
    const priority = ['standard', 'high', 'emergency'].includes(String(body.priority))
      ? (body.priority as ServerTicket['priority'])
      : 'high';
    const issueSummary = cleanText(body.issueSummary || body.description || body.message, 2000);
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

    const fullName = `${firstName} ${lastName}`.trim();
    const upstream = await fetchUpstream<{ ticket?: { id?: string }; id?: string }>('/api/tickets', {
      method: 'POST',
      body: {
        name: fullName,
        email,
        phone,
        site_url: websiteUrl,
        subject: serviceName,
        description: issueSummary,
        priority,
        slaTier,
        company,
      },
    });

    const ticketId = cleanText(upstream.data?.ticket?.id || upstream.data?.id, 40) || generateTicketId();
    const ticket: ServerTicket = {
      id: ticketId,
      visitorId: session.visitorId,
      firstName,
      lastName,
      name: fullName,
      email,
      phone,
      company,
      websiteUrl,
      serviceName,
      subject: serviceName,
      slaTier,
      priority,
      issueSummary,
      status: 'open',
      paymentStatus: 'unpaid',
      estimatedMonthlyUsd,
      magicToken: crypto.randomBytes(12).toString('hex'),
      attribution: session.attribution,
      comments: [],
      attachments: [],
      createdAt: now,
      updatedAt: now,
    };

    allTicketsById.set(ticket.id, ticket);
    const existingTickets = ticketsByVisitor.get(session.visitorId) || [];
    ticketsByVisitor.set(session.visitorId, [ticket, ...existingTickets].slice(0, 50));

    res.setHeader('Set-Cookie', buildCookieHeader(req, encryptSession(session), 60 * 60 * 24 * 30));
    res.status(201).json({
      ok: true,
      syncedUpstream: upstream.ok,
      ticket,
      profile: session,
    });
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

  // ── Public Lead Intake & PayPal/Coinbase Checkout ────────────────────────────
  const handleLeadIntake = async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const firstName = cleanText(body.firstName || body.name, 80);
    const lastName = cleanText(body.lastName, 80);
    const email = cleanText(body.email, 254).toLowerCase();
    const phone = cleanText(body.phone, 32);
    const company = cleanText(body.company, 120);
    const websiteUrl = sanitizeHttpUrl(body.websiteUrl || body.site_url);
    const serviceName = cleanText(body.serviceName || body.service || 'WordPress Support', 140);
    const packageName = cleanText(body.packageName || body.package || 'Custom Quote', 100);
    const estimatedAmountUsd = Math.max(0, Math.min(50000, Number(body.estimatedAmountUsd || body.amount || 0) || 0));
    const notes = cleanText(body.notes || body.message, 1500);

    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }

    const upstream = await fetchUpstream<{ lead?: { id?: string }; id?: string }>('/api/leads/intake', {
      method: 'POST',
      body: {
        name: `${firstName} ${lastName}`.trim() || email,
        firstName,
        lastName,
        email,
        phone,
        company,
        site_url: websiteUrl,
        service: serviceName,
        package: packageName,
        amount: estimatedAmountUsd,
        notes,
        utm_source: cleanText(body.utm_source, 80),
        utm_medium: cleanText(body.utm_medium, 80),
        utm_campaign: cleanText(body.utm_campaign, 120),
        gclid: cleanText(body.gclid, 150),
      },
    });

    const id = cleanText(upstream.data?.lead?.id || upstream.data?.id, 40) || `L-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const now = new Date().toISOString();
    const lead: ServerLead = {
      id,
      name: `${firstName} ${lastName}`.trim() || email,
      firstName,
      lastName,
      email,
      phone,
      company,
      websiteUrl,
      serviceName,
      packageName,
      estimatedAmountUsd,
      status: 'new',
      notes,
      payLink: estimatedAmountUsd > 0 ? `https://paypal.me/${siteConfig.paypal_handle}/${estimatedAmountUsd}USD` : undefined,
      createdAt: now,
      updatedAt: now,
    };
    leadsById.set(lead.id, lead);
    res.status(201).json({ ok: true, syncedUpstream: upstream.ok, lead });
  };

  app.post('/api/leads', verifySameOrigin, handleLeadIntake);
  app.post('/api/leads/intake', verifySameOrigin, handleLeadIntake);

  const buildRequestOrigin = (req: Request): string => {
    const appUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
    if (appUrl) return appUrl;
    const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
    const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
    return `${proto}://${host}`;
  };

  const getPayPalAccessToken = async (): Promise<string | null> => {
    const cid = (process.env.PAYPAL_CLIENT_ID || '').trim();
    const secret = (process.env.PAYPAL_CLIENT_SECRET || '').trim();
    if (!cid || !secret) return null;
    const base = (process.env.PAYPAL_API_BASE || 'https://api-m.paypal.com').replace(/\/+$/, '');
    try {
      const auth = Buffer.from(`${cid}:${secret}`).toString('base64');
      const r = await fetch(`${base}/v1/oauth2/token`, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: 'grant_type=client_credentials',
      });
      if (!r.ok) return null;
      const data = (await r.json()) as { access_token?: string };
      return data.access_token || null;
    } catch {
      return null;
    }
  };

  const createCoinbaseHostedCharge = async (opts: {
    name: string;
    description: string;
    amountUsd: number;
    ticketId?: string;
    email?: string;
    origin?: string;
  }): Promise<{
    chargeId: string;
    code: string;
    hostedUrl: string;
    provider: 'coinbase-api' | 'upstream' | 'coinbase-checkout' | 'express-crypto';
    expiresAt: string;
    addresses: Record<string, string>;
  }> => {
    const cbKey = (process.env.COINBASE_COMMERCE_API_KEY || '').trim();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000).toISOString();

    if (cbKey) {
      try {
        const cbRes = await fetch('https://api.commerce.coinbase.com/charges', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-CC-Api-Key': cbKey,
            'X-CC-Version': '2018-03-22',
          },
          body: JSON.stringify({
            name: opts.name.slice(0, 100),
            description: opts.description.slice(0, 200),
            pricing_type: 'fixed_price',
            local_price: { amount: opts.amountUsd.toFixed(2), currency: 'USD' },
            metadata: {
              ticket_id: opts.ticketId || '',
              customer_email: opts.email || '',
            },
            redirect_url: opts.origin ? `${opts.origin}/checkout/ticket.html` : undefined,
          }),
        });
        if (cbRes.ok) {
          const parsed = (await cbRes.json()) as {
            data?: {
              id?: string;
              code?: string;
              hosted_url?: string;
              expires_at?: string;
              addresses?: Record<string, string>;
            };
          };
          if (parsed.data?.hosted_url) {
            return {
              chargeId: parsed.data.id || `CB-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
              code: parsed.data.code || `RS${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
              hostedUrl: parsed.data.hosted_url,
              provider: 'coinbase-api',
              expiresAt: parsed.data.expires_at || expiresAt,
              addresses: parsed.data.addresses || {},
            };
          }
        }
      } catch {
        // fallback cleanly
      }
    }

    const upstream = await fetchUpstream<{
      chargeId?: string;
      id?: string;
      code?: string;
      hostedUrl?: string;
      hosted_url?: string;
    }>('/api/coinbase/charges', {
      method: 'POST',
      body: {
        name: opts.name,
        description: opts.description,
        amount: opts.amountUsd,
        currency: 'USD',
        ticket_id: opts.ticketId,
        email: opts.email,
      },
      timeoutMs: 3500,
    });

    const upHosted = sanitizeHttpUrl(upstream.data?.hostedUrl || upstream.data?.hosted_url);
    const code = cleanText(upstream.data?.code, 24) || `CB${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const chargeId = cleanText(upstream.data?.chargeId || upstream.data?.id, 60) || `CB-${code}`;

    if (upstream.ok && upHosted) {
      return {
        chargeId,
        code,
        hostedUrl: upHosted,
        provider: 'upstream',
        expiresAt,
        addresses: {},
      };
    }

    if (siteConfig.coinbase_checkout_id) {
      return {
        chargeId,
        code: siteConfig.coinbase_checkout_id,
        hostedUrl: `https://commerce.coinbase.com/checkout/${encodeURIComponent(siteConfig.coinbase_checkout_id)}`,
        provider: 'coinbase-checkout',
        expiresAt,
        addresses: {},
      };
    }

    const fallbackHosted = opts.origin
      ? `${opts.origin}/checkout/ticket.html?amount=${encodeURIComponent(String(opts.amountUsd))}${opts.ticketId ? `&ticket=${encodeURIComponent(opts.ticketId)}` : ''}`
      : `https://commerce.coinbase.com/`;

    return {
      chargeId,
      code,
      hostedUrl: fallbackHosted,
      provider: 'express-crypto',
      expiresAt,
      addresses: {},
    };
  };

  app.post('/api/paypal/orders', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const amountUsd = Math.max(1, Math.min(25000, Number(body.amountUsd || 29) || 29));
    const description = cleanText(body.description || 'RelyStack Engineering Plan', 160);
    const ticketId = cleanText(body.ticketId, 40);
    const email = cleanText(body.email, 254).toLowerCase();

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid billing email is required.' });
      return;
    }

    let orderId = '';
    let approvalUrl = '';
    let provider = 'paypal-me';

    const accessToken = await getPayPalAccessToken();
    if (accessToken) {
      try {
        const base = (process.env.PAYPAL_API_BASE || 'https://api-m.paypal.com').replace(/\/+$/, '');
        const ppApi = await fetch(`${base}/v2/checkout/orders`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            intent: 'CAPTURE',
            purchase_units: [
              {
                reference_id: ticketId || undefined,
                description: description.slice(0, 127),
                amount: { currency_code: 'USD', value: amountUsd.toFixed(2) },
              },
            ],
          }),
        });
        if (ppApi.ok) {
          const ppData = (await ppApi.json()) as {
            id?: string;
            links?: { rel: string; href: string }[];
          };
          if (ppData.id) {
            orderId = ppData.id;
            approvalUrl = ppData.links?.find((l) => l.rel === 'approve')?.href || '';
            provider = 'paypal-rest';
          }
        }
      } catch {
        // fall through to upstream/fallback
      }
    }

    const upstream =
      !orderId
        ? await fetchUpstream<{ id?: string; approvalUrl?: string; approve_url?: string }>(
            '/api/paypal/orders',
            {
              method: 'POST',
              body: { amount: amountUsd, currency: 'USD', description, ticket_id: ticketId, email },
            },
          )
        : { ok: false, status: 0, data: null };

    if (!orderId) {
      orderId =
        cleanText(upstream.data?.id, 60) || `PP-${crypto.randomBytes(5).toString('hex').toUpperCase()}`;
      approvalUrl =
        sanitizeHttpUrl(upstream.data?.approvalUrl || upstream.data?.approve_url) ||
        `https://www.paypal.com/paypalme/${siteConfig.paypal_handle}/${amountUsd}USD`;
      if (upstream.ok) provider = 'upstream';
    } else if (!approvalUrl) {
      approvalUrl = `https://www.paypal.com/paypalme/${siteConfig.paypal_handle}/${amountUsd}USD`;
    }

    const existingTicket = ticketId ? allTicketsById.get(ticketId) : undefined;
    if (existingTicket) {
      existingTicket.paymentStatus = 'requested';
      existingTicket.payLink = approvalUrl;
      existingTicket.updatedAt = new Date().toISOString();
    }

    paypalLogs.unshift({
      id: `WH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: 'CHECKOUT.ORDER.CREATED',
      orderId,
      amountUsd,
      status: 'created',
      ts: new Date().toISOString(),
    });

    res.status(201).json({
      ok: true,
      syncedUpstream: upstream.ok,
      provider,
      orderId,
      amountUsd,
      currency: 'USD',
      approvalUrl,
      status: 'CREATED',
    });
  });

  app.post('/api/paypal/orders/:orderId/capture', verifySameOrigin, async (req, res) => {
    const orderId = cleanText(req.params.orderId, 64);
    const ticketId = cleanText(req.body?.ticketId, 40);
    const amountUsd = Math.max(1, Math.min(25000, Number(req.body?.amountUsd || 29) || 29));
    if (!orderId) {
      res.status(400).json({ error: 'Order ID is required.' });
      return;
    }

    const accessToken = await getPayPalAccessToken();
    let capturedViaRest = false;
    if (accessToken && !orderId.startsWith('PP-')) {
      try {
        const base = (process.env.PAYPAL_API_BASE || 'https://api-m.paypal.com').replace(/\/+$/, '');
        const r = await fetch(`${base}/v2/checkout/orders/${encodeURIComponent(orderId)}/capture`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        });
        capturedViaRest = r.ok;
      } catch {
        // continue
      }
    }

    const upstream = await fetchUpstream(`/api/paypal/orders/${encodeURIComponent(orderId)}/capture`, {
      method: 'POST',
      body: { ticketId, amountUsd },
    });

    const verified = capturedViaRest || upstream.ok || isAdminAuthenticated(req);

    if (ticketId) {
      const t = allTicketsById.get(ticketId);
      if (t) {
        t.paymentStatus = verified ? 'paid' : 'requested';
        t.updatedAt = new Date().toISOString();
      }
    }

    paypalLogs.unshift({
      id: `WH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: verified ? 'PAYMENT.CAPTURE.COMPLETED' : 'PAYMENT.CAPTURE.PENDING_VERIFICATION',
      orderId,
      amountUsd,
      status: verified ? 'completed' : 'pending_verification',
      ts: new Date().toISOString(),
    });

    res.json({
      ok: true,
      orderId,
      ticketId,
      verified,
      status: verified ? 'COMPLETED' : 'PENDING_VERIFICATION',
      provider: capturedViaRest ? 'paypal-rest' : upstream.ok ? 'upstream' : 'manual-verification',
    });
  });

  app.post('/api/coinbase/charges', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const amountUsd = Math.max(1, Math.min(25000, Number(body.amountUsd || 29) || 29));
    const description = cleanText(body.description || 'RelyStack Crypto Invoice', 180);
    const ticketId = cleanText(body.ticketId, 40);
    const email = cleanText(body.email, 254).toLowerCase();
    const asset = cleanText(body.asset || 'USDC', 12).toUpperCase();

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Valid billing email is required.' });
      return;
    }

    const charge = await createCoinbaseHostedCharge({
      name: `RelyStack ${ticketId || 'Order'}`,
      description,
      amountUsd,
      ticketId,
      email,
      origin: buildRequestOrigin(req),
    });

    if (ticketId) {
      const existingTicket = allTicketsById.get(ticketId);
      if (existingTicket) {
        existingTicket.paymentStatus = 'requested';
        existingTicket.coinbaseUrl = charge.hostedUrl;
        existingTicket.updatedAt = new Date().toISOString();
      }
    }

    paypalLogs.unshift({
      id: `CB-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: `COINBASE.CHARGE.CREATED (${asset})`,
      orderId: charge.code,
      amountUsd,
      status: 'pending',
      ts: new Date().toISOString(),
    });

    res.status(201).json({
      ok: true,
      ...charge,
      asset,
      amountUsd,
      currency: 'USD',
      ticketId,
    });
  });

  app.post('/api/webhooks/paypal', (req, res) => {
    const secret = (process.env.PAYPAL_WEBHOOK_SECRET || '').trim();
    if (!secret) {
      res.status(503).json({ error: 'PAYPAL_WEBHOOK_SECRET is not configured on the server.' });
      return;
    }
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || Buffer.from(JSON.stringify(req.body || {}));
    const expectedHmac = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    const sigHeader = String(req.get('x-paypal-signature') || '').trim().toLowerCase();
    const tokenHeader = String(req.get('x-paypal-webhook-secret') || '').trim();
    const valid = safeEqualHexOrText(sigHeader, expectedHmac) || safeEqualHexOrText(tokenHeader, secret);
    if (!valid) {
      res.status(401).json({ error: 'Invalid PayPal webhook signature.' });
      return;
    }

    const eventType = cleanText(req.body?.event_type || 'PAYMENT.CAPTURE.COMPLETED', 80);
    const orderId = cleanText(req.body?.resource?.id || req.body?.orderId || 'EXT-ORDER', 64);
    const amountUsd = Math.max(0, Number(req.body?.resource?.amount?.value || 0) || 0);
    paypalLogs.unshift({
      id: `WH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType,
      orderId,
      amountUsd,
      status: 'verified',
      ts: new Date().toISOString(),
    });
    res.json({ ok: true });
  });

  app.post('/api/webhooks/coinbase', (req, res) => {
    const secret = (process.env.COINBASE_WEBHOOK_SECRET || '').trim();
    if (!secret) {
      res.status(503).json({ error: 'COINBASE_WEBHOOK_SECRET is not configured on the server.' });
      return;
    }
    const sigHeader = String(req.get('x-cc-webhook-signature') || '').trim().toLowerCase();
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody || Buffer.from(JSON.stringify(req.body || {}));
    const expectedHmac = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
    if (!safeEqualHexOrText(sigHeader, expectedHmac)) {
      res.status(401).json({ error: 'Invalid Coinbase webhook signature.' });
      return;
    }

    const ev = (req.body?.event || req.body || {}) as Record<string, unknown>;
    const eventType = cleanText(ev.type || 'charge:confirmed', 80);
    const dataObj = (ev.data && typeof ev.data === 'object' ? ev.data : {}) as Record<string, unknown>;
    const code = cleanText(dataObj.code || dataObj.id || 'CB-WEBHOOK', 64);
    const pricing = (dataObj.pricing && typeof dataObj.pricing === 'object'
      ? dataObj.pricing
      : {}) as Record<string, { amount?: string }>;
    const amountUsd = Math.max(0, Number(pricing.local?.amount || 0) || 0);
    const meta = (dataObj.metadata && typeof dataObj.metadata === 'object'
      ? dataObj.metadata
      : {}) as Record<string, unknown>;
    const ticketId = cleanText(meta.ticket_id, 40);

    if (ticketId && eventType === 'charge:confirmed') {
      const t = allTicketsById.get(ticketId);
      if (t) {
        t.paymentStatus = 'paid';
        t.updatedAt = new Date().toISOString();
      }
    }

    paypalLogs.unshift({
      id: `CBWH-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: `COINBASE.${eventType.toUpperCase()}`,
      orderId: code,
      amountUsd,
      status: eventType.includes('confirmed') ? 'completed' : 'received',
      ts: new Date().toISOString(),
    });
    res.json({ ok: true });
  });

  // ── Direct Payment Link Generation & Resolution ────────────────────────────
  app.get('/api/payments/link/:token', (req, res) => {
    const token = cleanText(req.params.token, 48);
    const record = paymentLinksByToken.get(token);
    if (!record) {
      res.status(404).json({ error: 'Payment link not found or expired.' });
      return;
    }
    res.json({ ok: true, link: record });
  });

  app.post('/api/payments/share-link', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const amountUsd = Math.max(1, Math.min(25000, Number(body.amountUsd || 49) || 49));
    const description = cleanText(body.description || 'RelyStack Support & Automation Plan', 160);
    const ticketId = cleanText(body.ticketId, 40) || undefined;
    const email = cleanText(body.email, 254).toLowerCase() || undefined;
    const recipientName = cleanText(body.recipientName, 80) || undefined;
    const method = ['both', 'paypal', 'coinbase'].includes(String(body.method))
      ? (body.method as StoredPaymentLink['method'])
      : 'both';
    const token = `PAY-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const origin = buildRequestOrigin(req);

    const paypalUrl = `https://www.paypal.com/paypalme/${siteConfig.paypal_handle}/${amountUsd}USD`;
    const cbCharge = await createCoinbaseHostedCharge({
      name: description,
      description,
      amountUsd,
      ticketId,
      email,
      origin,
    });

    const checkoutUrl = `${origin}/checkout/ticket.html?pay=${encodeURIComponent(token)}&amount=${amountUsd}${ticketId ? `&ticket=${encodeURIComponent(ticketId)}` : ''}`;
    const linkRecord: StoredPaymentLink = {
      token,
      checkoutUrl,
      paypalUrl,
      coinbaseUrl: cbCharge.hostedUrl,
      amountUsd,
      description,
      method,
      ticketId,
      recipientName,
      email,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    paymentLinksByToken.set(token, linkRecord);

    paypalLogs.unshift({
      id: `LNK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: 'PAYMENT_LINK.SHARED',
      orderId: token,
      amountUsd,
      status: 'active',
      ts: linkRecord.createdAt,
    });

    res.status(201).json({ ok: true, link: linkRecord });
  });

  // ── Live Chat Public Visitor Routes ──────────────────────────────────────────
  app.post('/api/chat/invite', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const session = cleanText(body.session, 80) || 'visitor';
    const page = cleanText(body.page, 200) || '/';
    const lang = cleanText(body.lang, 24) || 'en-US';
    const tz = cleanText(body.tz, 64) || '';

    const upstream = await fetchUpstream<{ text?: string }>('/api/chat/invite', {
      method: 'POST',
      body: { session, page, lang, tz },
      timeoutMs: 3000,
    });
    if (upstream.ok && upstream.data?.text) {
      res.json(upstream.data);
      return;
    }
    res.json({
      text: 'Need a quick hand with WordPress performance, an error fix, Managed n8n, or an AI agent? Ask our live engineering desk directly.',
    });
  });

  app.get('/api/chat', async (req, res) => {
    const session = cleanText(req.query.session, 80);
    if (!session) {
      res.json({ messages: [] });
      return;
    }
    const upstream = await fetchUpstream<{ messages?: ChatMessage[] }>(
      `/api/chat?session=${encodeURIComponent(session)}`,
      { timeoutMs: 2500 },
    );
    if (upstream.ok && Array.isArray(upstream.data?.messages)) {
      res.json({ messages: upstream.data.messages, syncedUpstream: true });
      return;
    }
    const localChat = chatSessions.get(session);
    res.json({ messages: localChat?.messages || [], syncedUpstream: false });
  });

  app.post('/api/chat', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const session = cleanText(body.session, 80) || `v_${crypto.randomBytes(6).toString('hex')}`;
    const name = cleanText(body.name, 80) || 'Website visitor';
    const message = cleanText(body.message, 1500);
    const page = cleanText(body.page, 200) || '/';
    const lang = cleanText(body.lang, 24) || 'en-US';
    const tz = cleanText(body.tz, 64) || '';

    if (!message) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const upstream = await fetchUpstream<{ messages?: ChatMessage[] }>('/api/chat', {
      method: 'POST',
      body: { session, name, message, page, lang, tz },
      timeoutMs: 4000,
    });

    const now = new Date().toISOString();
    let thread = chatSessions.get(session);
    if (!thread) {
      thread = { session, name, page, lang, tz, unread: true, updatedAt: now, messages: [] };
      chatSessions.set(session, thread);
    }
    thread.page = page;
    thread.updatedAt = now;
    thread.unread = true;

    if (upstream.ok && Array.isArray(upstream.data?.messages)) {
      thread.messages = upstream.data.messages;
      res.json({ ok: true, syncedUpstream: true, messages: thread.messages });
      return;
    }

    thread.messages.push({
      id: `m_${crypto.randomBytes(4).toString('hex')}`,
      from: 'visitor',
      text: message,
      ts: now,
    });
    thread.messages.push({
      id: `b_${crypto.randomBytes(4).toString('hex')}`,
      from: 'bot',
      text: generateTriageReply(message),
      ts: new Date(Date.now() + 250).toISOString(),
    });
    res.json({ ok: true, syncedUpstream: false, messages: thread.messages });
  });

  // ── Pageview Telemetry & 30s Site Check ──────────────────────────────────────
  app.post('/api/analytics/pageview', verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const ev: PageviewEvent = {
      vid: cleanText(body.vid, 80) || 'anon',
      path: cleanText(body.path, 200) || '/',
      title: cleanText(body.title, 140) || 'RelyStack',
      utm_source: cleanText(body.utm_source, 80) || undefined,
      ts: new Date().toISOString(),
    };
    pageviews.unshift(ev);
    if (pageviews.length > 500) pageviews.length = 500;
    fetchUpstream('/api/analytics/pageview', { method: 'POST', body: ev, timeoutMs: 2000 }).catch(() => {});
    res.json({ ok: true });
  });

  app.post('/api/sitecheck', verifySameOrigin, async (req, res) => {
    const rawUrl = sanitizeHttpUrl(req.body?.url);
    if (!rawUrl) {
      res.status(400).json({ error: 'Please enter a valid http:// or https:// website URL.' });
      return;
    }

    try {
      const target = await assertSafeExternalUrl(rawUrl);

      // Run SSRF-safe live diagnostic probe + upstream GEO/llms check in parallel
      const start = Date.now();
      const ctl = new AbortController();
      const timer = setTimeout(() => ctl.abort(), 7000);
      let responseStatus = 0;
      let ttfbMs = 0;
      const headersObj: Record<string, string> = {};
      let htmlSample = '';

      const probePromise = (async () => {
        try {
          const probe = await fetch(target.toString(), {
            method: 'GET',
            redirect: 'manual',
            signal: ctl.signal,
            headers: { 'User-Agent': 'RelyStack-SiteCheck/1.0' },
          });
          ttfbMs = Date.now() - start;
          responseStatus = probe.status;
          probe.headers.forEach((v, k) => {
            headersObj[k.toLowerCase()] = v;
          });
          htmlSample = (await probe.text()).slice(0, 24000);
        } finally {
          clearTimeout(timer);
        }
      })();

      const upstreamPromise = fetchUpstream<{
        checks?: { id?: string; label?: string; pass?: boolean | null; detail?: string }[];
      }>('/api/sitecheck', {
        method: 'POST',
        body: { url: target.toString() },
        timeoutMs: 7000,
      }).catch(() => ({ ok: false, status: 0, data: null }));

      const [, upstream] = await Promise.all([probePromise, upstreamPromise]);

      const isWp = /wp-content|wp-includes|wp-json/i.test(htmlSample) || Boolean(headersObj['x-pingback']);
      const isWoo = /woocommerce|wc-ajax/i.test(htmlSample);
      const hasHttps = target.protocol === 'https:';
      const hasHsts = Boolean(headersObj['strict-transport-security']);
      const hasCsp = Boolean(headersObj['content-security-policy']);
      const hasXfo = Boolean(headersObj['x-frame-options']);
      const hasNosniff = headersObj['x-content-type-options'] === 'nosniff';
      const cacheHeader = headersObj['x-cache'] || headersObj['cf-cache-status'] || headersObj['cache-control'] || 'none';

      let score = 55;
      if (hasHttps) score += 10;
      if (responseStatus >= 200 && responseStatus < 400) score += 10;
      if (ttfbMs < 600) score += 10;
      else if (ttfbMs > 1500) score -= 12;
      if (hasHsts) score += 5;
      if (hasCsp) score += 5;
      if (hasNosniff) score += 5;
      score = Math.max(15, Math.min(100, score));

      const baseChecks = [
        { label: 'HTTPS / TLS Protocol', pass: hasHttps, detail: hasHttps ? 'Valid HTTPS scheme' : 'Missing HTTPS' },
        { label: 'HTTP Availability', pass: responseStatus >= 200 && responseStatus < 400, detail: `HTTP ${responseStatus}` },
        { label: 'Server TTFB Speed', pass: ttfbMs < 800, detail: `${ttfbMs} ms initial response` },
        { label: 'Strict-Transport-Security (HSTS)', pass: hasHsts, detail: hasHsts ? 'Enabled' : 'Recommended missing header' },
        { label: 'Content-Security-Policy (CSP)', pass: hasCsp, detail: hasCsp ? 'Configured' : 'Missing XSS policy header' },
        { label: 'X-Content-Type-Options', pass: hasNosniff, detail: hasNosniff ? 'nosniff enabled' : 'Recommended missing header' },
        { label: 'Frame Clickjacking Defense', pass: hasXfo || hasCsp, detail: hasXfo ? headersObj['x-frame-options'] : 'Check frame-ancestors' },
      ];

      const upstreamChecks = Array.isArray(upstream.data?.checks)
        ? upstream.data!.checks
            .filter((c) => c && c.label && c.id !== 'https')
            .map((c) => ({
              label: String(c.label),
              pass: Boolean(c.pass),
              detail: String(c.detail || (c.pass ? 'Passed' : 'Needs attention')),
            }))
        : [];

      res.json({
        ok: true,
        source: upstream.ok ? 'hybrid-upstream' : 'express-probe',
        url: target.toString(),
        status: responseStatus,
        ttfbMs,
        score,
        stack: {
          wordpressDetected: isWp,
          woocommerceDetected: isWoo,
          server: headersObj['server'] || 'Protected / Hidden',
          cdnCache: cacheHeader,
        },
        checks: [...baseChecks, ...upstreamChecks],
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to probe target URL.',
      });
    }
  });

  // ── Protected Admin Console & Ops Portal APIs ────────────────────────────────
  app.get('/api/admin/overview', requireAdminAuth, async (_req, res) => {
    const [uLeads, uTickets, uChats, uStats, uAnalytics] = await Promise.all([
      fetchUpstream<{ leads?: ServerLead[] }>('/api/leads', { includeAdminKey: true, timeoutMs: 3000 }),
      fetchUpstream<{ tickets?: ServerTicket[] }>('/api/tickets', { includeAdminKey: true, timeoutMs: 3000 }),
      fetchUpstream<{ sessions?: ChatSession[] }>('/api/chats', { includeAdminKey: true, timeoutMs: 3000 }),
      fetchUpstream<Record<string, unknown>>('/api/stats', { includeAdminKey: true, timeoutMs: 3000 }),
      fetchUpstream<Record<string, unknown>>('/api/analytics/stats', { includeAdminKey: true, timeoutMs: 3000 }),
    ]);

    const localTickets = Array.from(allTicketsById.values());
    const upstreamTickets = Array.isArray(uTickets.data?.tickets) ? uTickets.data!.tickets : [];
    const mergedTicketMap = new Map<string, ServerTicket>();
    for (const t of upstreamTickets) mergedTicketMap.set(t.id, t);
    for (const t of localTickets) mergedTicketMap.set(t.id, t);

    const localLeads = Array.from(leadsById.values());
    const upstreamLeads = Array.isArray(uLeads.data?.leads) ? uLeads.data!.leads : [];
    const mergedLeadMap = new Map<string, ServerLead>();
    for (const l of upstreamLeads) mergedLeadMap.set(l.id, l);
    for (const l of localLeads) mergedLeadMap.set(l.id, l);

    const localChats = Array.from(chatSessions.values());
    const upstreamChats = Array.isArray(uChats.data?.sessions) ? uChats.data!.sessions : [];
    const mergedChatsMap = new Map<string, ChatSession>();
    for (const c of upstreamChats) mergedChatsMap.set(c.session, c);
    for (const c of localChats) mergedChatsMap.set(c.session, c);

    const pathCounts: Record<string, number> = {};
    for (const ev of pageviews) {
      pathCounts[ev.path] = (pathCounts[ev.path] || 0) + 1;
    }

    res.json({
      ok: true,
      upstreamConnected: uLeads.ok || uTickets.ok,
      leads: Array.from(mergedLeadMap.values()),
      tickets: Array.from(mergedTicketMap.values()),
      chats: Array.from(mergedChatsMap.values()),
      stats: uStats.data || null,
      analytics: uAnalytics.data || { totalPageviews: pageviews.length, topPaths: pathCounts },
      paypalLogs,
      siteConfig,
    });
  });

  app.post('/api/admin/chat/reply', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const session = cleanText(req.body?.session, 80);
    const text = cleanText(req.body?.text, 1500);
    if (!session || !text) {
      res.status(400).json({ error: 'Session and reply text are required.' });
      return;
    }
    const upstream = await fetchUpstream('/api/chat/reply', {
      method: 'POST',
      includeAdminKey: true,
      body: { session, text },
    });
    const thread = chatSessions.get(session);
    if (thread) {
      thread.unread = false;
      thread.updatedAt = new Date().toISOString();
      thread.messages.push({
        id: `eng_${crypto.randomBytes(4).toString('hex')}`,
        from: 'engineer',
        text,
        ts: thread.updatedAt,
      });
    }
    res.json({ ok: true, syncedUpstream: upstream.ok, thread: thread || null });
  });

  app.patch('/api/admin/leads/:id', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const id = cleanText(req.params.id, 60);
    const status = req.body?.status;
    const notes = cleanText(req.body?.notes, 1000);
    const validStatuses = ['new', 'contacted', 'qualified', 'paid', 'archived'];
    if (status && !validStatuses.includes(status)) {
      res.status(400).json({ error: 'Invalid lead status.' });
      return;
    }
    const upstream = await fetchUpstream(`/api/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      includeAdminKey: true,
      body: { ...(status ? { status } : {}), ...(notes ? { notes } : {}) },
    });
    const local = leadsById.get(id);
    if (local) {
      if (status) local.status = status;
      if (notes) local.notes = notes;
      local.updatedAt = new Date().toISOString();
    }
    res.json({ ok: true, syncedUpstream: upstream.ok, lead: local || { id, status } });
  });

  app.patch('/api/admin/tickets/:id', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const id = cleanText(req.params.id, 60);
    const status = req.body?.status;
    if (!['open', 'in_progress', 'resolved'].includes(status)) {
      res.status(400).json({ error: 'Invalid ticket status.' });
      return;
    }
    const upstream = await fetchUpstream(`/api/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      includeAdminKey: true,
      body: { status },
    });
    const local = allTicketsById.get(id);
    if (local) {
      local.status = status;
      local.updatedAt = new Date().toISOString();
    }
    res.json({ ok: true, syncedUpstream: upstream.ok, ticket: local || { id, status } });
  });

  app.post('/api/admin/tickets/:id/comments', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const id = cleanText(req.params.id, 60);
    const text = cleanText(req.body?.text, 1500);
    if (!text) {
      res.status(400).json({ error: 'Comment text is required.' });
      return;
    }
    const comment: TicketComment = {
      id: `C-${crypto.randomBytes(3).toString('hex')}`,
      author: 'RelyStack Support',
      from: 'admin',
      text,
      ts: new Date().toISOString(),
    };
    const upstream = await fetchUpstream(`/api/tickets/${encodeURIComponent(id)}/comments`, {
      method: 'POST',
      includeAdminKey: true,
      body: { text, author: 'RelyStack Support', from: 'admin' },
    });
    const local = allTicketsById.get(id);
    if (local) {
      local.comments = [...(local.comments || []), comment];
      local.updatedAt = comment.ts;
    }
    res.json({ ok: true, syncedUpstream: upstream.ok, comment });
  });

  app.post('/api/admin/tickets/:id/payment-request', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const id = cleanText(req.params.id, 60);
    const amountUsd = Math.max(1, Math.min(25000, Number(req.body?.amountUsd || 49) || 49));
    const description = cleanText(req.body?.description || `RelyStack Ticket ${id}`, 160);
    const upstream = await fetchUpstream(`/api/tickets/${encodeURIComponent(id)}/payment-request`, {
      method: 'POST',
      includeAdminKey: true,
      body: { amount: amountUsd, currency: 'USD', description },
    });

    const token = `PAY-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const origin = buildRequestOrigin(req);
    const paypalUrl = `https://www.paypal.com/paypalme/${siteConfig.paypal_handle}/${amountUsd}USD`;
    const cbCharge = await createCoinbaseHostedCharge({
      name: `Ticket ${id}`,
      description,
      amountUsd,
      ticketId: id,
      origin,
    });
    const checkoutUrl = `${origin}/checkout/ticket.html?pay=${encodeURIComponent(token)}&amount=${amountUsd}&ticket=${encodeURIComponent(id)}`;

    const local = allTicketsById.get(id);
    if (local) {
      local.paymentStatus = 'requested';
      local.payLink = checkoutUrl;
      local.coinbaseUrl = cbCharge.hostedUrl;
      local.estimatedMonthlyUsd = amountUsd;
      local.updatedAt = new Date().toISOString();
    }

    const linkRecord: StoredPaymentLink = {
      token,
      checkoutUrl,
      paypalUrl,
      coinbaseUrl: cbCharge.hostedUrl,
      amountUsd,
      description,
      method: 'both',
      ticketId: id,
      recipientName: local?.name || local?.firstName,
      email: local?.email,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    paymentLinksByToken.set(token, linkRecord);

    paypalLogs.unshift({
      id: `REQ-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: 'PAYMENT_LINK.TICKET_REQUEST',
      orderId: id,
      amountUsd,
      status: 'requested',
      ts: linkRecord.createdAt,
    });

    res.json({
      ok: true,
      syncedUpstream: upstream.ok,
      payLink: checkoutUrl,
      checkoutUrl,
      paypalUrl,
      coinbaseUrl: cbCharge.hostedUrl,
      token,
      amountUsd,
      link: linkRecord,
    });
  });

  app.post('/api/admin/payment-link', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const amountUsd = Math.max(1, Math.min(25000, Number(body.amountUsd || 49) || 49));
    const ticketId = cleanText(body.ticketId, 60) || undefined;
    const leadId = cleanText(body.leadId, 60) || undefined;
    const recipientName = cleanText(body.recipientName, 80) || undefined;
    const email = cleanText(body.email, 254).toLowerCase() || undefined;
    const description =
      cleanText(body.description, 160) ||
      (ticketId ? `Support Ticket ${ticketId}` : 'RelyStack Engineering Invoice');
    const method = ['both', 'paypal', 'coinbase'].includes(String(body.method))
      ? (body.method as StoredPaymentLink['method'])
      : 'both';

    if (email && !isValidEmail(email)) {
      res.status(400).json({ error: 'Invalid recipient email address.' });
      return;
    }

    const token = `PAY-${crypto.randomBytes(8).toString('hex').toUpperCase()}`;
    const origin = buildRequestOrigin(req);
    const paypalUrl = `https://www.paypal.com/paypalme/${siteConfig.paypal_handle}/${amountUsd}USD`;
    const cbCharge = await createCoinbaseHostedCharge({
      name: description,
      description,
      amountUsd,
      ticketId,
      email,
      origin,
    });
    const checkoutUrl = `${origin}/checkout/ticket.html?pay=${encodeURIComponent(token)}&amount=${amountUsd}${ticketId ? `&ticket=${encodeURIComponent(ticketId)}` : ''}`;

    const linkRecord: StoredPaymentLink = {
      token,
      checkoutUrl,
      paypalUrl,
      coinbaseUrl: cbCharge.hostedUrl,
      amountUsd,
      description,
      method,
      ticketId,
      leadId,
      recipientName,
      email,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    paymentLinksByToken.set(token, linkRecord);

    if (ticketId) {
      const t = allTicketsById.get(ticketId);
      if (t) {
        t.paymentStatus = 'requested';
        t.payLink = checkoutUrl;
        t.coinbaseUrl = cbCharge.hostedUrl;
        t.estimatedMonthlyUsd = amountUsd;
        t.updatedAt = linkRecord.createdAt;
      }
      await fetchUpstream(`/api/tickets/${encodeURIComponent(ticketId)}/payment-request`, {
        method: 'POST',
        includeAdminKey: true,
        body: { amount: amountUsd, currency: 'USD', description },
      });
    }

    if (leadId) {
      const l = leadsById.get(leadId);
      if (l) {
        l.payLink = checkoutUrl;
        l.coinbaseUrl = cbCharge.hostedUrl;
        l.estimatedAmountUsd = amountUsd;
        l.updatedAt = linkRecord.createdAt;
      }
    }

    paypalLogs.unshift({
      id: `LNK-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
      eventType: `PAYMENT_LINK.ADMIN_SENT (${method.toUpperCase()})`,
      orderId: ticketId || leadId || token,
      amountUsd,
      status: 'sent',
      ts: linkRecord.createdAt,
    });

    res.status(201).json({
      ok: true,
      link: linkRecord,
      checkoutUrl,
      paypalUrl,
      coinbaseUrl: cbCharge.hostedUrl,
      token,
      amountUsd,
    });
  });

  app.post('/api/admin/tickets/magic', requireAdminAuth, verifySameOrigin, async (req, res) => {
    const id = cleanText(req.body?.id, 60);
    if (!id) {
      res.status(400).json({ error: 'Ticket ID is required.' });
      return;
    }
    const upstream = await fetchUpstream<{ token?: string }>('/api/tickets/magic', {
      method: 'POST',
      includeAdminKey: true,
      body: { id },
    });
    const local = allTicketsById.get(id);
    const token = upstream.data?.token || local?.magicToken || id;
    res.json({ ok: true, syncedUpstream: upstream.ok, token });
  });

  app.post('/api/admin/config', requireAdminAuth, verifySameOrigin, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    if (typeof body.agent_online === 'boolean') siteConfig.agent_online = body.agent_online;
    if (typeof body.response_minutes === 'number') {
      siteConfig.response_minutes = Math.max(1, Math.min(120, Math.round(body.response_minutes)));
    }
    if (typeof body.paypal_handle === 'string') {
      siteConfig.paypal_handle = cleanText(body.paypal_handle, 60) || siteConfig.paypal_handle;
    }
    if (typeof body.billing_email === 'string' && isValidEmail(body.billing_email)) {
      siteConfig.billing_email = cleanText(body.billing_email, 254) || siteConfig.billing_email;
    }
    if (typeof body.coinbase_checkout_id === 'string') {
      siteConfig.coinbase_checkout_id = cleanText(body.coinbase_checkout_id, 60);
    }
    if (typeof body.coinbase_enabled === 'boolean') {
      siteConfig.coinbase_enabled = body.coinbase_enabled;
    }
    res.json({ ok: true, siteConfig });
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
