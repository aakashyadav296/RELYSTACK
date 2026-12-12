import { useMemo, useState } from 'react';
import { Check, Copy, ExternalLink, Search } from 'lucide-react';
import { AI_DIRECTORY_TOOLS } from '../data/relystackData';

interface AiDirectoryViewProps {
  onOpenLiveChat: (serviceName?: string) => void;
}

export function AiDirectoryView({ onOpenLiveChat }: AiDirectoryViewProps) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(
    () => Array.from(new Set(AI_DIRECTORY_TOOLS.map((t) => t.task_category))),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AI_DIRECTORY_TOOLS.filter((tool) => {
      if (selectedCat !== 'All' && tool.task_category !== selectedCat) return false;
      if (!q) return true;
      return (
        tool.name.toLowerCase().includes(q) ||
        tool.tagline.toLowerCase().includes(q) ||
        tool.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCat]);

  const handleCopyPrompt = (id: string, prompt: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(prompt);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="bg-white">
      <section className="border-b border-slate-200 bg-slate-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-medium text-teal-700">
            Free AI Tools Directory · {AI_DIRECTORY_TOOLS.length} Open-Source &amp; Free Utilities
          </p>
          <h1 className="mt-2 text-balance font-display text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Free AI, WordPress, MCP &amp; automation tools for your stack.
          </h1>
          <p className="mt-3 max-w-2xl text-base text-slate-600">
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
                placeholder="Search tools (e.g. WP-CLI, Chroma, LibreChat, n8n, LangGraph)..."
                className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedCat('All')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                  selectedCat === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                All ({AI_DIRECTORY_TOOLS.length})
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCat(cat)}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    selectedCat === cat
                      ? 'bg-slate-900 text-white'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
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
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 48).map((tool) => (
              <article
                key={tool.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{tool.task_category}</span>
                    <span className="font-mono text-teal-700">{tool.pricing_type}</span>
                  </div>
                  <h2 className="mt-2 font-display text-base font-bold text-slate-950">
                    {tool.name}
                  </h2>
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
            ))}
          </div>
          {filtered.length > 48 && (
            <p className="mt-6 text-center text-xs text-slate-500">
              Showing top 48 of {filtered.length} matching tools—refine your search to narrow results.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
