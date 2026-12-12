import { useMemo, useState } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import {
  AD_CAMPAIGNS,
  BUSINESS_AGENT_OFFERS,
  LANDING_PAGES,
  MANAGED_N8N_TIERS,
  SERVICE_CATEGORIES,
  SERVICES_CATALOG,
} from '../data/relystackData';
import { AppPage } from '../types';

interface ServicesViewProps {
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

export function ServicesView({ onOpenLiveChat, onNavigate }: ServicesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SERVICES_CATALOG.filter((item) => {
      const catMatch = selectedCategory === 'All' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.roiHighlight.toLowerCase().includes(q)
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="bg-white">
      {/* Black Hero matching services.html */}
      <section className="bg-black py-14 text-white">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                RelyStack Catalog · {SERVICES_CATALOG.length} Engineering Services + Managed n8n +
                Business AI Agents
              </p>
              <h1 className="mt-2 text-balance text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                WordPress Support &amp; Marketing Automation Services
              </h1>
              <p className="mt-3 text-[17px] leading-[1.5] text-white/75">
                Complete WordPress support, Managed n8n workflows, Autonomous Marketing/Sales/Audit/Ops
                Agents, plus Salesforce Marketing Cloud, HubSpot, Pardot, Marketo, and Braze.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#08655C] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>View Pricing ($29–$2,849)</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Managed n8n & Business Agents Quick Commercial Bar */}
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

          {/* Search & Category Filter */}
          <div className="mt-7 flex flex-col gap-4">
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6e6e73]" />
              <input
                type="search"
                aria-label="Search RelyStack services"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search services (e.g. Managed n8n, Marketing Agent, Audit, HPOS, HubSpot)..."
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
                All ({SERVICES_CATALOG.length})
              </button>
              {SERVICE_CATEGORIES.map((cat) => (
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

      {/* Catalog Grid */}
      <section className="py-12">
        <div className="mx-auto max-w-[1160px] space-y-12 px-6">
          {/* Managed n8n + Business Agents Dedicated Showcase */}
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
                    onClick={() => onOpenLiveChat(`${t.name} (${t.priceLabel}/mo)`)}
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
                    onClick={() => onOpenLiveChat(`${a.name} (${a.priceLabel})`)}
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
                Showing{' '}
                <span className="font-mono font-semibold text-[#1d1d1f]">{filtered.length}</span>{' '}
                WordPress &amp; IT services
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
                  Ask our engineers directly in Live Chat and we will match the right plan or $29
                  quick fix.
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
                {filtered.map((service) => (
                  <article
                    key={service.id}
                    className="flex flex-col justify-between rounded-[16px] border border-[#d2d2d7] bg-white p-6 transition-colors hover:border-[#0D9488]/50"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6e6e73]">
                        <span>{service.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-[#0D9488]">{service.slaTarget} SLA</span>
                      </div>

                      <h3 className="mt-2 text-lg font-semibold text-[#1d1d1f]">{service.name}</h3>
                      <p className="mt-2 text-xs font-medium text-[#424245]">
                        {service.roiHighlight}
                      </p>

                      <ul className="mt-4 space-y-1.5 border-t border-[#e5e5ea] pt-3 text-xs text-[#515154]">
                        {service.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#e5e5ea] pt-4">
                      <div>
                        <span className="text-xs text-[#6e6e73]">From </span>
                        <span className="font-mono text-sm font-bold text-[#1d1d1f]">
                          ${service.startingPriceUsd}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLiveChat(`${service.name} (From $${service.startingPriceUsd})`)
                        }
                        className="rounded-full bg-[#0B7A70] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                      >
                        Order / Book
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Dedicated Vertical Landing Pages */}
          <div className="rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-6">
            <h2 className="text-lg font-semibold text-[#1d1d1f]">
              Dedicated Vertical Solutions
            </h2>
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
    </div>
  );
}
