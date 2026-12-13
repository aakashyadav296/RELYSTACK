// Dual-mode API client: uses same-origin Express proxy when running with backend,
// and gracefully resolves public api-base.json for static GitHub Pages deployments.
import { resolveAppAsset } from './urlRouter';

let cachedStaticApiBase: string | null = null;
let sameOriginExpressAlive: boolean | null = null;

async function isExpressBackendPresent(): Promise<boolean> {
  if (sameOriginExpressAlive !== null) return sameOriginExpressAlive;
  try {
    const res = await fetch('/api/health', { method: 'GET', cache: 'no-store' });
    const ct = res.headers.get('content-type') || '';
    sameOriginExpressAlive = res.ok && ct.includes('application/json');
  } catch {
    sameOriginExpressAlive = false;
  }
  return sameOriginExpressAlive;
}

async function resolveStaticFallbackBase(): Promise<string> {
  if (cachedStaticApiBase !== null) return cachedStaticApiBase;
  try {
    const res = await fetch(resolveAppAsset('api-base.json'), { cache: 'no-store' });
    if (!res.ok) {
      cachedStaticApiBase = '';
      return '';
    }
    const json = (await res.json()) as { api_base?: string };
    cachedStaticApiBase = json.api_base ? String(json.api_base).replace(/\/+$/, '') : '';
    return cachedStaticApiBase;
  } catch {
    cachedStaticApiBase = '';
    return '';
  }
}

export async function apiRequest<T = Record<string, unknown>>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    adminToken?: string;
    timeoutMs?: number;
  } = {},
): Promise<{ ok: boolean; status: number; data: T | null; mode: 'express' | 'tunnel' | 'offline' }> {
  const hasExpress = await isExpressBackendPresent();
  const baseUrl = hasExpress ? '' : await resolveStaticFallbackBase();

  if (!hasExpress && !baseUrl) {
    return { ok: false, status: 503, data: null, mode: 'offline' };
  }

  const ctl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctl ? setTimeout(() => ctl.abort(), options.timeoutMs || 6500) : null;

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    if (hasExpress) {
      headers['X-Requested-With'] = 'RelyStack-SPA';
    }
    if (options.adminToken) {
      headers.Authorization = `Bearer ${options.adminToken}`;
    }

    const res = await fetch(`${baseUrl}${path}`, {
      method: options.method || 'GET',
      credentials: hasExpress ? 'include' : 'omit',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: ctl ? ctl.signal : undefined,
    });

    const ct = res.headers.get('content-type') || '';
    const data = ct.includes('application/json') ? ((await res.json()) as T) : null;
    return {
      ok: res.ok,
      status: res.status,
      data,
      mode: hasExpress ? 'express' : 'tunnel',
    };
  } catch {
    return { ok: false, status: 0, data: null, mode: 'offline' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function getOrCreateVisitorChatSession(): string {
  try {
    const existing = localStorage.getItem('a_vid');
    if (existing) return existing;
    const match = document.cookie.match(/(?:^|; )wps_vid=([^;]*)/);
    if (match) {
      const val = decodeURIComponent(match[1]);
      localStorage.setItem('a_vid', val);
      return val;
    }
    const created = `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem('a_vid', created);
    document.cookie = `wps_vid=${created}; Path=/; Max-Age=31536000; SameSite=Lax`;
    return created;
  } catch {
    return `v_${Date.now().toString(36)}`;
  }
}
