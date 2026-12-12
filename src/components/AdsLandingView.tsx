import { useEffect, useState } from 'react';
import { ArrowRight, Check, ChevronDown } from 'lucide-react';
import { AD_CAMPAIGNS, LANDING_PAGES } from '../data/relystackData';
import { AppPage } from '../types';
import { SmartLeadForm } from './SmartLeadForm';

interface AdsLandingViewProps {
  mode: 'ads' | 'lp';
  initialSlug?: string;
  onNavigate: (page: AppPage, subSlug?: string) => void;
  onOpenLiveChat: (serviceName?: string) => void;
}

export function AdsLandingView({
  mode,
  initialSlug,
  onNavigate,
  onOpenLiveChat,
}: AdsLandingViewProps) {
  const [selectedAdSlug, setSelectedAdSlug] = useState<string>(
    initialSlug && AD_CAMPAIGNS.some((a) => a.slug === initialSlug)
      ? initialSlug
      : AD_CAMPAIGNS[0].slug,
  );
  const [selectedLpSlug, setSelectedLpSlug] = useState<string>(
    initialSlug && LANDING_PAGES.some((l) => l.slug === initialSlug)
      ? initialSlug
      : LANDING_PAGES[0].slug,
  );
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  useEffect(() => {
    if (!initialSlug) return;
    if (mode === 'ads' && AD_CAMPAIGNS.some((a) => a.slug === initialSlug)) {
      setSelectedAdSlug(initialSlug);
    }
    if (mode === 'lp' && LANDING_PAGES.some((l) => l.slug === initialSlug)) {
      setSelectedLpSlug(initialSlug);
    }
  }, [mode, initialSlug]);

  const activeAd = AD_CAMPAIGNS.find((a) => a.slug === selectedAdSlug) || AD_CAMPAIGNS[0];
  const activeLp = LANDING_PAGES.find((l) => l.slug === selectedLpSlug) || LANDING_PAGES[0];

  return (
    <div className="bg-white">
      {/* Sub-navigation selector bar */}
      <section className="border-b border-slate-200 bg-slate-50 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {mode === 'ads'
                ? AD_CAMPAIGNS.map((ad) => (
                    <button
                      key={ad.slug}
                      type="button"
                      onClick={() => {
                        setSelectedAdSlug(ad.slug);
                        setOpenFaqIdx(0);
                      }}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        activeAd.slug === ad.slug
                          ? 'bg-teal-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {ad.eyebrow}
                    </button>
                  ))
                : LANDING_PAGES.map((lp) => (
                    <button
                      key={lp.slug}
                      type="button"
                      onClick={() => setSelectedLpSlug(lp.slug)}
                      className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        activeLp.slug === lp.slug
                          ? 'bg-teal-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {lp.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                    </button>
                  ))}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('pricing')}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer whitespace-nowrap"
            >
              View All Pricing ($29–$2,849) →
            </button>
          </div>
        </div>
      </section>

      {mode === 'ads' ? (
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-7">
                <div>
                  <p className="text-sm font-medium text-teal-700">{activeAd.eyebrow}</p>
                  <h1 className="mt-3 max-w-2xl text-balance font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {activeAd.headline}
                  </h1>
                  <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                    {activeAd.lead}
                  </p>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Guaranteed SLA</p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-950">
                      {activeAd.slaCommitment}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Business Outcome</p>
                    <p className="mt-1 font-mono text-sm font-bold text-teal-700">
                      {activeAd.roiMetric}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Starting Price</p>
                    <p className="mt-1 font-mono text-sm font-bold text-slate-950">
                      {activeAd.startingPrice}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-slate-900">
                  <img
                    src={activeAd.imagePath}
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
                    className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"
                  />
                  <p className="absolute bottom-4 left-4 right-4 text-xs text-slate-200">
                    {activeAd.roiContext}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-8 border-t border-slate-200 pt-10 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    01. Diagnostics Included
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {activeAd.diagnosticsChecklist.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    02. Verified Deliverables
                  </h2>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {activeAd.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-200 pt-6">
                  <h2 className="font-display text-lg font-bold text-slate-950">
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
                            className="flex w-full items-center justify-between gap-4 text-left text-sm font-semibold text-slate-900 cursor-pointer"
                          >
                            <span>{f.q}</span>
                            <ChevronDown
                              className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                                open ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                          {open && (
                            <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.a}</p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold text-slate-950">
                    Order or Get Immediate Help
                  </h2>
                  <p className="mt-1 mb-5 text-sm text-slate-600">
                    Pre-hydrated from cookies, session, or Chrome autofill.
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
      ) : (
        <section className="py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
              <div className="space-y-8 lg:col-span-7">
                <div>
                  <p className="text-sm font-medium text-teal-700">{activeLp.targetAudience}</p>
                  <h1 className="mt-3 text-balance font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                    {activeLp.headline}
                  </h1>
                  <p className="mt-4 text-base leading-relaxed text-slate-600">{activeLp.lead}</p>
                </div>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-slate-500">Before RelyStack</p>
                    <p className="mt-1 text-sm font-semibold text-slate-900">
                      {activeLp.beforeMetric}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">After RelyStack</p>
                    <p className="mt-1 text-sm font-semibold text-teal-700">
                      {activeLp.afterMetric}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Commitment</p>
                    <p className="mt-1 font-mono text-sm font-semibold text-slate-900">
                      {activeLp.slaTarget}
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-slate-950">
                    ROI &amp; Included Deliverables
                  </h2>
                  <p className="mt-2 text-sm text-slate-700">{activeLp.roiOutcome}</p>
                  <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
                    {activeLp.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 text-teal-600 shrink-0" />
                        <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-5">
                  <button
                    type="button"
                    onClick={() => onOpenLiveChat(activeLp.title)}
                    className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 cursor-pointer"
                  >
                    <span>Book This Solution</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-slate-600">
                    {activeLp.complianceStandards.join(' · ')}
                  </span>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
                  <h2 className="font-display text-xl font-bold text-slate-950">
                    Request This Service
                  </h2>
                  <p className="mt-1 mb-5 text-sm text-slate-600">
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
      )}
    </div>
  );
}
