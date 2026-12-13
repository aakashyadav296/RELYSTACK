import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { AppPage, SearchIndexItem } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';

interface ServiceFinderModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (page: AppPage, slug?: string) => void;
}

const STATIC_SHORTCUTS: SearchIndexItem[] = [
  { kind: 'service', slug: '', title: '30-Second Instant Site Check', category: 'Diagnostic Tool', summary: 'Audit TTFB, TLS, WordPress/WooCommerce detection, and security headers live.' },
  { kind: 'service', slug: '', title: 'Managed n8n Hosting ($99–$499/mo)', category: 'Automation Hub', summary: 'Self-hosted Dockerized n8n instances with zero per-task SaaS fees.' },
  { kind: 'service', slug: '', title: 'Business AI Agents (Marketing, Sales, Audit, Ops)', category: 'Agentic AI Hub', summary: 'Autonomous marketing, sales qualification, website QA audit, and site ops agents.' },
  { kind: 'service', slug: '', title: 'PayPal & Crypto Checkout', category: 'Billing', summary: 'Pay support tickets or order Managed n8n and AI Agent plans.' },
  { kind: 'service', slug: '', title: 'Admin Console', category: 'Operations', summary: 'Live chat inbox, site config, tickets, and leads overview.' },
  { kind: 'service', slug: '', title: 'Ops Portal & CRM', category: 'Operations', summary: 'Pipeline stages, PayPal settings, magic ticket links, and CSV exports.' },
];

type KindFilter = 'all' | 'service' | 'blog' | 'ai-tool' | 'ad' | 'lp';

export function ServiceFinderModal({ open, onClose, onNavigate }: ServiceFinderModalProps) {
  const [items, setItems] = useState<SearchIndexItem[]>([]);
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open || items.length > 0) return;
    fetch(resolveAppAsset('data/search_index.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: SearchIndexItem[]) => {
        if (Array.isArray(data)) setItems(data);
      })
      .catch(() => {});
  }, [open, items.length]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const combined = q ? [...STATIC_SHORTCUTS, ...items] : [...STATIC_SHORTCUTS, ...items];
    return combined
      .filter((item) => {
        if (kindFilter !== 'all' && item.kind !== kindFilter) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.slug.toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [items, query, kindFilter]);

  const selectItem = (item: SearchIndexItem) => {
    onClose();
    if (!item.slug) {
      if (item.title.includes('Site Check')) onNavigate('site-check');
      else if (item.title.includes('Managed n8n')) onNavigate('n8n');
      else if (item.title.includes('Business AI Agents')) onNavigate('agentic-ai');
      else if (item.title.includes('Checkout')) onNavigate('checkout');
      else if (item.title.includes('Admin Console')) onNavigate('admin');
      else if (item.title.includes('Ops Portal')) onNavigate('ops-portal');
      return;
    }
    if (item.kind === 'service') onNavigate('services', item.slug);
    else if (item.kind === 'blog') onNavigate('help-articles', item.slug);
    else if (item.kind === 'ai-tool') onNavigate('ai-directory', item.slug);
    else if (item.kind === 'ad') onNavigate('ads', item.slug);
    else if (item.kind === 'lp') onNavigate('lp', item.slug);
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Service Finder"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-16 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#d2d2d7] bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#e5e5eb] px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-[#0D9488]" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((prev) => Math.min(prev + 1, Math.max(0, filtered.length - 1)));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((prev) => Math.max(prev - 1, 0));
              } else if (e.key === 'Enter' && filtered[activeIndex]) {
                e.preventDefault();
                selectItem(filtered[activeIndex]);
              } else if (e.key === 'Escape') {
                onClose();
              }
            }}
            placeholder="Search 460+ services, blog guides, AI tools, n8n, WooCommerce..."
            className="w-full text-sm text-[#1d1d1f] placeholder-[#6e6e73] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close service finder"
            className="rounded-lg border border-[#e5e5eb] px-2 py-1 text-xs text-[#6e6e73] hover:bg-[#f5f5f7] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#e5e5eb] bg-[#f5f5f7] px-4 py-2.5">
          {(
            [
              { id: 'all', label: `All (${items.length + STATIC_SHORTCUTS.length})` },
              { id: 'service', label: 'Services (138+)' },
              { id: 'blog', label: 'Blog Guides (128+)' },
              { id: 'ai-tool', label: 'AI Directory (180+)' },
              { id: 'ad', label: 'Ads (7)' },
              { id: 'lp', label: 'Solutions (9)' },
            ] as { id: KindFilter; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setKindFilter(tab.id);
                setActiveIndex(0);
              }}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                kindFilter === tab.id
                  ? 'bg-white text-[#0B7A70] shadow-xs border border-[#d2d2d7]'
                  : 'text-[#424245] hover:text-[#1d1d1f]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="max-h-[380px] overflow-y-auto divide-y divide-[#f2f2f5]">
          {filtered.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-[#6e6e73]">
              No matching page found for “{query}”. Try keywords like WooCommerce, n8n, malware, or SFMC.
            </div>
          ) : (
            filtered.map((item, idx) => (
              <button
                key={`${item.kind}-${item.slug}-${item.title}-${idx}`}
                type="button"
                onClick={() => selectItem(item)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors cursor-pointer ${
                  idx === activeIndex ? 'bg-teal-50/70' : 'hover:bg-[#f5f5f7]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#6e6e73]">
                    <span className="font-semibold text-[#0B7A70]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.kind}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-semibold text-[#1d1d1f]">{item.title}</p>
                  {item.summary && (
                    <p className="mt-0.5 truncate text-xs text-[#6e6e73]">{item.summary}</p>
                  )}
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#6e6e73]" />
              </button>
            ))
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#e5e5eb] bg-[#f5f5f7] px-4 py-2.5 text-[11px] text-[#6e6e73]">
          <span>Use ↑ ↓ to navigate · Enter to open</span>
          <span>Live catalog index ready</span>
        </div>
      </div>
    </div>
  );
}
