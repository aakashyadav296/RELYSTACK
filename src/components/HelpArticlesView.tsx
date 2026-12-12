import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { HELP_ARTICLES } from '../data/relystackData';
import { AppPage } from '../types';

interface HelpArticlesViewProps {
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

export function HelpArticlesView({ onOpenLiveChat, onNavigate }: HelpArticlesViewProps) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return HELP_ARTICLES;
    return HELP_ARTICLES.filter(
      (a) => a.title.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-teal-700">
                Help Articles &amp; Engineering Runbooks
              </p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
                Step-by-step WordPress, WooCommerce, CRM &amp; AI guides.
              </h1>
              <p className="mt-3 text-base text-slate-600">
                Prefer an engineer to resolve the issue for you right now? Start a 30-minute
                emergency session for $29.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLiveChat('$29 / 30-Min WordPress Fix')}
              className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Fix It For Me ($29)
            </button>
          </div>

          <div className="relative mt-6 max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search help articles"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search guides (e.g. HTTP 500, malware, WooCommerce, Braze, MCP)..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((art) => (
              <article
                key={art.slug}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
              >
                <div>
                  <p className="text-xs font-medium text-teal-700">Engineering Guide</p>
                  <h2 className="mt-2 font-display text-lg font-bold text-slate-950">{art.title}</h2>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {art.desc ||
                      'Production checklist with staging verification, rollback protection, and server hardening steps.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenLiveChat(`Help with: ${art.title}`)}
                    className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                  >
                    <span>Get engineer assistance</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('ads', 'emergency-wordpress-support')}
                    className="text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    SLA details
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
