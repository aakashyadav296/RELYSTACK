import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CheckCircle2,
  Search,
  Shield,
  ShoppingCart,
  Workflow,
} from 'lucide-react';
import { HELP_ARTICLES } from '../data/relystackData';
import { AppPage, ExtractedBlogPost } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';

interface HelpArticlesViewProps {
  subSlug?: string;
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

const TOPIC_INDEX = [
  {
    label: 'HTTP 500 & Fatal Errors',
    keyword: '500',
    desc: 'White screen, PHP fatal debugging, and plugin conflicts',
    icon: AlertTriangle,
  },
  {
    label: 'WAF, SSL & Security',
    keyword: 'security',
    desc: 'Malware cleanup, headers, and Cloudflare firewall rules',
    icon: Shield,
  },
  {
    label: 'Managed n8n & Webhooks',
    keyword: 'n8n',
    desc: 'Docker workers, queue reliability, and CRM payload sync',
    icon: Workflow,
  },
  {
    label: 'WooCommerce & Checkout',
    keyword: 'woo',
    desc: 'HPOS migration, cart sessions, and payment webhooks',
    icon: ShoppingCart,
  },
  {
    label: 'AI Agents & MCP',
    keyword: 'mcp',
    desc: 'Autonomous audit, RAG, and staging operations workflows',
    icon: Bot,
  },
  {
    label: 'Speed & Core Web Vitals',
    keyword: 'speed',
    desc: 'Redis object cache, TTFB drops, and database tuning',
    icon: Activity,
  },
];

export function HelpArticlesView({ subSlug, onOpenLiveChat, onNavigate }: HelpArticlesViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [posts, setPosts] = useState<ExtractedBlogPost[]>([]);

  useEffect(() => {
    fetch(resolveAppAsset('data/blog_full.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: ExtractedBlogPost[]) => {
        if (Array.isArray(data) && data.length > 0) setPosts(data);
      })
      .catch(() => {});
  }, []);

  const allPosts = useMemo<ExtractedBlogPost[]>(() => {
    const map = new Map<string, ExtractedBlogPost>();
    for (const h of HELP_ARTICLES) {
      const slug = h.slug.startsWith('blog/') ? h.slug : `blog/${h.slug}`;
      map.set(slug, {
        slug,
        legacyUrl: `${slug}.html`,
        title: h.title,
        h1: h.title,
        description: h.desc,
        category: 'WordPress Engineering',
        readTime: '5 min read',
        headings: [],
        paragraphs: h.desc ? [h.desc] : [],
        bullets: [],
      });
    }
    for (const p of posts) {
      const slug = p.slug.startsWith('blog/') ? p.slug : `blog/${p.slug}`;
      map.set(slug, { ...p, slug });
    }
    return Array.from(map.values());
  }, [posts]);

  const categories = useMemo(
    () => Array.from(new Set(allPosts.map((p) => p.category))),
    [allPosts],
  );

  const selectedPost = useMemo(() => {
    if (!subSlug) return null;
    const norm = subSlug.startsWith('blog/') ? subSlug : `blog/${subSlug}`;
    return (
      allPosts.find((p) => p.slug === norm || p.slug.endsWith(`/${subSlug}`)) || null
    );
  }, [allPosts, subSlug]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPosts.filter((a) => {
      if (selectedCategory !== 'All' && a.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        a.title.toLowerCase().includes(q) ||
        a.description.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q)
      );
    });
  }, [allPosts, query, selectedCategory]);

  // Article Detail View matching /blog/<slug>.html
  if (selectedPost) {
    return (
      <article className="bg-white">
        <section className="relative overflow-hidden bg-black py-12 text-white">
          <HeroCanvas />
          <div className="hero-kicker relative z-10 mx-auto max-w-[900px] px-6">
            <button
              type="button"
              onClick={() => onNavigate('help-articles')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5eead4] hover:underline cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All {allPosts.length} Blog &amp; Knowledge Articles</span>
            </button>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-300">
              <span className="font-semibold text-[#5eead4]">{selectedPost.category}</span>
              <span aria-hidden="true">·</span>
              <span>{selectedPost.readTime}</span>
            </div>

            <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {selectedPost.h1 || selectedPost.title}
            </h1>
            {selectedPost.description && (
              <p className="mt-3 text-base leading-relaxed text-slate-300">
                {selectedPost.description}
              </p>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-[900px] space-y-6 px-6 py-12">
          {selectedPost.headings.length > 0 && (
            <div className="rounded-2xl border border-[#e5e5eb] bg-[#f5f5f7] p-5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#6e6e73]">
                In This Runbook
              </p>
              <ul className="mt-2.5 space-y-1 text-sm text-[#1d1d1f]">
                {selectedPost.headings.map((h) => (
                  <li key={h}>· {h}</li>
                ))}
              </ul>
            </div>
          )}

          {selectedPost.paragraphs.map((p, i) => (
            <p key={i} className="text-[16px] leading-[1.7] text-[#1d1d1f]">
              {p}
            </p>
          ))}

          {selectedPost.bullets.length > 0 && (
            <div className="rounded-2xl border border-[#e5e5eb] bg-white p-6">
              <h2 className="text-base font-semibold text-[#1d1d1f]">Key Implementation Steps</h2>
              <ul className="mt-3 space-y-2 text-sm text-[#424245]">
                {selectedPost.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0B7A70]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50 p-6">
            <div>
              <h3 className="text-base font-semibold text-[#1d1d1f]">
                Need an engineer to implement this on your live site?
              </h3>
              <p className="mt-1 text-xs text-[#424245]">
                Start a 30-minute session ($29) via PayPal or Coinbase Commerce, or ask live chat for immediate triage.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                className="rounded-xl bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Order $29 Quick Fix →
              </button>
              <button
                type="button"
                onClick={() => onOpenLiveChat(`Article Help: ${selectedPost.title}`)}
                className="rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
              >
                Ask Live Engineer
              </button>
            </div>
          </div>
        </section>

        <RocketLaunchBanner
          variant="showcase"
          title="Resolve WordPress, n8n & WooCommerce issues cleanly"
          subtitle="Skip trial-and-error in production—our engineers ship verified staging fixes with full rollback protection."
          onNavigate={onNavigate}
          onPrimaryAction={() => onNavigate('checkout', 'quick-fix-30m')}
        />
      </article>
    );
  }

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-black py-12 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#5eead4]">
                Blog &amp; Knowledge Base · {allPosts.length} Engineering Runbooks
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                WordPress, WooCommerce, Managed n8n &amp; AI Guides
              </h1>
              <p className="mt-3 max-w-2xl text-base text-slate-300">
                Production playbooks written by engineers who fix live outages every day. Start a
                30-minute emergency fix for $29 or inspect your site health in 30 seconds.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('site-check')}
                  className="rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 cursor-pointer"
                >
                  Run 30s Site Check
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                  className="rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  Fix It For Me ($29)
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLiveChat('$29 / 30-Min WordPress Fix')}
                  className="rounded-xl border border-[#0D9488]/60 px-4 py-2.5 text-xs font-semibold text-[#5eead4] hover:bg-[#0D9488]/10 cursor-pointer"
                >
                  Chat Live Engineer
                </button>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="art-frame relative h-[220px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/hero-code.jpg')}
                  alt="RelyStack WordPress and Automation engineering runbooks"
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
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="font-mono text-xs font-semibold text-[#5eead4]">
                    {allPosts.length} Field-Tested Guides
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Step-by-step staging, recovery &amp; CRM playbooks
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3">
            <div className="relative max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                aria-label="Search blog articles"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search all 128+ articles (e.g. HTTP 500, n8n, WooCommerce, Braze, MCP)..."
                className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedCategory === 'All'
                    ? 'bg-[#0B7A70] text-white'
                    : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                }`}
              >
                All ({allPosts.length})
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCategory(c)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    selectedCategory === c
                      ? 'bg-[#0B7A70] text-white'
                      : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Topic Index Quick-Jump Cards */}
      <section className="border-b border-[#e5e5eb] bg-[#f8fafc] py-8">
        <div className="mx-auto max-w-[1200px] px-6">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#0B7A70]">
            Topic Index · Quick Filter
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
            {TOPIC_INDEX.map((topic) => {
              const IconComp = topic.icon;
              const active = query.toLowerCase() === topic.keyword.toLowerCase();
              return (
                <button
                  key={topic.label}
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setQuery(active ? '' : topic.keyword);
                  }}
                  className={`tile flex flex-col justify-between rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-[#0B7A70] bg-teal-50'
                      : 'border-[#d2d2d7] bg-white hover:border-[#0D9488]'
                  }`}
                >
                  <IconComp className="h-4 w-4 text-[#0B7A70]" />
                  <p className="mt-2 text-xs font-bold text-[#1d1d1f]">{topic.label}</p>
                  <p className="mt-1 text-[11px] leading-snug text-[#424245]">{topic.desc}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((art) => (
              <article
                key={art.slug}
                className="tile tile-lift flex flex-col justify-between rounded-2xl border border-[#e5e5eb] bg-white p-6 transition-colors hover:border-[#0D9488]/60"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#6e6e73]">
                    <span className="font-semibold text-[#0B7A70]">{art.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{art.readTime}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('help-articles', art.slug)}
                    className="mt-2 block text-left text-base font-bold text-[#1d1d1f] hover:text-[#0B7A70] cursor-pointer"
                  >
                    {art.title}
                  </button>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#424245]">
                    {art.description ||
                      'Production checklist with staging verification, rollback protection, and server hardening steps.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#f2f2f5] pt-4 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('help-articles', art.slug)}
                    className="inline-flex items-center gap-1 font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>Read full guide</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLiveChat(`Help with: ${art.title}`)}
                    className="text-[#424245] hover:text-[#1d1d1f] cursor-pointer"
                  >
                    Ask engineer
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        variant="showcase"
        title="Ready to hand off your WordPress or n8n backlog?"
        subtitle="Book a 30-minute Quick Fix ($29) or choose a Care Plan ($195+/mo) with instant PayPal and Crypto Checkout."
        onNavigate={onNavigate}
        onPrimaryAction={() => onNavigate('checkout', 'quick-fix-30m')}
      />
    </div>
  );
}
