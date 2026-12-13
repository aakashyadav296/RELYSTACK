import { useEffect, useMemo, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  Search,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';
import { AI_DIRECTORY_TOOLS } from '../data/relystackData';
import { AiDirectoryTool, AppPage } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';

interface AiDirectoryViewProps {
  subSlug?: string;
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate?: (page: AppPage, subSlug?: string) => void;
}

const STARTER_STACKS = [
  {
    id: 'website-ops-agent',
    icon: Terminal,
    badge: 'WordPress + MCP Ops',
    title: 'WP-CLI + MCP Staging Guard Stack',
    desc: 'Connect Claude/OpenAI or local Ollama to staging WordPress sites using Model Context Protocol with full rollback snapshots.',
    stack: 'WP-CLI · MCP Server · Git Staging · Object Cache',
    price: '$299/mo or $49/hr setup',
  },
  {
    id: 'local-rag-librechat',
    icon: Cpu,
    badge: 'Private Local LLM',
    title: 'LibreChat + Ollama + Chroma RAG',
    desc: 'Self-hosted team AI workspace with role-based permissions, private document embeddings, and zero per-seat SaaS costs.',
    stack: 'Docker · LibreChat · Ollama · ChromaDB',
    price: '$49/hr or $349/mo turnkey',
  },
  {
    id: 'n8n-managed-growth',
    icon: Layers,
    badge: 'Workflow Routing',
    title: 'n8n AI Agent & Webhook Router',
    desc: 'Orchestrate lead scoring, HubSpot/SFMC sync, and multi-model fallback routing inside private Redis-backed containers.',
    stack: 'n8n Workers · Redis · PostgreSQL · Evolution API',
    price: '$249/mo managed',
  },
];

function getToolCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('wordpress') || lower.includes('wp') || lower.includes('woo')) return Wrench;
  if (lower.includes('mcp') || lower.includes('agent')) return Bot;
  if (lower.includes('llm') || lower.includes('rag') || lower.includes('local')) return Cpu;
  if (lower.includes('code') || lower.includes('cli')) return Terminal;
  return Sparkles;
}

