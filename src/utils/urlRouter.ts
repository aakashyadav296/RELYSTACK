import { AppPage, LocaleCode } from '../types';

export interface ParsedRoute {
  page: AppPage;
  subSlug?: string;
  localeOverride?: LocaleCode;
  ticketParam?: string;
  tokenParam?: string;
  payParam?: string;
  amountParam?: number;
}

const SUBSLUG_PAGE_MAP: Record<string, AppPage> = {
  'index.html': 'home',
  'index_apple.html': 'home',
  'services.html': 'services',
  'n8n.html': 'n8n',
  'agentic-ai.html': 'agentic-ai',
  'site-check.html': 'site-check',
  'pricing.html': 'pricing',
  'contact.html': 'contact',
  'about.html': 'about',
  'author.html': 'about',
  'archive.html': 'about',
  'reference.html': 'about',
  'track-ticket.html': 'track-ticket',
  'tickets.html': 'track-ticket',
  'deliverables.html': 'track-ticket',
  'admin.html': 'admin',
  'ops-portal.html': 'ops-portal',
  'privacy-policy.html': 'legal',
  'terms.html': 'legal',
  'disclaimer.html': 'legal',
  'cookie-policy.html': 'legal',
  'gdpr.html': 'legal',
};

const LEGAL_SLUGS = new Set(['privacy-policy', 'terms', 'disclaimer', 'cookie-policy', 'gdpr']);

