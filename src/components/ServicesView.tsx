import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Cpu,
  Search,
  Server,
  ShieldCheck,
  ShoppingCart,
  Workflow,
  Wrench,
} from 'lucide-react';
import {
  AD_CAMPAIGNS,
  BUSINESS_AGENT_OFFERS,
  LANDING_PAGES,
  MANAGED_N8N_TIERS,
  SERVICES_CATALOG,
} from '../data/relystackData';
import { AppPage, ExtractedServicePage } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';
import { SmartLeadForm } from './SmartLeadForm';

interface ServicesViewProps {
  subSlug?: string;
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

function getCategoryIcon(category: string) {
  const c = category.toLowerCase();
  if (c.includes('security') || c.includes('malware')) return ShieldCheck;
  if (c.includes('woo') || c.includes('commerce')) return ShoppingCart;
  if (c.includes('n8n') || c.includes('auto') || c.includes('crm')) return Workflow;
  if (c.includes('ai') || c.includes('agent')) return Bot;
  if (c.includes('speed') || c.includes('perf')) return Activity;
  if (c.includes('cloud') || c.includes('server') || c.includes('infra')) return Server;
  return Wrench;
}

export function ServicesView({ subSlug, onOpenLiveChat, onNavigate }: ServicesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [extractedServices, setExtractedServices] = useState<ExtractedServicePage[]>([]);

  useEffect(() => {
    fetch(resolveAppAsset('data/services_full.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: ExtractedServicePage[]) => {
        if (Array.isArray(data) && data.length > 0) setExtractedServices(data);
      })
      .catch(() => {});
  }, []);

  const allServices = useMemo(() => {
    const bySlug = new Map<
      string,
      {
        id: string;
        slug: string;
        name: string;
        category: string;
        slaTarget: string;
        startingPriceUsd: number;
        roiHighlight: string;
        deliverables: string[];
        headings: string[];
        paragraphs: string[];
        bullets: string[];
      }
    >();

    for (const s of SERVICES_CATALOG) {
      const cleanSlug = `services/${s.id}`.replace(/^services\/services\//, 'services/');
      bySlug.set(cleanSlug, {
        id: s.id,
        slug: cleanSlug,
        name: s.name,
        category: s.category,
        slaTarget: s.slaTarget,
        startingPriceUsd: s.startingPriceUsd,
        roiHighlight: s.roiHighlight,
        deliverables: s.deliverables,
        headings: [],
        paragraphs: [s.roiHighlight],
        bullets: s.deliverables,
      });
    }

    for (const ext of extractedServices) {
      const normalizedSlug = ext.slug.startsWith('services/') ? ext.slug : `services/${ext.slug}`;
      const existing = bySlug.get(normalizedSlug);
      bySlug.set(normalizedSlug, {
        id: normalizedSlug,
        slug: normalizedSlug,
        name: ext.h1 || ext.title || existing?.name || normalizedSlug,
        category: ext.category || existing?.category || 'WordPress Core & Higher-Ed',
        slaTarget: existing?.slaTarget || '30m',
        startingPriceUsd: existing?.startingPriceUsd || 49,
        roiHighlight: ext.description || existing?.roiHighlight || '',
        deliverables: ext.bullets?.length ? ext.bullets.slice(0, 4) : existing?.deliverables || [],
        headings: ext.headings || [],
        paragraphs: ext.paragraphs?.length ? ext.paragraphs : existing?.paragraphs || [],
        bullets: ext.bullets || [],
      });
    }

    return Array.from(bySlug.values());
  }, [extractedServices]);

  const categories = useMemo(
    () => Array.from(new Set(allServices.map((s) => s.category))),
    [allServices],
  );

  const selectedDetail = useMemo(() => {
    if (!subSlug) return null;
    const norm = subSlug.startsWith('services/') ? subSlug : `services/${subSlug}`;
    return (
      allServices.find(
        (s) => s.slug === norm || s.id === subSlug || s.slug.endsWith(`/${subSlug}`),
      ) || null
    );
  }, [allServices, subSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allServices.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.roiHighlight.toLowerCase().includes(q)
      );
    });
  }, [allServices, query, selectedCategory]);

  // Individual Service Detail View
  if (selectedDetail) {
    const DetailIcon = getCategoryIcon(selectedDetail.category);
    const bodyParagraphs = selectedDetail.paragraphs.slice(2);
    const meaningfulHeadings = selectedDetail.headings.slice(1);
    const pairedSections =
      meaningfulHeadings.length > 0 && bodyParagraphs.length > 0
        ? meaningfulHeadings.map((heading, idx) => ({
            heading,
            copy: bodyParagraphs[idx] || bodyParagraphs[bodyParagraphs.length - 1] || '',
          }))
        : selectedDetail.paragraphs.map((copy, idx) => ({
            heading: idx === 0 ? 'Scope & Engineering Overview' : `Delivery Stage 0${idx + 1}`,
            copy,
          }));
    const related = allServices
      .filter((s) => s.category === selectedDetail.category && s.slug !== selectedDetail.slug)
      .slice(0, 3);

    return (
      <div className="bg-white">
        <section className="relative overflow-hidden bg-black py-14 text-white">
          <HeroCanvas />
          <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-teal-400 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>All {allServices.length} Services</span>
                </button>
                <p className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-teal-400">
                  <DetailIcon className="h-3.5 w-3.5" />
                  <span>
                    {selectedDetail.category} · {selectedDetail.slaTarget} SLA · From $
                    {selectedDetail.startingPriceUsd}
                  </span>
                </p>
                <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight sm:text-5xl">
                  {selectedDetail.name}
                </h1>
                <p className="mt-4 max-w-3xl text-base leading-relaxed text-white/80">
                  {selectedDetail.paragraphs[1] || selectedDetail.roiHighlight}
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenLiveChat(selectedDetail.name)}
                    className="rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    Start Live Engineering Chat
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                    className="rounded-full border border-white/25 px-6 py-2.5 text-sm font-semibold text-white hover:bg-white/10 cursor-pointer"
                  >
                    Order Now (From ${selectedDetail.startingPriceUsd})
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('site-check')}
                    className="rounded-full border border-[#0D9488]/60 px-5 py-2.5 text-sm font-medium text-[#5eead4] hover:bg-[#0D9488]/10 cursor-pointer"
                  >
                    Run 30s Site Check ›
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="art-frame relative h-[240px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                  <img
                    src={resolveAppAsset('img/capability_server_hardening_1797105506783.jpg')}
                    alt={selectedDetail.name}
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                  />
                  <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-200">
                    Verified staging reproduction, zero-downtime deployment &amp; 30-day guarantee.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[1160px] px-6 py-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {selectedDetail.deliverables.length > 0 && (
                <div className="tile rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6">
                  <h2 className="text-base font-bold text-[#1d1d1f]">
                    Included Engineering Deliverables
                  </h2>
                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {(selectedDetail.bullets.length
                      ? selectedDetail.bullets
                      : selectedDetail.deliverables
                    ).map((b) => (
                      <li key={b} className="flex items-start gap-2 text-sm text-[#424245]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B7A70]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-4">
                {pairedSections.map((sec, idx) => (
                  <article
                    key={`${sec.heading}-${idx}`}
                    className="tile tile-lift rounded-2xl border border-[#e5e5eb] bg-white p-6"
                  >
                    <p className="font-mono text-[11px] font-semibold text-[#0D9488]">
                      {String(idx + 1).padStart(2, '0')}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-[#1d1d1f]">{sec.heading}</h2>
                    {sec.copy && (
                      <p className="mt-2 text-[15px] leading-relaxed text-[#424245]">{sec.copy}</p>
                    )}
                  </article>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="sticky top-28 rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6">
                <h2 className="text-xl font-bold text-[#1d1d1f]">
                  Request {selectedDetail.name}
                </h2>
                <p className="mt-1 mb-5 text-xs text-[#515154]">
                  Pre-hydrated from your saved profile · Free 15-minute engineering review included.
                </p>
                <SmartLeadForm
                  compact
                  defaultServiceName={selectedDetail.name}
                  defaultSlaTier={selectedDetail.slaTarget === '15m' ? '15m' : '30m'}
                  submitLabel="Start 15-Min Review"
                />
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-12 border-t border-[#e5e5ea] pt-10">
              <h2 className="text-lg font-bold text-[#1d1d1f]">
                Related {selectedDetail.category} Services
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
                {related.map((rel) => (
                  <button
                    key={rel.slug}
                    type="button"
                    onClick={() => onNavigate('services', rel.slug)}
                    className="tile tile-lift rounded-2xl border border-[#d2d2d7] bg-white p-5 text-left hover:border-[#0D9488] cursor-pointer"
                  >
                    <p className="font-mono text-xs font-semibold text-[#0D9488]">
                      From ${rel.startingPriceUsd} · {rel.slaTarget} SLA
                    </p>
                    <p className="mt-1 text-sm font-bold text-[#1d1d1f]">{rel.name}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-[#515154]">{rel.roiHighlight}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-black py-14 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                <Cpu className="h-3.5 w-3.5" />
                <span>RelyStack Catalog · {allServices.length} Service Pages + Managed n8n + Business AI</span>
              </p>
              <h1 className="mt-2 text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                WordPress Support &amp; Marketing Automation Services
              </h1>
              <p className="mt-3 text-[17px] leading-[1.5] text-white/75">
                Complete WordPress support, Managed n8n workflows, Autonomous Marketing/Sales/Audit/Ops
                Agents, plus Salesforce Marketing Cloud, HubSpot, Pardot, Marketo, and Braze.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('pricing')}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#08655C] cursor-pointer"
                >
                  <span>View Pricing ($29–$2,849)</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                  className="inline-flex min-h-[44px] items-center rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
                >
                  PayPal / Crypto Checkout
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="art-frame relative h-[240px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/hero-services.jpg')}
                  alt="RelyStack WordPress and marketing automation services"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                />
                <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-200">
                  {allServices.length}+ documented engineering runbooks · Median 12-min response 24/7
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-[#e5e5ea] bg-[#f5f5f7] py-8">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {AD_CAMPAIGNS.map((ad) => (
              <button
                key={ad.slug}
                type="button"
                onClick={() => onNavigate('ads', ad.slug)}
                className="rounded-[14px] border border-[#d2d2d7] bg-white p-4 text-left transition-colors hover:border-[#0D9488] cursor-pointer"
              >
                <p className="font-mono text-xs font-semibold text-[#0D9488]">{ad.startingPrice}</p>
                <p className="mt-1 text-sm font-semibold text-[#1d1d1f]">{ad.eyebrow}</p>
                <p className="mt-1 line-clamp-2 text-xs text-[#515154]">{ad.headline}</p>
              </button>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-4">
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e73]" />
              <input
                type="search"
                aria-label="Search RelyStack services"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search all 138+ services (e.g. Managed n8n, Marketing Agent, Audit, HPOS, HubSpot)..."
                className="w-full rounded-xl border border-[#d2d2d7] bg-white py-2.5 pl-10 pr-4 text-sm text-[#1d1d1f] placeholder:text-[#86868b] focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Service categories">
              <button
                type="button"
                role="tab"
                aria-selected={selectedCategory === 'All'}
                onClick={() => setSelectedCategory('All')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#0B7A70] text-white'
                    : 'bg-white text-[#424245] border border-[#d2d2d7] hover:border-[#0D9488]'
                }`}
              >
                All ({allServices.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#0B7A70] text-white'
                      : 'bg-white text-[#424245] border border-[#d2d2d7] hover:border-[#0D9488]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1160px] space-y-12 px-6">
          {/* Practice Pillars Photo Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                img: resolveAppAsset('img/hero-cart.jpg'),
                title: 'WooCommerce Checkout & HPOS',
                body: 'Eliminate cart stalls, webhook timeouts, and slow order meta queries with HPOS migrations and Redis.',
                icon: ShoppingCart,
                action: () => onNavigate('ads', 'woocommerce-speed-hpos'),
              },
              {
                img: resolveAppAsset('img/hero-shield.jpg'),
                title: 'Security & Malware Recovery',
                body: 'Immediate backdoor isolation, WordPress core verification, Cloudflare WAF tuning, and secret rotation.',
                icon: ShieldCheck,
                action: () => onNavigate('ads', 'wordpress-security-malware'),
              },
              {
                img: resolveAppAsset('img/capability_server_hardening_1797105506783.jpg'),
                title: 'Managed n8n & Server Ops',
                body: 'Dockerized Redis queues, Nginx tuning, automated offsite backups, and zero per-task SaaS markups.',
                icon: Server,
                action: () => onNavigate('n8n'),
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  onClick={card.action}
                  className="tile tile-lift flex cursor-pointer flex-col overflow-hidden rounded-[16px] border border-[#d2d2d7] bg-white"
                >
                  <div className="relative h-36 bg-slate-900">
                    <img
                      src={card.img}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                    />
                    <span className="absolute bottom-3 left-4 inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#5eead4]">
                      <Icon className="h-3.5 w-3.5" />
                      <span>Core Practice</span>
                    </span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-base font-bold text-[#1d1d1f]">{card.title}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#515154]">{card.body}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-[#1d1d1f]">
                Managed n8n Services &amp; Business AI Agents
              </h2>
              <div className="flex gap-3 text-xs font-semibold text-[#0D9488]">
                <button type="button" onClick={() => onNavigate('n8n')} className="hover:underline cursor-pointer">
                  All Managed n8n plans ›
                </button>
                <button type="button" onClick={() => onNavigate('agentic-ai')} className="hover:underline cursor-pointer">
                  All Business Agents ›
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {MANAGED_N8N_TIERS.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#d2d2d7] bg-[#f5f5f7] p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0D9488]">Managed n8n</span>
                      <span className="font-mono text-sm font-bold text-[#1d1d1f]">
                        {t.priceLabel}/mo
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-semibold text-[#1d1d1f]">{t.name}</h3>
                    <p className="mt-1.5 text-xs text-[#515154]">{t.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('checkout', t.id)}
                    className="mt-4 w-full rounded-full bg-[#0B7A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    Order Managed n8n
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BUSINESS_AGENT_OFFERS.map((a) => (
                <div
                  key={a.id}
                  className="flex flex-col justify-between rounded-[16px] border border-[#d2d2d7] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0D9488]">{a.category}</span>
                      <span className="font-mono text-xs font-bold text-[#1d1d1f]">
                        {a.priceLabel}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-[#1d1d1f]">{a.name}</h3>
                    <p className="mt-1.5 text-xs text-[#515154]">{a.roiMetric}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('checkout', a.id)}
                    className="mt-4 w-full rounded-full border border-[#0D9488] px-3 py-1.5 text-xs font-semibold text-[#0D9488] hover:bg-[#0D9488]/10 cursor-pointer"
                  >
                    Deploy {a.category} Agent
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-5 flex items-center justify-between text-xs text-[#6e6e73]">
              <span>
                Showing <span className="font-mono font-semibold text-[#1d1d1f]">{filtered.length}</span>{' '}
                WordPress &amp; IT service pages
              </span>
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setSelectedCategory('All');
                  }}
                  className="font-medium text-[#0D9488] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-xl border border-[#d2d2d7] bg-[#f5f5f7] p-10 text-center">
                <p className="text-base font-semibold text-[#1d1d1f]">No matching service found</p>
                <p className="mt-1 text-sm text-[#515154]">
                  Ask our engineers directly in Live Chat and we will match the right plan or $29 quick fix.
                </p>
                <button
                  type="button"
                  onClick={() => onOpenLiveChat('Custom WordPress / IT Scope')}
                  className="mt-4 rounded-full bg-[#0B7A70] px-5 py-2 text-sm font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  Start Live Chat
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((service) => {
                  const SvcIcon = getCategoryIcon(service.category);
                  return (
                    <article
                      key={service.slug}
                      className="tile tile-lift flex flex-col justify-between rounded-[16px] border border-[#d2d2d7] bg-white p-6 transition-colors hover:border-[#0D9488]/50"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-[#6e6e73]">
                          <SvcIcon className="h-3.5 w-3.5 text-[#0D9488]" />
                          <span>{service.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[#0D9488]">{service.slaTarget} SLA</span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onNavigate('services', service.slug)}
                          className="mt-2 block text-left text-lg font-semibold text-[#1d1d1f] hover:text-[#0B7A70] cursor-pointer"
                        >
                          {service.name}
                        </button>
                        <p className="mt-2 line-clamp-3 text-xs font-medium text-[#424245]">
                          {service.roiHighlight}
                        </p>

                        {service.deliverables.length > 0 && (
                          <ul className="mt-4 space-y-1.5 border-t border-[#e5e5ea] pt-3 text-xs text-[#515154]">
                            {service.deliverables.slice(0, 3).map((d) => (
                              <li key={d} className="flex items-start gap-2">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                                <span className="line-clamp-1">{d}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-[#e5e5ea] pt-4">
                        <button
                          type="button"
                          onClick={() => onNavigate('services', service.slug)}
                          className="text-xs font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                        >
                          View details ›
                        </button>
                        <button
                          type="button"
                          onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                          className="rounded-full bg-[#0B7A70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                        >
                          From ${service.startingPriceUsd}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-6">
            <h2 className="text-lg font-semibold text-[#1d1d1f]">Dedicated Vertical Solutions</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {LANDING_PAGES.map((lp) => (
                <button
                  key={lp.slug}
                  type="button"
                  onClick={() => onNavigate('lp', lp.slug)}
                  className="rounded-[12px] border border-[#d2d2d7] bg-white p-4 text-left hover:border-[#0D9488] cursor-pointer"
                >
                  <p className="font-mono text-xs font-semibold text-[#0D9488]">{lp.slaTarget}</p>
                  <p className="mt-1 text-sm font-semibold text-[#1d1d1f]">{lp.title}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        eyebrow="Full-Stack Engineering Support"
        headline="Ship fixes & CRM automations with zero downtime."
        description="Start any service with written root-cause notes, staging reproduction, and 30-day money-back protection."
        primaryLabel="Order Quick Fix ($29)"
        onNavigate={onNavigate}
      />
    </div>
  );
}
