import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AttributionData,
  ConsentStatus,
  FieldProvenance,
  ProfileSource,
  SlaQuote,
  SupportTicket,
  VisitorProfile,
} from '../types';

const STORAGE_PROFILE_KEY = 'relystack_profile';
const STORAGE_CONSENT_KEY = 'tpm_cookie_consent';
const STORAGE_QUOTES_KEY = 'relystack_quotes_v1';
const STORAGE_TICKETS_KEY = 'relystack_tickets_v1';
const SESSION_PROFILE_KEY = 'relystack_session_profile';

const COOKIE_KEYS = {
  firstName: 'relystack_first_name',
  lastName: 'relystack_last_name',
  email: 'relystack_email',
  phone: 'relystack_phone',
  company: 'relystack_company',
  websiteUrl: 'relystack_site',
} as const;

function sanitizeText(val: unknown, maxLen = 120): string {
  if (typeof val !== 'string') return '';
  return val.replace(/[\u0000-\u001F\u007F<>]/g, '').trim().slice(0, maxLen);
}

function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const cleaned = sanitizeText(fullName, 160);
  if (!cleaned) return { firstName: '', lastName: '' };
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return { firstName: parts[0], lastName: '' };
  return {
    firstName: parts[0],
    lastName: parts.slice(1).join(' '),
  };
}

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const escaped = name.replace(/([.$?*|{}()[\]\\/+^])/g, '\\$1');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  if (!match) return '';
  try {
    return sanitizeText(decodeURIComponent(match[1]), 254);
  } catch {
    return '';
  }
}