function stripRepoPrefix(pathname: string): string {
  // Handle both root hosting (/) and GitHub Pages (/wp-support-services/...)
  let p = pathname.replace(/^\/wp-support-services\//, '/').replace(/^\/wp-support\//, '/');
  if (!p.startsWith('/')) p = `/${p}`;
  return p;
}

export function resolveAppAsset(relPath: string): string {
  const clean = relPath.replace(/^\.?\//, '');
  if (typeof window !== 'undefined' && window.location.pathname.startsWith('/wp-support-services/')) {
    return `/wp-support-services/${clean}`;
  }
  return `/${clean}`;
}

export function parseCurrentUrl(): ParsedRoute {
  if (typeof window === 'undefined') return { page: 'home' };
  const url = new URL(window.location.href);
  let path = stripRepoPrefix(url.pathname).replace(/^\/+/, '');
  let localeOverride: LocaleCode | undefined;

  if (path.startsWith('hi/')) {
    localeOverride = 'hi-IN';
    path = path.slice(3);
  } else if (path.startsWith('es/')) {
    localeOverride = 'es-ES';
    path = path.slice(3);
  } else if (path.startsWith('ar/')) {
    localeOverride = 'ar-AE';
    path = path.slice(3);
  }

  const ticketParam = url.searchParams.get('ticket') || undefined;
  const tokenParam = url.searchParams.get('token') || undefined;
  const payParam = url.searchParams.get('pay') || undefined;
  const rawAmt = Number(url.searchParams.get('amount') || 0);
  const amountParam = Number.isFinite(rawAmt) && rawAmt > 0 ? rawAmt : undefined;
  const slugParam = url.searchParams.get('slug') || url.searchParams.get('plan') || undefined;

  if (!path || path === '/' || path === 'index.html' || path === 'index_apple.html') {
    return { page: 'home', localeOverride, ticketParam, tokenParam, payParam, amountParam };
  }

  if (SUBSLUG_PAGE_MAP[path]) {
    const mapped = SUBSLUG_PAGE_MAP[path];
    const cleanSlug = path.replace(/\.html$/, '');
    return {
      page: mapped,
      subSlug: LEGAL_SLUGS.has(cleanSlug) ? cleanSlug : undefined,
      localeOverride,
      ticketParam,
      tokenParam,
      payParam,
      amountParam,
    };
  }

  if (path === 'checkout' || path === 'checkout/' || path === 'checkout/ticket.html') {
    return {
      page: 'checkout',
      subSlug: slugParam || ticketParam || payParam,
      localeOverride,
      ticketParam,
      tokenParam,
      payParam,
      amountParam,
    };
  }

  if (path.startsWith('services/')) {
    const slug = path.replace(/\.html$/, '').replace(/\/index$/, '');
    return {
      page: 'services',
      subSlug: slug === 'services/index' ? undefined : slug,
      localeOverride,
    };
  }

  if (path.startsWith('blog/')) {
    const slug = path.replace(/\.html$/, '').replace(/\/index$/, '');
    return {
      page: 'help-articles',
      subSlug: slug === 'blog/index' || slug === 'blog' ? undefined : slug,
      localeOverride,
    };
  }

  if (path.startsWith('ai-directory')) {
    const slug = path
      .replace(/^ai-directory\/?/, '')
      .replace(/^(tool|advanced)\//, '')
      .replace(/\.html$/, '');
    return {
      page: 'ai-directory',
      subSlug: slug && slug !== 'index' ? slug : slugParam,
      localeOverride,
    };
  }

  if (path.startsWith('ads/')) {
    const slug = path.replace(/^ads\//, '').replace(/\.html$/, '');
    return { page: 'ads', subSlug: slug && slug !== 'index' ? slug : undefined, localeOverride };
  }

  if (path.startsWith('lp/')) {
    const slug = path.replace(/^lp\//, '').replace(/\.html$/, '');
    return { page: 'lp', subSlug: slug && slug !== 'index' ? slug : undefined, localeOverride };
  }

  // Fallback for hash routes if visited via legacy bookmarks
  const hash = url.hash.replace(/^#/, '');
  if (hash && hash !== 'home') {
    if (hash === 'admin' || hash === 'ops-portal' || hash === 'site-check' || hash === 'checkout') {
      return { page: hash as AppPage, localeOverride, ticketParam, tokenParam };
    }
  }

  return { page: 'home', localeOverride, ticketParam, tokenParam };
}

export function buildCanonicalPath(page: AppPage, subSlug?: string): string {
  const repoPrefix =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/wp-support-services/')
      ? '/wp-support-services'
      : '';

  switch (page) {
    case 'home':
      return `${repoPrefix}/`;
    case 'services':
      if (subSlug) {
        const clean = subSlug.replace(/^services\//, '').replace(/\.html$/, '');
        return `${repoPrefix}/services/${clean}.html`;
      }
      return `${repoPrefix}/services.html`;
    case 'n8n':
      return `${repoPrefix}/n8n.html`;
    case 'agentic-ai':
      return `${repoPrefix}/agentic-ai.html`;
    case 'ai-directory':
      return subSlug
        ? `${repoPrefix}/ai-directory/index.html?slug=${encodeURIComponent(subSlug)}`
        : `${repoPrefix}/ai-directory/index.html`;
    case 'help-articles':
      if (subSlug) {
        const clean = subSlug.replace(/^blog\//, '').replace(/\.html$/, '');
        return `${repoPrefix}/blog/${clean}.html`;
      }
      return `${repoPrefix}/blog/index.html`;
    case 'site-check':
      return `${repoPrefix}/site-check.html`;
    case 'pricing':
      return `${repoPrefix}/pricing.html`;
    case 'checkout':
      return subSlug
        ? `${repoPrefix}/checkout/ticket.html?plan=${encodeURIComponent(subSlug)}`
        : `${repoPrefix}/checkout/ticket.html`;
    case 'contact':
      return `${repoPrefix}/contact.html`;
    case 'ads':
      return subSlug
        ? `${repoPrefix}/ads/${subSlug.replace(/^ads\//, '').replace(/\.html$/, '')}.html`
        : `${repoPrefix}/ads/emergency-wordpress-support.html`;
    case 'lp':
      return subSlug
        ? `${repoPrefix}/lp/${subSlug.replace(/^lp\//, '').replace(/\.html$/, '')}.html`
        : `${repoPrefix}/lp/wordpress-maintenance-plans.html`;
    case 'track-ticket':
      return `${repoPrefix}/track-ticket.html`;
    case 'about':
      return `${repoPrefix}/about.html`;
    case 'admin':
      return `${repoPrefix}/admin.html`;
    case 'ops-portal':
      return `${repoPrefix}/ops-portal.html`;
    case 'legal':
      return `${repoPrefix}/${subSlug || 'privacy-policy'}.html`;
    default:
      return `${repoPrefix}/`;
  }
}
