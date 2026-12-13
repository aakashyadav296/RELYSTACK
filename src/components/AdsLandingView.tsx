import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Clock,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { AD_CAMPAIGNS, HERO_BANNER_IMAGE, LANDING_PAGES } from '../data/relystackData';
import { AdCampaignPage, AppPage, LandingPageVertical } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';
import { SmartLeadForm } from './SmartLeadForm';

interface AdsLandingViewProps {
  mode: 'ads' | 'lp';
  initialSlug?: string;
  onNavigate: (page: AppPage, subSlug?: string) => void;
  onOpenLiveChat: (serviceName?: string) => void;
}

interface RawExtractedCampaign {
  slug: string;
  legacyUrl?: string;
  title?: string;
  h1?: string;
  description?: string;
  headings?: string[];
  paragraphs?: string[];
  bullets?: string[];
}

function normalizeAdSlug(slug: string): string {
  return slug.replace(/^ads\//, '').replace(/\.html$/, '');
}

function normalizeLpSlug(slug: string): string {
  return slug.replace(/^lp\//, '').replace(/\.html$/, '');
}

function inferCheckoutPlan(slug: string): string {
  if (slug.includes('n8n') || slug.includes('automation')) return 'n8n-managed-growth';
  if (slug.includes('ai') || slug.includes('mcp')) return 'website-ops-agent';
  if (slug.includes('emergency') || slug.includes('fix')) return 'quick-fix-30m';
  if (slug.includes('woocommerce') || slug.includes('hpos') || slug.includes('speed')) {
    return 'silver-plan';
  }
  return 'gold-plan';
}

function getAdImage(slug: string, fallback?: string): string {
  const s = slug.toLowerCase();
  if (s.includes('emergency') || s.includes('diagnose') || s.includes('fix')) {
    return resolveAppAsset('img/hero-diagnose.jpg');
  }
  if (s.includes('woo') || s.includes('commerce') || s.includes('checkout') || s.includes('cart')) {
    return resolveAppAsset('img/hero-cart.jpg');
  }
  if (s.includes('n8n') || s.includes('automation') || s.includes('crm')) {
    return resolveAppAsset('img/hero-flow.jpg');
  }
  if (s.includes('ai') || s.includes('agent') || s.includes('mcp')) {
    return resolveAppAsset('img/hero-mesh.jpg');
  }
  if (s.includes('security') || s.includes('malware') || s.includes('waf')) {
    return resolveAppAsset('img/hero-shield.jpg');
  }
  if (s.includes('speed') || s.includes('vitals') || s.includes('performance')) {
    return resolveAppAsset('img/hero-gauge.jpg');
  }
  if (s.includes('dev') || s.includes('migration') || s.includes('custom')) {
    return resolveAppAsset('img/hero-code.jpg');
  }
  return fallback || resolveAppAsset('img/hero-code.jpg');
}

const CONVERSION_GUARANTEES = [
  {
    icon: Clock,
    metric: '15–30 min SLA',
    title: 'Direct Engineer Assignment',
    desc: 'Every campaign inquiry receives an instant Ticket ID and senior WordPress or n8n triage without tiered call centers.',
  },
  {
    icon: ShieldCheck,
    metric: '100% Staging Safe',
    title: 'Zero Production Guesswork',
    desc: 'Every change runs behind staging verification, checksum diffs, and atomic rollback snapshots before go-live.',
  },
  {
    icon: CreditCard,
    metric: 'PayPal · Coinbase · Link',
    title: 'Instant Checkout or Payment Link',
    desc: 'Pay $29 Quick Fixes or monthly retainers directly online via PayPal, Coinbase Commerce, or an engineer-dispatched link.',
  },
];

export function AdsLandingView({
  mode,
  initialSlug,
  onNavigate,
  onOpenLiveChat,
}: AdsLandingViewProps) {
  const { profile } = useProfile();
  const [extractedAds, setExtractedAds] = useState<RawExtractedCampaign[]>([]);
  const [extractedLps, setExtractedLps] = useState<RawExtractedCampaign[]>([]);
  const [selectedAdSlug, setSelectedAdSlug] = useState<string>(
    initialSlug ? normalizeAdSlug(initialSlug) : AD_CAMPAIGNS[0].slug,
  );
  const [selectedLpSlug, setSelectedLpSlug] = useState<string>(
    initialSlug ? normalizeLpSlug(initialSlug) : LANDING_PAGES[0].slug,
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    fetch(resolveAppAsset('data/ads_full.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: RawExtractedCampaign[]) => {
        if (Array.isArray(data)) setExtractedAds(data);
      })
      .catch(() => {});

    fetch(resolveAppAsset('data/lp_full.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: RawExtractedCampaign[]) => {
        if (Array.isArray(data)) setExtractedLps(data);
      })
      .catch(() => {});
  }, []);

  const allAds = useMemo<AdCampaignPage[]>(() => {
    const bySlug = new Map<string, AdCampaignPage>();
    for (const ad of AD_CAMPAIGNS) {
      bySlug.set(ad.slug, {
        ...ad,
        imagePath: getAdImage(ad.slug, ad.imagePath),
      });
    }
    for (const raw of extractedAds) {
      const cleanSlug = normalizeAdSlug(raw.slug);
      if (bySlug.has(cleanSlug)) continue;
      const bullets = Array.isArray(raw.bullets) ? raw.bullets : [];
      bySlug.set(cleanSlug, {
        slug: cleanSlug,
        eyebrow: cleanSlug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        headline: raw.h1 || raw.title || cleanSlug,
        lead: raw.description || (raw.paragraphs && raw.paragraphs[0]) || '',
        slaCommitment: 'Response <= 30 min · 24/7',
        roiMetric: 'Production SLA protection',
        roiContext: raw.description || 'Verified engineering deliverables under fixed SLAs.',
        startingPrice: '$29 / 30-min or $195+ care',
        imagePath: getAdImage(cleanSlug, HERO_BANNER_IMAGE),
        imageAlt: raw.h1 || 'RelyStack Campaign Engineering',
        diagnosticsChecklist: bullets.slice(0, 3).length
          ? bullets.slice(0, 3)
          : ['Root-cause stack telemetry audit', 'Security & Core Web Vitals inspection', 'Staging reproduction before changes'],
        deliverables: (raw.paragraphs || []).slice(1, 5).length
          ? (raw.paragraphs || []).slice(1, 5)
          : ['Written technical audit & deployment log', 'Rollback-tested configuration changes', 'Direct Microsoft Teams engineering handoff'],
        faq: [
          {
            q: 'How fast does triage begin?',
            a: 'Your ticket receives an immediate ID and engineering response within 15–30 minutes 24/7.',
          },
          {
            q: 'Do you support self-hosted & enterprise infrastructure?',
            a: 'Yes. Everything runs on your infrastructure with full audit trails and least-privilege controls.',
          },
        ],
      });
    }
    return Array.from(bySlug.values());
  }, [extractedAds]);

  const allLps = useMemo<LandingPageVertical[]>(() => {
    const bySlug = new Map<string, LandingPageVertical>();
    for (const lp of LANDING_PAGES) {
      bySlug.set(lp.slug, lp);
    }
    for (const raw of extractedLps) {
      const cleanSlug = normalizeLpSlug(raw.slug);
      if (bySlug.has(cleanSlug)) continue;
      const bullets = Array.isArray(raw.bullets) ? raw.bullets : [];
      bySlug.set(cleanSlug, {
        slug: cleanSlug,
        title: raw.title || raw.h1 || cleanSlug,
        metaDescription: raw.description || '',
        headline: raw.h1 || raw.title || cleanSlug,
        lead: raw.description || (raw.paragraphs && raw.paragraphs[0]) || '',
        targetAudience: 'Enterprise WordPress, WooCommerce & Automation Teams',
        slaTarget: '24/7 SLA · Under 30-min first reply',
        beforeMetric: (raw.paragraphs && raw.paragraphs[2]) || 'Manual firefighting & downtime exposure',
        afterMetric: (raw.paragraphs && raw.paragraphs[3]) || 'Audited, automated, SLA-protected stack',
        roiOutcome: (raw.paragraphs && raw.paragraphs[1]) || raw.description || 'Predictable reliability and measurable revenue protection.',
        deliverables: bullets.length
          ? bullets
          : ['Comprehensive architecture audit', 'Zero-downtime staged execution', '24/7 monitoring & rollback safety'],
        complianceStandards: ['SOC-Ready Logs', 'Zero Lock-in', '24/7 Teams SLA'],
      });
    }
    return Array.from(bySlug.values());
  }, [extractedLps]);

  useEffect(() => {
    if (!initialSlug) return;
    const normAd = normalizeAdSlug(initialSlug);
    const normLp = normalizeLpSlug(initialSlug);
    if (mode === 'ads' && allAds.some((a) => a.slug === normAd)) {
      setSelectedAdSlug(normAd);
    }
    if (mode === 'lp' && allLps.some((l) => l.slug === normLp)) {
      setSelectedLpSlug(normLp);
    }
  }, [mode, initialSlug, allAds, allLps]);

  const activeAd = allAds.find((a) => a.slug === selectedAdSlug) || allAds[0];
  const activeLp = allLps.find((l) => l.slug === selectedLpSlug) || allLps[0];
  const activeCheckoutSlug = inferCheckoutPlan(mode === 'ads' ? activeAd.slug : activeLp.slug);
  const utmLabel =
    profile.attribution?.gclid || profile.attribution?.utm_campaign || profile.attribution?.utm_source;

  return (
    <div className="bg-white">
      {/* Sub-navigation selector bar for all 7 Google Ads pages & 9 Landing Pages */}
      <section className="border-b border-slate-200 bg-[#f5f5f7] py-4">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-full bg-slate-200/80 p-1">
              <button
                type="button"
                onClick={() => onNavigate('ads', activeAd.slug)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'ads' ? 'bg-black text-white' : 'text-slate-700 hover:text-black'
                }`}
              >
                Google Ads Pages ({allAds.length})
              </button>
              <button
                type="button"
                onClick={() => onNavigate('lp', activeLp.slug)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                  mode === 'lp' ? 'bg-black text-white' : 'text-slate-700 hover:text-black'
                }`}
              >
                Vertical Landing Pages ({allLps.length})
              </button>
            </div>

            <div className="flex items-center gap-4">
              {utmLabel && (
                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-medium text-[#0B7A70]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Ad Attribution Tracked
                </span>
              )}
              <button
                type="button"
                onClick={() => onNavigate('pricing')}
                className="text-xs font-semibold text-[#0B7A70] hover:underline cursor-pointer whitespace-nowrap"
              >
                Full Pricing ($29–$2,849) →
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {mode === 'ads'
              ? allAds.map((ad) => (
                  <button
                    key={ad.slug}
                    type="button"
                    onClick={() => {
                      setSelectedAdSlug(ad.slug);
                      setOpenFaqIdx(0);
                      onNavigate('ads', ad.slug);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      activeAd.slug === ad.slug
                        ? 'bg-[#0B7A70] text-white'
                        : 'border border-[#d2d2d7] bg-white text-[#424245] hover:border-[#0D9488]'
                    }`}
                  >
                    {ad.eyebrow}
                  </button>
                ))
              : allLps.map((lp) => (
                  <button
                    key={lp.slug}
                    type="button"
                    onClick={() => {
                      setSelectedLpSlug(lp.slug);
                      onNavigate('lp', lp.slug);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      activeLp.slug === lp.slug
                        ? 'bg-[#0B7A70] text-white'
                        : 'border border-[#d2d2d7] bg-white text-[#424245] hover:border-[#0D9488]'
                    }`}
                  >
                    {lp.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                  </button>
                ))}
          </div>
        </div>
      </section>

      {mode === 'ads' ? (
        <>
          <section className="relative overflow-hidden bg-black py-12 text-white">
            <HeroCanvas />
            <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold tracking-[0.03em] text-[#5eead4]">
                    Google Ads Dedicated Campaign · {activeAd.eyebrow}
                  </p>
                  <h1 className="mt-2.5 text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
                    {activeAd.headline}
                  </h1>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
                    {activeAd.lead}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenLiveChat(activeAd.headline)}
                      className="rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Start Live 15-Min Triage
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('checkout', activeCheckoutSlug)}
                      className="rounded-full border border-white/25 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
                    >
                      Pay Online ({activeAd.startingPrice})
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('site-check')}
                      className="rounded-full border border-[#0D9488]/60 px-5 py-2.5 text-sm font-medium text-[#5eead4] hover:bg-[#0D9488]/10 cursor-pointer"
                    >
                      30s Free Site Check ›
                    </button>
                  </div>

                  <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/15 pt-5 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-white/55">Guaranteed SLA</p>
                      <p className="mt-1 font-mono text-sm font-bold tabular-nums text-white">
                        {activeAd.slaCommitment}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/55">Business Outcome</p>
                      <p className="mt-1 font-mono text-sm font-bold text-[#5eead4]">
                        {activeAd.roiMetric}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-white/55">Starting Price</p>
                      <p className="mt-1 font-mono text-sm font-bold tabular-nums text-white">
                        {activeAd.startingPrice}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="art-frame relative h-[280px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                    <img
                      src={getAdImage(activeAd.slug, activeAd.imagePath)}
                      alt={activeAd.imageAlt}
                      width={1200}
                      height={900}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                    />
                    <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-200">
                      {activeAd.roiContext}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-12">
            <div className="mx-auto max-w-[1160px] px-6">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-6">
                  <div className="tile rounded-2xl border border-[#d2d2d7] bg-white p-6">
                    <h2 className="text-lg font-bold text-[#1d1d1f]">01. Diagnostics Included</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#424245]">
                      {activeAd.diagnosticsChecklist.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 text-[#0B7A70] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="tile rounded-2xl border border-[#d2d2d7] bg-white p-6">
                    <h2 className="text-lg font-bold text-[#1d1d1f]">02. Verified Deliverables</h2>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#424245]">
                      {activeAd.deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 text-[#0B7A70] shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="tile rounded-2xl border border-[#d2d2d7] bg-white p-6">
                    <h2 className="text-lg font-bold text-[#1d1d1f]">
                      03. Frequently Asked Questions
                    </h2>
                    <div className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
                      {activeAd.faq.map((f, idx) => {
                        const open = openFaqIdx === idx;
                        return (
                          <div key={f.q} className="py-3">
                            <button
                              type="button"
                              onClick={() => setOpenFaqIdx(open ? null : idx)}
                              className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-[#1d1d1f] cursor-pointer"
                            >
                              <span>{f.q}</span>
                              <ChevronDown
                                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                                  open ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                            {open && (
                              <p className="mt-2 text-sm leading-relaxed text-[#515154]">{f.a}</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="sticky top-28 rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6 sm:p-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xl font-bold text-[#1d1d1f]">
                        Order or Get Immediate Help
                      </h2>
                      <button
                        type="button"
                        onClick={() => onNavigate('checkout', activeCheckoutSlug)}
                        className="rounded-full bg-[#0B7A70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                      >
                        Pay Online →
                      </button>
                    </div>
                    <p className="mb-5 text-sm text-[#515154]">
                      Pre-hydrated from cookies, session, or Chrome autofill. UTM &amp; GCLID synced
                      to our engineering desk.
                    </p>
                    <SmartLeadForm
                      defaultServiceName={activeAd.headline}
                      defaultSlaTier={activeAd.slug.includes('emergency') ? '15m' : '30m'}
                      defaultPriority={activeAd.slug.includes('emergency') ? 'emergency' : 'high'}
                      submitLabel="Request Immediate Assistance"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      ) : (
        <>
          <section className="relative overflow-hidden bg-black py-12 text-white">
            <HeroCanvas />
            <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
                <div className="lg:col-span-7">
                  <p className="text-xs font-semibold text-[#5eead4]">{activeLp.targetAudience}</p>
                  <h1 className="mt-2.5 max-w-4xl text-balance text-3xl font-bold leading-[1.08] tracking-tight sm:text-5xl">
                    {activeLp.headline}
                  </h1>
                  <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80">
                    {activeLp.lead}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onOpenLiveChat(activeLp.title)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      <span>Book This Solution</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('checkout', activeCheckoutSlug)}
                      className="rounded-full border border-white/25 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
                    >
                      Proceed to Checkout
                    </button>
                    <span className="text-xs text-white/65">
                      {activeLp.complianceStandards.join(' · ')}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="art-frame relative h-[260px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                    <img
                      src={resolveAppAsset('img/hero-monitor.jpg')}
                      alt={`${activeLp.title} live telemetry monitor`}
                      width={1200}
                      height={800}
                      decoding="async"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                      className="h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                    />
                    <div className="absolute bottom-4 left-4 right-4">
                      <p className="font-mono text-xs font-semibold text-[#5eead4]">
                        {activeLp.slaTarget}
                      </p>
                      <p className="mt-1 text-xs text-slate-200">{activeLp.roiOutcome}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="py-12">
            <div className="mx-auto max-w-[1160px] px-6">
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
                <div className="space-y-8 lg:col-span-7">
                  <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6 sm:grid-cols-3">
                    <div className="tile rounded-xl border border-[#e5e5ea] bg-white p-4">
                      <p className="text-xs text-[#6e6e73]">Before RelyStack</p>
                      <p className="mt-1 text-sm font-semibold text-[#1d1d1f]">
                        {activeLp.beforeMetric}
                      </p>
                    </div>
                    <div className="tile rounded-xl border border-[#0D9488]/40 bg-white p-4">
                      <p className="text-xs text-[#6e6e73]">After RelyStack</p>
                      <p className="mt-1 text-sm font-semibold text-[#0B7A70]">
                        {activeLp.afterMetric}
                      </p>
                    </div>
                    <div className="tile rounded-xl border border-[#e5e5ea] bg-white p-4">
                      <p className="text-xs text-[#6e6e73]">Commitment</p>
                      <p className="mt-1 font-mono text-sm font-semibold text-[#1d1d1f]">
                        {activeLp.slaTarget}
                      </p>
                    </div>
                  </div>

                  <div className="tile rounded-2xl border border-[#d2d2d7] bg-white p-6">
                    <h2 className="text-lg font-bold text-[#1d1d1f]">
                      ROI &amp; Included Deliverables
                    </h2>
                    <p className="mt-2 text-sm text-[#424245]">{activeLp.roiOutcome}</p>
                    <ul className="mt-4 space-y-2.5 text-sm text-[#1d1d1f]">
                      {activeLp.deliverables.map((d) => (
                        <li key={d} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 text-[#0B7A70] shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="sticky top-28 rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6 sm:p-8">
                    <h2 className="text-xl font-bold text-[#1d1d1f]">Request This Service</h2>
                    <p className="mt-1 mb-5 text-sm text-[#515154]">
                      Pre-hydrated with your saved First Name, Last Name, Phone, and Email.
                    </p>
                    <SmartLeadForm
                      compact
                      defaultServiceName={activeLp.title}
                      defaultSlaTier="30m"
                      submitLabel="Get Started"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        </>
      )}

      {/* Conversion Proof & Engineering Guarantee Strip */}
      <section className="border-t border-slate-200 bg-[#f8fafc] py-12">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {CONVERSION_GUARANTEES.map((g) => {
              const GuaranteeIcon = g.icon;
              return (
                <div
                  key={g.title}
                  className="tile flex flex-col justify-between rounded-2xl border border-[#d2d2d7] bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <GuaranteeIcon className="h-5 w-5 text-[#0B7A70]" />
                      <span className="font-mono text-xs font-bold tabular-nums text-[#0B7A70]">
                        {g.metric}
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#1d1d1f]">{g.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#424245]">{g.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        variant="showcase"
        title="Launch your fix or managed retainer in minutes"
        subtitle="Checkout instantly via PayPal or Coinbase Commerce, or request a direct Payment Link from our engineering desk."
        onNavigate={onNavigate}
        onPrimaryAction={() => onNavigate('checkout', activeCheckoutSlug)}
      />
    </div>
  );
}