function writeCookie(name: string, value: string, maxAgeSeconds: number): void {
  if (typeof document === 'undefined') return;
  const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Lax${secureFlag}`;
}

function deleteCookie(name: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
}

function safeReadJson<T>(storage: Storage | undefined, key: string): T | null {
  if (!storage) return null;
  try {
    const raw = storage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function readUrlAttribution(): AttributionData {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const attr: AttributionData = {};
  const keys: (keyof AttributionData)[] = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_term',
    'utm_content',
    'gclid',
  ];
  for (const k of keys) {
    const v = sanitizeText(params.get(k), 140);
    if (v) attr[k] = v;
  }
  attr.landing_path = window.location.pathname || '/';
  return attr;
}

function readConsentStatus(): ConsentStatus {
  try {
    const raw = localStorage.getItem(STORAGE_CONSENT_KEY);
    if (raw === 'accepted' || raw === 'rejected') return raw;
  } catch {
    // ignore
  }
  return 'pending';
}

function hydrateInitialProfile(): VisitorProfile {
  const now = new Date().toISOString();
  const consentStatus = readConsentStatus();
  const provenance: FieldProvenance = {};
  const sources = new Set<ProfileSource>();

  // 1. Check Session Storage first (fast current-session continuity)
  const sessionObj = safeReadJson<Partial<VisitorProfile>>(
    typeof window !== 'undefined' ? window.sessionStorage : undefined,
    SESSION_PROFILE_KEY,
  );
  // 2. Check Local Storage (both new RelyStack schema and legacy wp-support-services keys)
  const localObj = safeReadJson<Record<string, unknown>>(
    typeof window !== 'undefined' ? window.localStorage : undefined,
    STORAGE_PROFILE_KEY,
  );

  // 3. Check First-Party Cookies (new granular keys + legacy wps-* keys)
  const cookieFirst = readCookie(COOKIE_KEYS.firstName);
  const cookieLast = readCookie(COOKIE_KEYS.lastName);
  const cookieLegacyName =
    readCookie('wps-lead-name') || readCookie('wps-user-name') || readCookie('wp-support-name');
  const cookieEmail =
    readCookie(COOKIE_KEYS.email) || readCookie('wps-lead-email') || readCookie('wps-user-email');
  const cookiePhone =
    readCookie(COOKIE_KEYS.phone) || readCookie('wps-lead-phone') || readCookie('wps-user-phone');
  const cookieCompany = readCookie(COOKIE_KEYS.company) || readCookie('wps-lead-company');
  const cookieSite = readCookie(COOKIE_KEYS.websiteUrl) || readCookie('wps-lead-url');

  // 4. Optional URL params (e.g., from email/CRM links ?fn=...&ln=...&email=...&phone=...)
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const paramFirst = sanitizeText(params?.get('firstName') || params?.get('fn'), 80);
  const paramLast = sanitizeText(params?.get('lastName') || params?.get('ln'), 80);
  const paramEmail = sanitizeText(params?.get('email'), 254);
  const paramPhone = sanitizeText(params?.get('phone'), 32);

  const legacyLocalSplit = splitFullName(
    String(localObj?.name || localObj?.fullName || cookieLegacyName || ''),
  );

  const pickField = (
    field: keyof FieldProvenance,
    candidates: { val: string; src: ProfileSource }[],
  ): string => {
    for (const c of candidates) {
      const cleaned = sanitizeText(c.val, 254);
      if (cleaned) {
        provenance[field] = c.src;
        sources.add(c.src);
        return cleaned;
      }
    }
    return '';
  };

  const firstName = pickField('firstName', [
    { val: paramFirst, src: 'url_param' },
    { val: String(sessionObj?.firstName || ''), src: 'session' },
    { val: cookieFirst, src: 'cookie' },
    { val: String(localObj?.firstName || ''), src: 'local' },
    { val: legacyLocalSplit.firstName, src: cookieLegacyName ? 'cookie' : 'local' },
  ]);

  const lastName = pickField('lastName', [
    { val: paramLast, src: 'url_param' },
    { val: String(sessionObj?.lastName || ''), src: 'session' },
    { val: cookieLast, src: 'cookie' },
    { val: String(localObj?.lastName || ''), src: 'local' },
    { val: legacyLocalSplit.lastName, src: cookieLegacyName ? 'cookie' : 'local' },
  ]);

  const email = pickField('email', [
    { val: paramEmail, src: 'url_param' },
    { val: String(sessionObj?.email || ''), src: 'session' },
    { val: cookieEmail, src: 'cookie' },
    { val: String(localObj?.email || localObj?.emailAddress || ''), src: 'local' },
  ]);

  const phone = pickField('phone', [
    { val: paramPhone, src: 'url_param' },
    { val: String(sessionObj?.phone || ''), src: 'session' },
    { val: cookiePhone, src: 'cookie' },
    { val: String(localObj?.phone || localObj?.phoneNumber || ''), src: 'local' },
  ]);

  const company = pickField('company', [
    { val: String(sessionObj?.company || ''), src: 'session' },
    { val: cookieCompany, src: 'cookie' },
    { val: String(localObj?.company || localObj?.organization || ''), src: 'local' },
  ]);

  const websiteUrl = pickField('websiteUrl', [
    { val: String(sessionObj?.websiteUrl || ''), src: 'session' },
    { val: cookieSite, src: 'cookie' },
    { val: String(localObj?.websiteUrl || localObj?.website || localObj?.url || ''), src: 'local' },
  ]);

  return {
    visitorId: String(sessionObj?.visitorId || localObj?.visitorId || 'local-visitor'),
    firstName,
    lastName,
    email,
    phone,
    company,
    websiteUrl,
    consentStatus,
    sources: Array.from(sources),
    fieldProvenance: provenance,
    attribution: {
      ...(sessionObj?.attribution || {}),
      ...readUrlAttribution(),
    },
    createdAt: String(localObj?.createdAt || sessionObj?.createdAt || now),
    updatedAt: String(localObj?.updatedAt || sessionObj?.updatedAt || now),
  };
}

interface ProfileContextValue {
  profile: VisitorProfile;
  quotes: SlaQuote[];
  tickets: SupportTicket[];
  serverConnected: boolean;
  updateProfile: (
    patch: Partial<Pick<VisitorProfile, 'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'websiteUrl'>>,
    source?: ProfileSource,
  ) => Promise<void>;
  setConsent: (status: ConsentStatus) => Promise<void>;
  clearAllData: () => Promise<void>;
  createQuote: (input: {
    stackType: SlaQuote['stackType'];
    siteCount: number;
    slaTier: SlaQuote['slaTier'];
    addOns: string[];
    estimatedMonthlyUsd: number;
    projectedAnnualSavingsUsd: number;
  }) => Promise<SlaQuote>;
  submitTicket: (input: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    company: string;
    websiteUrl: string;
    serviceName: string;
    slaTier: SupportTicket['slaTier'];
    priority: SupportTicket['priority'];
    issueSummary: string;
    estimatedMonthlyUsd?: number;
  }) => Promise<SupportTicket>;
  updateTicketStatus: (id: string, status: SupportTicket['status']) => Promise<void>;
}

const ProfileContext = createContext<ProfileContextValue | null>(null);

export function ProfileProvider({ children }: { children: React.ReactNode }) {
  // Synchronous 0ms initial hydration for instant render
  const [profile, setProfile] = useState<VisitorProfile>(() => hydrateInitialProfile());
  const profileRef = React.useRef<VisitorProfile>(profile);
  const [quotes, setQuotes] = useState<SlaQuote[]>(() => {
    return safeReadJson<SlaQuote[]>(typeof window !== 'undefined' ? window.localStorage : undefined, STORAGE_QUOTES_KEY) || [];
  });
  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    return safeReadJson<SupportTicket[]>(typeof window !== 'undefined' ? window.localStorage : undefined, STORAGE_TICKETS_KEY) || [];
  });
  const [serverConnected, setServerConnected] = useState(false);

  useEffect(() => {
    profileRef.current = profile;
  }, [profile]);

  const persistLocalMirror = useCallback((next: VisitorProfile) => {
    try {
      sessionStorage.setItem(SESSION_PROFILE_KEY, JSON.stringify(next));
      if (next.consentStatus !== 'rejected') {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(next));
      }
      if (next.consentStatus === 'accepted') {
        const maxAge = 60 * 60 * 24 * 30;
        if (next.firstName) writeCookie(COOKIE_KEYS.firstName, next.firstName, maxAge);
        if (next.lastName) writeCookie(COOKIE_KEYS.lastName, next.lastName, maxAge);
        if (next.email) writeCookie(COOKIE_KEYS.email, next.email, maxAge);
        if (next.phone) writeCookie(COOKIE_KEYS.phone, next.phone, maxAge);
        if (next.company) writeCookie(COOKIE_KEYS.company, next.company, maxAge);
        if (next.websiteUrl) writeCookie(COOKIE_KEYS.websiteUrl, next.websiteUrl, maxAge);
      }
    } catch {
      // Ignore storage quota / privacy mode blocks cleanly
    }
  }, []);

  // Background sync with Express encrypted HttpOnly session cookie (auto-falls back cleanly on GitHub Pages)
  useEffect(() => {
    let cancelled = false;
    async function syncFromServer() {
      try {
        const res = await fetch('/api/session/profile', {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) return;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return;
        const data = (await res.json()) as {
          hasSession: boolean;
          profile: Partial<VisitorProfile> | null;
        };
        if (cancelled) return;
        setServerConnected(true);
        if (data.hasSession && data.profile) {
          setProfile((prev) => {
            const merged: VisitorProfile = {
              ...prev,
              visitorId: data.profile?.visitorId || prev.visitorId,
              firstName: prev.firstName || data.profile?.firstName || '',
              lastName: prev.lastName || data.profile?.lastName || '',
              email: prev.email || data.profile?.email || '',
              phone: prev.phone || data.profile?.phone || '',
              company: prev.company || data.profile?.company || '',
              websiteUrl: prev.websiteUrl || data.profile?.websiteUrl || '',
              consentStatus:
                prev.consentStatus !== 'pending'
                  ? prev.consentStatus
                  : (data.profile?.consentStatus as ConsentStatus) || 'pending',
              sources: Array.from(
                new Set([
                  ...prev.sources,
                  ...((data.profile?.sources as ProfileSource[]) || []),
                  'encrypted_session',
                ]),
              ),
              fieldProvenance: {
                ...prev.fieldProvenance,
                ...(!prev.firstName && data.profile?.firstName ? { firstName: 'encrypted_session' } : {}),
                ...(!prev.lastName && data.profile?.lastName ? { lastName: 'encrypted_session' } : {}),
                ...(!prev.email && data.profile?.email ? { email: 'encrypted_session' } : {}),
                ...(!prev.phone && data.profile?.phone ? { phone: 'encrypted_session' } : {}),
              },
              updatedAt: data.profile?.updatedAt || prev.updatedAt,
            };
            profileRef.current = merged;
            persistLocalMirror(merged);
            return merged;
          });
        }

        const [qRes, tRes] = await Promise.all([
          fetch('/api/quotes', { credentials: 'include' }),
          fetch('/api/tickets', { credentials: 'include' }),
        ]);
        if (!cancelled && qRes.ok && (qRes.headers.get('content-type') || '').includes('application/json')) {
          const qJson = (await qRes.json()) as { quotes?: SlaQuote[] };
          if (Array.isArray(qJson.quotes) && qJson.quotes.length > 0) {
            setQuotes(qJson.quotes);
          }
        }
        if (!cancelled && tRes.ok && (tRes.headers.get('content-type') || '').includes('application/json')) {
          const tJson = (await tRes.json()) as { tickets?: SupportTicket[] };
          if (Array.isArray(tJson.tickets) && tJson.tickets.length > 0) {
            setTickets(tJson.tickets);
          }
        }
      } catch {
        // Static GitHub Pages hosting has no /api/* server; client-side hydration stays fully active
      }
    }
    syncFromServer();
    return () => {
      cancelled = true;
    };
  }, [persistLocalMirror]);

  // Cross-tab storage sync + Chrome Extension bridge listener
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_PROFILE_KEY && e.newValue) {
        const hydrated = hydrateInitialProfile();
        profileRef.current = hydrated;
        setProfile(hydrated);
      }
      if (e.key === STORAGE_QUOTES_KEY && e.newValue) {
        try {
          setQuotes(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
      if (e.key === STORAGE_TICKETS_KEY && e.newValue) {
        try {
          setTickets(JSON.parse(e.newValue));
        } catch {
          // ignore
        }
      }
    };

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const payload = event.data as Record<string, unknown> | null;
      if (!payload || payload.type !== 'RELYSTACK_PROFILE_HYDRATE') return;
      const data = (payload.profile || {}) as Record<string, unknown>;
      const patch: Partial<VisitorProfile> = {};
      if (typeof data.firstName === 'string') patch.firstName = sanitizeText(data.firstName, 80);
      if (typeof data.lastName === 'string') patch.lastName = sanitizeText(data.lastName, 80);
      if (typeof data.email === 'string') patch.email = sanitizeText(data.email, 254);
      if (typeof data.phone === 'string') patch.phone = sanitizeText(data.phone, 32);
      if (Object.keys(patch).length > 0) {
        setProfile((prev) => {
          const next: VisitorProfile = {
            ...prev,
            ...patch,
            sources: Array.from(new Set([...prev.sources, 'extension'])),
            updatedAt: new Date().toISOString(),
          };
          profileRef.current = next;
          persistLocalMirror(next);
          return next;
        });
      }
    };

    window.addEventListener('storage', onStorage);
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('message', onMessage);
    };
  }, [persistLocalMirror]);

  const pushToServerSession = useCallback(async (next: VisitorProfile) => {
    try {
      const res = await fetch('/api/session/profile', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'RelyStack-SPA',
        },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        setServerConnected(true);
      }
    } catch {
      // Static GitHub Pages fallback: local + cookie state already persisted
    }
  }, []);

  const updateProfile = useCallback(
    async (
      patch: Partial<Pick<VisitorProfile, 'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'websiteUrl'>>,
      source: ProfileSource = 'form',
    ) => {
      const prev = profileRef.current;
      const nextProv = { ...prev.fieldProvenance };
      const cleanPatch: Record<string, string> = {};
      (Object.keys(patch) as (keyof typeof patch)[]).forEach((key) => {
        const val = sanitizeText(patch[key], 254);
        cleanPatch[key] = val;
        if (val) {
          nextProv[key] = source;
        }
      });
      const next: VisitorProfile = {
        ...prev,
        ...cleanPatch,
        sources: Array.from(new Set([...prev.sources, source])),
        fieldProvenance: nextProv,
        updatedAt: new Date().toISOString(),
      };
      profileRef.current = next;
      persistLocalMirror(next);
      setProfile(next);
      await pushToServerSession(next);
    },
    [persistLocalMirror, pushToServerSession],
  );

  const setConsent = useCallback(
    async (status: ConsentStatus) => {
      try {
        localStorage.setItem(STORAGE_CONSENT_KEY, status);
      } catch {
        // ignore
      }
      const prev = profileRef.current;
      const next: VisitorProfile = {
        ...prev,
        consentStatus: status,
        sources: status === 'accepted' ? Array.from(new Set([...prev.sources, 'cookie'])) : prev.sources,
        updatedAt: new Date().toISOString(),
      };
      if (status === 'rejected') {
        Object.values(COOKIE_KEYS).forEach(deleteCookie);
        try {
          localStorage.removeItem(STORAGE_PROFILE_KEY);
        } catch {
          // ignore
        }
      } else {
        persistLocalMirror(next);
      }
      profileRef.current = next;
      setProfile(next);
      await pushToServerSession(next);
    },
    [persistLocalMirror, pushToServerSession],
  );

  const clearAllData = useCallback(async () => {
    Object.values(COOKIE_KEYS).forEach(deleteCookie);
    ['wps-lead-name', 'wps-lead-email', 'wps-lead-phone', 'wps-user-name', 'wps-user-email'].forEach(deleteCookie);
    try {
      sessionStorage.removeItem(SESSION_PROFILE_KEY);
      localStorage.removeItem(STORAGE_PROFILE_KEY);
      localStorage.removeItem(STORAGE_QUOTES_KEY);
      localStorage.removeItem(STORAGE_TICKETS_KEY);
      localStorage.removeItem(STORAGE_CONSENT_KEY);
    } catch {
      // ignore
    }
    try {
      await fetch('/api/session/profile', {
        method: 'DELETE',
        credentials: 'include',
        headers: { 'X-Requested-With': 'RelyStack-SPA' },
      });
    } catch {
      // ignore
    }
    const empty: VisitorProfile = {
      visitorId: 'cleared',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      company: '',
      websiteUrl: '',
      consentStatus: 'pending',
      sources: [],
      fieldProvenance: {},
      attribution: readUrlAttribution(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProfile(empty);
    setQuotes([]);
    setTickets([]);
  }, []);

  const createQuote = useCallback(
    async (input: {
      stackType: SlaQuote['stackType'];
      siteCount: number;
      slaTier: SlaQuote['slaTier'];
      addOns: string[];
      estimatedMonthlyUsd: number;
      projectedAnnualSavingsUsd: number;
    }): Promise<SlaQuote> => {
      const fallbackQuote: SlaQuote = {
        id: `Q-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        ...input,
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        phone: profile.phone,
        createdAt: new Date().toISOString(),
      };

      let saved = fallbackQuote;
      try {
        const res = await fetch('/api/quotes', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'RelyStack-SPA',
          },
          body: JSON.stringify({
            ...input,
            firstName: profile.firstName,
            lastName: profile.lastName,
            email: profile.email,
            phone: profile.phone,
          }),
        });
        if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
          const data = (await res.json()) as { quote?: SlaQuote };
          if (data.quote) saved = data.quote;
        }
      } catch {
        // Static GitHub Pages fallback
      }

      setQuotes((prev) => {
        const next = [saved, ...prev].slice(0, 20);
        try {
          localStorage.setItem(STORAGE_QUOTES_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return saved;
    },
    [profile],
  );

  const submitTicket = useCallback(
    async (input: {
      firstName: string;
      lastName: string;
      email: string;
      phone: string;
      company: string;
      websiteUrl: string;
      serviceName: string;
      slaTier: SupportTicket['slaTier'];
      priority: SupportTicket['priority'];
      issueSummary: string;
      estimatedMonthlyUsd?: number;
    }): Promise<SupportTicket> => {
      const now = new Date();
      const stamp = `${now.getUTCFullYear()}${String(now.getUTCMonth() + 1).padStart(2, '0')}${String(now.getUTCDate()).padStart(2, '0')}`;
      const rand = Math.random().toString(36).slice(2, 6).toUpperCase();

      let created: SupportTicket = {
        id: `TPM-${stamp}-${rand}`,
        ...input,
        status: 'open',
        attribution: profile.attribution,
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      };

      await updateProfile(
        {
          firstName: input.firstName,
          lastName: input.lastName,
          email: input.email,
          phone: input.phone,
          company: input.company,
          websiteUrl: input.websiteUrl,
        },
        'form',
      );

      try {
        const res = await fetch('/api/tickets', {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'RelyStack-SPA',
          },
          body: JSON.stringify(input),
        });
        if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
          const data = (await res.json()) as { ticket?: SupportTicket };
          if (data.ticket) created = data.ticket;
        }
      } catch {
        // Static GitHub Pages fallback
      }

      setTickets((prev) => {
        const next = [created, ...prev].slice(0, 50);
        try {
          localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      return created;
    },
    [profile.attribution, updateProfile],
  );

  const updateTicketStatus = useCallback(async (id: string, status: SupportTicket['status']) => {
    setTickets((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, status, updatedAt: new Date().toISOString() } : t,
      );
      try {
        localStorage.setItem(STORAGE_TICKETS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    try {
      await fetch(`/api/tickets/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'RelyStack-SPA',
        },
        body: JSON.stringify({ status }),
      });
    } catch {
      // Static GitHub Pages fallback
    }
  }, []);

  const value = useMemo<ProfileContextValue>(
    () => ({
      profile,
      quotes,
      tickets,
      serverConnected,
      updateProfile,
      setConsent,
      clearAllData,
      createQuote,
      submitTicket,
      updateTicketStatus,
    }),
    [
      profile,
      quotes,
      tickets,
      serverConnected,
      updateProfile,
      setConsent,
      clearAllData,
      createQuote,
      submitTicket,
      updateTicketStatus,
    ],
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfile(): ProfileContextValue {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfile must be used inside ProfileProvider');
  return ctx;
}