export function AiDirectoryView({ subSlug, onOpenLiveChat, onNavigate }: AiDirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tools, setTools] = useState<AiDirectoryTool[]>(AI_DIRECTORY_TOOLS);

  useEffect(() => {
    fetch(resolveAppAsset('data/ai_tools_full.json'))
      .then((r) => (r.ok ? r.json() : []))
      .then((data: AiDirectoryTool[]) => {
        if (Array.isArray(data) && data.length > 0) setTools(data);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (subSlug) {
      const match = tools.find((t) => t.slug === subSlug || t.id === subSlug);
      if (match) setQuery(match.name);
    }
  }, [subSlug, tools]);

  const categories = useMemo(
    () => Array.from(new Set(tools.map((t) => t.task_category))),
    [tools],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tools.filter((tool) => {
      if (selectedCat !== 'All' && tool.task_category !== selectedCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        (tool.tags || []).some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [tools, query, selectedCat]);

  const handleCopyPrompt = (id: string, prompt: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(prompt);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-black py-12 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold text-[#5eead4]">
                Free AI Tools Directory · {tools.length} Open-Source &amp; Free Utilities
              </p>
              <h1 className="mt-2 text-balance text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Free AI, WordPress, MCP &amp; automation tools for your stack.
              </h1>
              <p className="mt-3 max-w-2xl text-base text-white/75">
                Curated by RelyStack engineers. Need help deploying or securing any tool on your own
                server? Book a setup session starting at $49/hour.
              </p>

              <div className="mt-6 flex flex-col gap-4">
                <div className="relative max-w-xl">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    aria-label="Search AI directory tools"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search all 180+ tools (e.g. WP-CLI, Chroma, LibreChat, n8n, LangGraph)..."
                    className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-white/50 focus:border-[#0D9488] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelectedCat('All')}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                      selectedCat === 'All'
                        ? 'bg-[#0B7A70] text-white'
                        : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                    }`}
                  >
                    All ({tools.length})
                  </button>
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCat(cat)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer ${
                        selectedCat === cat
                          ? 'bg-[#0B7A70] text-white'
                          : 'border border-white/20 bg-white/5 text-white/80 hover:bg-white/10'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4">
              <div className="art-frame relative h-[240px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/hero-tiles.jpg')}
                  alt="Self-hosted AI, MCP, and WordPress toolset overview"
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
                    {tools.length} Verified Open Utilities
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Zero license bloat. Run on your own Docker host or browser.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommended Self-Hosted AI Starter Stacks */}
      <section className="border-b border-[#e5e5eb] bg-[#f8fafc] py-10">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0B7A70]">
                Turnkey Reference Architectures
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-950">
                Recommended Self-Hosted AI Starter Stacks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenLiveChat('Custom Self-Hosted AI Stack Architecture')}
              className="text-xs font-semibold text-[#0B7A70] hover:underline cursor-pointer"
            >
              Ask an architect for custom stack sizing →
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STARTER_STACKS.map((stk) => {
              const StkIcon = stk.icon;
              return (
                <article
                  key={stk.id}
                  className="tile tile-lift flex flex-col justify-between rounded-2xl border border-[#d2d2d7] bg-white p-6"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0B7A70]">
                        <StkIcon className="h-4 w-4" />
                        <span>{stk.badge}</span>
                      </span>
                      <span className="font-mono font-semibold text-slate-700">{stk.price}</span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-slate-950">{stk.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{stk.desc}</p>
                    <p className="mt-3 font-mono text-[11px] text-slate-500">{stk.stack}</p>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <button
                      type="button"
                      onClick={() =>
                        onNavigate
                          ? onNavigate('checkout', stk.id === 'local-rag-librechat' ? 'dev-hourly' : stk.id)
                          : onOpenLiveChat(`Deploy ${stk.title}`)
                      }
                      className="rounded-lg bg-[#0B7A70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Deploy Stack →
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLiveChat(`Question about ${stk.title}`)}
                      className="text-xs font-semibold text-slate-700 hover:text-[#0B7A70] cursor-pointer"
                    >
                      Live chat
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 60).map((tool) => {
              const CatIcon = getToolCategoryIcon(tool.task_category);
              return (
                <article
                  key={tool.id}
                  className="tile tile-lift flex flex-col justify-between rounded-2xl border border-[#d2d2d7] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <CatIcon className="h-3.5 w-3.5 text-[#0D9488]" />
                        <span>{tool.task_category}</span>
                      </span>
                      <span className="font-mono text-teal-700">{tool.pricing_type}</span>
                    </div>
                    <h2 className="mt-2 text-base font-bold text-slate-950">{tool.name}</h2>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{tool.tagline}</p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(tool.id, tool.prompt)}
                        className="inline-flex items-center gap-1 rounded border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        {copiedId === tool.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            <span>Copy Prompt</span>
                          </>
                        )}
                      </button>
                      {/^https?:\/\//i.test(tool.url) && (
                        <a
                          href={tool.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-teal-700 hover:underline"
                        >
                          <span>Docs</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenLiveChat(`Setup help for ${tool.name}`)}
                      className="text-xs font-semibold text-slate-900 hover:text-teal-700 cursor-pointer"
                    >
                      Hire setup →
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          {filtered.length > 60 && (
            <p className="mt-6 text-center text-xs text-slate-500">
              Showing top 60 of {filtered.length} matching tools—use Search or ⌘K Service Finder to isolate any tool.
            </p>
          )}
        </div>
      </section>

      <RocketLaunchBanner
        variant="showcase"
        title="Launch any open-source AI or MCP tool cleanly in production"
        subtitle="RelyStack engineers deploy, harden, and integrate Dockerized AI stacks for $49/hr or turnkey monthly retainers."
        onNavigate={onNavigate}
        onPrimaryAction={() => onOpenLiveChat('AI Directory Deployment Request')}
      />
    </div>
  );
}
