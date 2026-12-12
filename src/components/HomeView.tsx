import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import {
  AD_CAMPAIGNS,
  BUSINESS_AGENT_OFFERS,
  CRM_LOGOS,
  FLOW_IMAGE,
  HERO_IMAGE,
  LINKEDIN_URL,
  TECH_MARQUEE,
  TEAMS_CHAT_URL,
} from '../data/relystackData';
import { AppPage } from '../types';
import { HeroCanvas } from './HeroCanvas';

interface HomeViewProps {
  onNavigate: (page: AppPage, subSlug?: string) => void;
  onOpenLiveChat: (serviceName?: string) => void;
}

const AI_SPOTLIGHT_CARDS = [
  {
    id: 'wp',
    icon: './img/logos/original/wordpress.png',
    title: 'WordPress & CMS Tools',
    count: '20+ utilities',
    desc: 'WP-CLI workflows, wp-config salt & security generators, .htaccess builders, robots.txt & XML sitemap validators, and WooCommerce JSON-LD schema tools.',
    examples: 'WP-CLI · Salt Generator · .htaccess Builder · Plugin Bisector',
    tags: 'wordpress cms wp-cli htaccess schema woocommerce audit',
  },
  {
    id: 'mcp',
    icon: './img/logos/original/n8n.png',
    title: 'AI Agents & MCP Servers',
    count: '18+ servers',
    desc: 'Open-source Model Context Protocol servers connecting filesystem, database, browser automation, and CRM tooling with human review gates.',
    examples: 'Filesystem MCP · Browser MCP · n8n Agent Bridges · CRM Connectors',
    tags: 'mcp agents n8n automation crm connectors browser operations sales',
  },
  {
    id: 'llm',
    icon: './img/logos/original/librechat.png',
    title: 'Local LLMs & Chrome Built-in AI',
    count: '15+ runners',
    desc: 'On-device model runners, quantised open-weight inference, private Chroma/pgvector RAG stores, and browser-native LanguageModel task matching.',
    examples: 'window.LanguageModel · Chroma RAG · Ollama · LibreChat',
    tags: 'llm local chrome librechat ollama rag chroma inference ai',
  },
  {
    id: 'mkt',
    icon: './img/logos/original/hubspot.svg',
    title: 'Marketing, Sales & Site Audit Agents',
    count: '4 business suites',
    desc: 'Autonomous agents that draft SEO/CRM campaigns, qualify leads via WhatsApp/Email, audit Core Web Vitals & links 24/7, and maintain WordPress ops.',
    examples: 'Marketing Agent · Sales Agent · Audit Agent · Operations Agent',
    tags: 'marketing sales website audit operations crm hubspot sfmc whatsapp',
  },
];

export function HomeView({ onNavigate, onOpenLiveChat }: HomeViewProps) {
  const { profile, updateProfile } = useProfile();
  const [activePillar, setActivePillar] = useState<'p-wp' | 'p-auto' | 'p-ai'>('p-wp');
  const [aiQuery, setAiQuery] = useState('');

  const filteredAiCards = useMemo(() => {
    const q = aiQuery.trim().toLowerCase();
    if (!q) return AI_SPOTLIGHT_CARDS;
    return AI_SPOTLIGHT_CARDS.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.desc.toLowerCase().includes(q) ||
        c.tags.includes(q),
    );
  }, [aiQuery]);

  const activeFields = profile.sources.length
    ? profile.sources
        .map((s) =>
          s === 'cookie'
            ? 'Cookie'
            : s === 'session'
              ? 'Session'
              : s === 'autofill'
                ? 'Chrome Autofill'
                : s === 'encrypted_session'
                  ? 'Encrypted Session'
                  : s === 'url_param'
                    ? 'Campaign Link'
                    : 'Saved Profile',
        )
        .join(' · ')
    : 'Ready for first-party cookies, session & browser autofill';

  return (
    <div>
      {/* Exact Pure-Black RelyStack Hero + WebGL-style Lightweight Ambient Mesh */}
      <header className="relative flex min-h-[580px] items-center overflow-hidden bg-black py-[76px] text-white">
        <HeroCanvas />
        <div className="relative z-10 mx-auto w-full max-w-[1060px] px-6">
          <div className="max-w-[650px]">
            <h1 className="text-balance text-[clamp(2.6rem,1.6rem+4.2vw,4.45rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-white">
              Technology that keeps your business moving.
            </h1>
            <p className="mt-5 max-w-[60ch] text-[19px] leading-[1.42] tracking-[-0.01em] text-white/75 sm:text-[21px]">
              {profile.firstName ? `Welcome back, ${profile.firstName}. ` : ''}
              RelyStack is a WordPress, Managed n8n, and IT services practice for teams that need a
              real engineer, not another ticket queue. We fix sites, run managed workflows, and
              build marketing, sales &amp; operations AI agents on infrastructure you control.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={TEAMS_CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#0B7A70] px-[22px] py-2.5 text-[15px] font-medium text-white transition-all hover:-translate-y-0.5 hover:bg-[#08655C]"
              >
                Schedule a Meeting - Teams
              </a>
              <button
                type="button"
                onClick={() => onOpenLiveChat('WordPress Emergency Support')}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#0D9488]/70 bg-transparent px-[22px] py-2.5 text-[15px] font-medium text-white transition-all hover:bg-[#0D9488]/10 cursor-pointer"
              >
                Start Live Chat
              </button>
              <button
                type="button"
                onClick={() => onNavigate('services')}
                className="inline-flex min-h-[46px] items-center justify-center rounded-full border border-[#0D9488]/70 bg-transparent px-[22px] py-2.5 text-[15px] font-medium text-white transition-all hover:bg-[#0D9488]/10 cursor-pointer"
              >
                Explore all services ›
              </button>
            </div>

            <p className="mt-7 text-[14px] leading-[1.5] text-white/60">
              24/7 support · From $29/30-min · $49/hour · 30-day money-back guarantee · Self-hosted WordPress &amp; Managed n8n
            </p>
          </div>
        </div>
      </header>

      {/* Smooth Infinite-Feel Marquee Strip */}
      <div
        role="region"
        aria-label="Technologies and platforms the team works with"
        className="overflow-hidden border-y border-neutral-800 bg-[#0b0b0d] py-3 text-[13px] font-medium text-white/75"
      >
        <div className="rs-marquee-track px-6">
          {[...TECH_MARQUEE, ...TECH_MARQUEE].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6">
              <span>{item}</span>
              <span aria-hidden="true" className="text-teal-500/70">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Real CRM / Platform Logo Strip (Grayscale -> Color Hover matching index.html) */}
      <section aria-label="CRM and Marketing Platforms" className="bg-white py-8">
        <div className="mx-auto max-w-[1160px] px-6">
          <p className="mb-5 text-center text-[12px] font-semibold tracking-[0.02em] text-[#0D9488]">
            Trusted Platforms &amp; CRMs We Integrate
          </p>
          <div className="grid grid-cols-3 items-center justify-items-center gap-6 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12">
            {CRM_LOGOS.map((logo) => (
              <img
                key={logo.name}
                src={logo.src}
                alt={logo.name}
                title={logo.name}
                width={100}
                height={40}
                loading="lazy"
                decoding="async"
                className="h-9 w-24 object-contain opacity-60 grayscale transition-all duration-200 hover:opacity-100 hover:grayscale-0"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4-Column Proof Strip matching hv2-proof */}
      <section
        aria-label="Numbers we stand behind"
        className="border-y border-slate-900/12 bg-white"
      >
        <div className="mx-auto max-w-[1060px] px-6">
          <dl className="grid grid-cols-2 md:grid-cols-4">
            <div className="border-b border-slate-900/12 py-6 pr-4 md:border-b-0 md:pr-6">
              <dt className="text-[12px] font-medium text-[#64748b]">WordPress issues resolved</dt>
              <dd className="mt-1 font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold tabular-nums tracking-[-0.02em] text-[#0f172a]">
                112,000+
              </dd>
            </div>
            <div className="border-b border-l border-slate-900/12 py-6 pl-5 pr-4 md:border-b-0 md:px-6">
              <dt className="text-[12px] font-medium text-[#64748b]">Median first response</dt>
              <dd className="mt-1 font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold tabular-nums tracking-[-0.02em] text-[#0f172a]">
                &le; 12 min
              </dd>
            </div>
            <div className="py-6 pr-4 md:border-l md:border-slate-900/12 md:px-6">
              <dt className="text-[12px] font-medium text-[#64748b]">Engineers on 24/7 standby</dt>
              <dd className="mt-1 font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold tabular-nums tracking-[-0.02em] text-[#0f172a]">
                56
              </dd>
            </div>
            <div className="border-l border-slate-900/12 py-6 pl-5 md:pl-6">
              <dt className="text-[12px] font-medium text-[#64748b]">
                Institutional &amp; college sites
              </dt>
              <dd className="mt-1 font-mono text-[clamp(1.5rem,2.4vw,2rem)] font-bold tabular-nums tracking-[-0.02em] text-[#0f172a]">
                200+
              </dd>
            </div>
          </dl>
        </div>
      </section>

      {/* The Practice — Practice Hub Image Left + Engineer Bio Right (hv2-arch) */}
      <section id="architect" className="bg-white py-16">
        <div className="mx-auto max-w-[1060px] px-6">
          <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-2 lg:gap-12">
            <figure className="relative min-h-[300px] overflow-hidden rounded-[14px] border border-slate-900/12 bg-[#0f172a]">
              <img
                src={HERO_IMAGE}
                alt="Aakash Yadav and the RelyStack distributed engineering team collaborating around system topology"
                width={1440}
                height={810}
                loading="lazy"
                decoding="async"
                className="block h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent"
              />
              <figcaption className="absolute inset-x-0 bottom-0 z-10 p-5">
                <p className="font-mono text-[12px] text-[#5eead4]">
                  The Practice · 200+ Institutions · 6 Countries
                </p>
                <p className="mt-1 text-[14px] text-slate-200">
                  Direct engineering ownership across WordPress, Managed n8n, and Business AI.
                </p>
              </figcaption>
            </figure>

            <div className="flex flex-col justify-center">
              <p className="text-[12px] font-semibold tracking-[0.02em] text-[#0D9488]">
                The practice
              </p>
              <h2 className="mt-2 text-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#0f172a]">
                Led by an engineer, not an account manager.
              </h2>
              <p className="mt-2.5 text-[14px] font-medium text-[#0D9488]">
                Aakash Yadav · Lead Marketing Automation Architect &amp; Agentic AI Specialist
              </p>
              <p className="mt-3.5 text-[15px] leading-[1.65] text-[#334155]">
                Enterprise-grade marketing automation across SFMC, Salesforce Data Cloud, Pardot,
                and Braze—plus Managed n8n workflows and autonomous Marketing, Sales &amp; Website
                Audit agents on infrastructure you own.
              </p>
              <dl className="mt-5 grid grid-cols-3 gap-4 border-t border-slate-900/12 pt-4">
                <div>
                  <dt className="text-[12px] text-[#64748b]">Institutions</dt>
                  <dd className="mt-0.5 font-mono text-[20px] font-bold text-[#0f172a]">200+</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#64748b]">Countries</dt>
                  <dd className="mt-0.5 font-mono text-[20px] font-bold text-[#0f172a]">6</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-[#64748b]">Coverage</dt>
                  <dd className="mt-0.5 font-mono text-[20px] font-bold text-[#0f172a]">24/7</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('about')}
                  className="inline-flex items-center rounded-[10px] bg-[#0D9488] px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#08655C] cursor-pointer"
                >
                  About the Architect
                </button>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-[10px] border border-slate-900/20 bg-white px-5 py-2.5 text-[14px] font-semibold text-[#0f172a] transition-colors hover:bg-slate-100"
                >
                  LinkedIn Profile
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01. What We Build & Repair (hv2-pillars-grid + right rail) */}
      <section id="services-home" className="bg-[#f5f5f7] py-16">
        <div className="mx-auto max-w-[1060px] px-6">
          <p className="text-[12px] font-semibold tracking-[0.02em] text-[#0D9488]">
            01. What We Build &amp; Repair
          </p>
          <h2 className="mt-2 text-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#0f172a]">
            Three core practices under one accountable team.
          </h2>
          <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-[#64748b]">
            Tell us what stopped working or where manual marketing, sales, and site operations slow
            your team down. We isolate the root cause and ship verified fixes on infrastructure you
            own.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7-col Tabbed Pillar Card */}
            <div className="flex flex-col justify-between rounded-[14px] border border-slate-900/12 bg-[#f8fafc] p-7 lg:col-span-7">
              <div>
                <div
                  role="tablist"
                  aria-label="RelyStack service pillars"
                  className="inline-flex flex-wrap gap-1 rounded-[10px] bg-slate-900/8 p-1"
                >
                  {[
                    { id: 'p-wp', label: 'WordPress support' },
                    { id: 'p-auto', label: 'Managed n8n' },
                    { id: 'p-ai', label: 'Business AI Agents' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={activePillar === tab.id}
                      onClick={() => setActivePillar(tab.id as 'p-wp' | 'p-auto' | 'p-ai')}
                      className={`rounded-[8px] px-3.5 py-2 text-[13px] font-medium transition-all cursor-pointer ${
                        activePillar === tab.id
                          ? 'bg-white text-[#0f172a] shadow-xs font-semibold'
                          : 'text-[#334155] hover:text-[#0f172a]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {activePillar === 'p-wp' && (
                  <div role="tabpanel" className="mt-5">
                    <p className="text-[12px] font-semibold text-[#0D9488]">
                      Emergency &amp; ongoing WordPress engineering
                    </p>
                    <h3 className="mt-1 text-[22px] font-bold tracking-[-0.01em] text-[#0f172a]">
                      WordPress support that never sleeps.
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-[1.6] text-[#334155]">
                      Real developers on standby for the problems that cost you visitors: fatal
                      errors after an update, a blank homepage, WooCommerce checkout failures,
                      broken forms, or slow mobile load times.
                    </p>
                    <ul className="my-4 space-y-2.5 border-y border-slate-900/12 py-3.5 text-[14px] text-[#0f172a]">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Emergency troubleshooting ($29/30-min) with written root-cause note.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Security cleanup, SSL setup, vulnerability patching, and WAF hardening.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>WooCommerce HPOS, Redis caching &amp; Core Web Vitals optimization.</span>
                      </li>
                    </ul>
                  </div>
                )}

                {activePillar === 'p-auto' && (
                  <div role="tabpanel" className="mt-5">
                    <p className="text-[12px] font-semibold text-[#0D9488]">
                      Managed n8n hosting &amp; workflows · Zero per-task tax
                    </p>
                    <h3 className="mt-1 text-[22px] font-bold tracking-[-0.01em] text-[#0f172a]">
                      Managed n8n Automation Services ($99–$499/mo).
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-[1.6] text-[#334155]">
                      We deploy, host, monitor, and maintain private Dockerized n8n instances plus
                      custom lead capture, CRM sync, and WhatsApp pipelines—replacing expensive
                      Zapier subscriptions.
                    </p>
                    <ul className="my-4 space-y-2.5 border-y border-slate-900/12 py-3.5 text-[14px] text-[#0f172a]">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>24/7 Docker/Redis queue monitoring, daily encrypted backups &amp; SSL updates.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Cookie/UTM lead normalization synced to HubSpot, SFMC, Pardot &amp; Zoho.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>WhatsApp Evolution API messaging with dead-letter retry queues.</span>
                      </li>
                    </ul>
                  </div>
                )}

                {activePillar === 'p-ai' && (
                  <div role="tabpanel" className="mt-5">
                    <p className="text-[12px] font-semibold text-[#0D9488]">
                      Marketing, Sales, Website Audit &amp; Website Operations Agents
                    </p>
                    <h3 className="mt-1 text-[22px] font-bold tracking-[-0.01em] text-[#0f172a]">
                      Business AI Agents built on hardware you control.
                    </h3>
                    <p className="mt-2.5 text-[15px] leading-[1.6] text-[#334155]">
                      Deploy specialized agents that execute real business work: drafting SEO/CRM
                      campaigns, qualifying inbound leads, auditing live site speed/links/security,
                      and managing staging WordPress operations.
                    </p>
                    <ul className="my-4 space-y-2.5 border-y border-slate-900/12 py-3.5 text-[14px] text-[#0f172a]">
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Marketing &amp; Sales Agents: campaign generation, lead scoring &amp; outreach drafts.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Website Audit Agent: continuous Core Web Vitals, 404, SEO &amp; header checks.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0D9488]" />
                        <span>Website Ops Agent: staging plugin tests, Chroma RAG ticket triage &amp; MCP review gates.</span>
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="font-mono text-[12px] text-[#64748b]">
                  {activePillar === 'p-wp'
                    ? 'WP-CLI · WooCommerce · Docker · Nginx'
                    : activePillar === 'p-auto'
                      ? 'Managed n8n · Redis · PostgreSQL · Evolution API'
                      : 'LibreChat · Chroma RAG · WordPress MCP · n8n Tools'}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    onNavigate(
                      activePillar === 'p-wp'
                        ? 'ads'
                        : activePillar === 'p-auto'
                          ? 'n8n'
                          : 'agentic-ai',
                      activePillar === 'p-wp' ? 'emergency-wordpress-support' : undefined,
                    )
                  }
                  className="inline-flex items-center rounded-[10px] bg-[#0D9488] px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#08655C] cursor-pointer"
                >
                  {activePillar === 'p-wp'
                    ? 'Emergency WordPress support'
                    : activePillar === 'p-auto'
                      ? 'Managed n8n plans'
                      : 'Explore Business AI Agents'}
                </button>
              </div>
            </div>

            {/* Right 5-col Rail: hero-flow.jpg + Production Resolution Windows */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="relative flex min-h-[230px] flex-1 flex-col justify-end overflow-hidden rounded-[14px] border border-slate-900/12 bg-[#0f172a]">
                <img
                  src={FLOW_IMAGE}
                  alt="Infrastructure illustration: cloud hosting, SSL lock, staging and servers"
                  width={1200}
                  height={675}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/45 to-transparent"
                />
                <div className="relative z-10 p-5">
                  <p className="font-mono text-[12px] text-[#5eead4]">
                    Self-Hosted · Zero Paid SaaS Lock-In
                  </p>
                  <h3 className="mt-1.5 text-[18px] font-bold tracking-[-0.01em] text-white">
                    Docker, Managed n8n, Redis &amp; Local RAG
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-[1.55] text-slate-300">
                    Runs inside your VPS or private cloud with auditable logs and human review
                    gates.
                  </p>
                </div>
              </div>

              <div className="rounded-[14px] border border-slate-900/12 bg-white p-6">
                <h3 className="text-[13px] font-semibold text-[#0f172a]">
                  Recent production resolution windows
                </h3>
                {[
                  { label: 'White screen', time: '90 min', w: '30%' },
                  { label: 'Checkout repair', time: 'under 2 h', w: '58%' },
                  { label: 'Malware cleanup', time: 'under 6 h', w: '86%' },
                  { label: 'Migration cutover', time: 'under 2 h', w: '58%' },
                ].map((row) => (
                  <div key={row.label} className="mt-3.5">
                    <div className="mb-1.5 flex justify-between text-[12px]">
                      <b className="font-medium text-[#334155]">{row.label}</b>
                      <span className="font-mono font-semibold text-[#0F5132]">{row.time}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-100">
                      <i
                        className="block h-full rounded-full bg-[#0D9488]"
                        style={{ width: row.w }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Business Agents & Managed n8n Commercial Showcase (Preserving hv2-cases flat clean style) */}
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {BUSINESS_AGENT_OFFERS.map((offer) => (
              <div
                key={offer.id}
                className="flex flex-col justify-between rounded-[14px] border border-slate-900/12 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-semibold text-[#0D9488]">{offer.category} Agent</span>
                    <span className="font-mono font-semibold text-[#0f172a]">
                      {offer.priceLabel}
                    </span>
                  </div>
                  <h3 className="mt-2 text-[16px] font-bold leading-[1.3] text-[#0f172a]">
                    {offer.name}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-[1.55] text-[#334155]">
                    {offer.summary}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-900/12 pt-3.5">
                  <span className="font-mono text-[11.5px] font-semibold text-[#0F5132]">
                    {offer.integrations.slice(0, 3).join(' · ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('agentic-ai')}
                    className="text-[12px] font-semibold text-[#0D9488] hover:underline whitespace-nowrap cursor-pointer"
                  >
                    Deploy ›
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Dedicated Ads Campaigns Quick Bar */}
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
            {AD_CAMPAIGNS.map((ad) => (
              <button
                key={ad.slug}
                type="button"
                onClick={() => onNavigate('ads', ad.slug)}
                className="rounded-[12px] border border-slate-900/12 bg-white/80 p-4 text-left transition-colors hover:border-[#0D9488] cursor-pointer"
              >
                <p className="font-mono text-[11.5px] font-semibold text-[#0D9488]">
                  {ad.startingPrice}
                </p>
                <p className="mt-1 text-[13.5px] font-semibold text-[#0f172a]">{ad.eyebrow}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 02. Free AI Tools Directory (Exact Dark #090e14 Section matching hv2-aispot) */}
      <section id="ai-spot" className="border-b border-slate-900/60 bg-[#090e14] py-16 text-white">
        <div className="mx-auto max-w-[1060px] px-6">
          <div className="mb-8 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                02. Free AI Tools Directory · Zero Server Cost
              </p>
              <h2 className="mt-2 text-balance text-[clamp(1.75rem,3.2vw,2.5rem)] font-bold leading-[1.12] tracking-[-0.02em] text-white">
                90+ open-source &amp; free AI tools for WordPress, MCP, and local LLMs.
              </h2>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-[1.6] text-slate-300">
                Every utility has a genuinely usable free path—self-hosted builds, open licences, or
                browser-native Chrome Built-in AI matching without API keys or paid seats.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end lg:col-span-5">
              <div className="relative flex-1 sm:max-w-[260px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  aria-label="Filter AI directory categories"
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  placeholder="Filter e.g. MCP, WordPress, Audit"
                  className="h-11 w-full rounded-[10px] border border-slate-700 bg-[#0f172a] pl-9 pr-3 text-[14px] text-white placeholder:text-slate-400 focus:border-[#0D9488] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => onNavigate('ai-directory')}
                className="inline-flex h-11 items-center justify-center rounded-[10px] bg-[#0D9488] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#08655C] whitespace-nowrap cursor-pointer"
              >
                Open Full Directory
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredAiCards.map((card) => (
              <article
                key={card.id}
                className="flex flex-col justify-between rounded-[14px] border border-slate-800 bg-slate-900/75 p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <img
                        src={card.icon}
                        alt=""
                        width={24}
                        height={24}
                        loading="lazy"
                        className="h-6 w-6 rounded-[6px] bg-white object-contain p-0.5 shrink-0"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                      <h3 className="truncate text-[16px] font-bold text-white">{card.title}</h3>
                    </div>
                    <span className="shrink-0 font-mono text-[12px] text-[#5eead4]">
                      {card.count}
                    </span>
                  </div>
                  <p className="mt-3 text-[13px] leading-[1.6] text-slate-300">{card.desc}</p>
                </div>
                <div className="mt-4 border-t border-slate-800 pt-3 font-mono text-[11.5px] text-slate-400">
                  {card.examples}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Your Profile Data System — Matching user-data.css & index.html */}
      <section aria-label="Your Profile Data" className="bg-white py-12">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[clamp(1.5rem,2.8vw,2rem)] font-bold tracking-[-0.02em] text-[#0f172a]">
                Your Profile Data
              </h2>
              <p className="mt-1 text-[14px] text-[#64748b]">
                Information fetched automatically from cookies, session, or Chrome/browser autofill
                (First Name, Last Name, Phone, Email). No card details are ever stored.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11.5px] text-[#0D9488]">{activeFields}</span>
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="rounded-[10px] border border-slate-900/20 bg-white px-4 py-2 text-[13px] font-semibold text-[#0f172a] hover:bg-slate-50 whitespace-nowrap cursor-pointer"
              >
                Edit / Clear Details
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: 'First Name',
                value: profile.firstName,
                field: 'firstName' as const,
                autoComplete: 'given-name',
              },
              {
                label: 'Last Name',
                value: profile.lastName,
                field: 'lastName' as const,
                autoComplete: 'family-name',
              },
              {
                label: 'Phone',
                value: profile.phone,
                field: 'phone' as const,
                autoComplete: 'tel',
              },
              {
                label: 'Email',
                value: profile.email,
                field: 'email' as const,
                autoComplete: 'email',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-[12px] border border-slate-900/12 bg-[#f8fafc] px-5 py-4 transition-colors hover:border-slate-900/20"
              >
                <label
                  htmlFor={`home-ud-${item.field}`}
                  className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748b]"
                >
                  {item.label}
                </label>
                <input
                  id={`home-ud-${item.field}`}
                  name={item.autoComplete}
                  type={item.field === 'email' ? 'email' : item.field === 'phone' ? 'tel' : 'text'}
                  autoComplete={item.autoComplete}
                  value={item.value}
                  placeholder="Not provided (type or autofill)"
                  onChange={(e) => void updateProfile({ [item.field]: e.target.value }, 'form')}
                  onAnimationStart={(e) => {
                    if (e.animationName === 'onAutoFillStart' && e.currentTarget.value) {
                      void updateProfile({ [item.field]: e.currentTarget.value }, 'autofill');
                    }
                  }}
                  className="mt-1.5 w-full bg-transparent text-[15px] font-medium text-[#0f172a] placeholder:italic placeholder:font-normal placeholder:text-[#94a3b8] focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
