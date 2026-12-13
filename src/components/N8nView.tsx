import {
  Bot,
  Check,
  Database,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  Webhook,
  Workflow,
} from 'lucide-react';
import { AD_CAMPAIGNS, MANAGED_N8N_TIERS, TEAMS_CALL_URL, TEAMS_CHAT_URL } from '../data/relystackData';
import { AppPage } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';
import { SmartLeadForm } from './SmartLeadForm';

interface N8nViewProps {
  onOpenLiveChat?: (serviceName?: string) => void;
  onNavigate?: (page: AppPage, subSlug?: string) => void;
}

const BLUEPRINTS = [
  {
    title: 'CRM & Attribution Normalization',
    detail: 'Capture first-party cookies, UTMs & Google Ads GCLID directly into HubSpot, SFMC, or Zoho without duplicate contacts.',
    icon: Database,
    metric: '100% GCLID Capture',
  },
  {
    title: 'WooCommerce Order Webhooks',
    detail: 'Route paid checkout events to fulfillment ERPs, invoicing systems, and Slack/Teams alerts with Redis backoff retries.',
    icon: Webhook,
    metric: '< 400ms Webhook Relay',
  },
  {
    title: 'WhatsApp Evolution API Flows',
    detail: 'Automated booking confirmations, ticket status updates, and lead qualification over encrypted WhatsApp queues.',
    icon: MessageCircle,
    metric: 'Rate-Limit Protected',
  },
  {
    title: 'AI Enrichment & Triage Nodes',
    detail: 'Connect self-hosted LLMs, Chroma RAG, or OpenAI tools with human approval checkpoints before outbound sends.',
    icon: Bot,
    metric: 'Human-in-the-Loop Safe',
  },
  {
    title: 'Dead-Letter Replay & Health Monitor',
    detail: 'Every failed webhook replays automatically with Teams alerts and encrypted PostgreSQL execution history.',
    icon: RefreshCw,
    metric: 'Zero Dropped Events',
  },
  {
    title: 'VPS Firewall & Secret Isolation',
    detail: 'Runs inside your private Docker Compose stack with SSL auto-renewal, encrypted backups, and strict IP policies.',
    icon: ShieldCheck,
    metric: '100% Client Owned',
  },
];

export function N8nView({ onOpenLiveChat, onNavigate }: N8nViewProps) {
  const autoAd = AD_CAMPAIGNS.find((a) => a.slug === 'wordpress-automation') || AD_CAMPAIGNS[2];

  return (
    <div className="bg-white">
      {/* Dark Hero with Split Automation Architecture Photo */}
      <section className="relative overflow-hidden bg-black py-16 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                <Workflow className="h-3.5 w-3.5" />
                <span>Managed n8n Services · Self-Hosted &amp; Dockerized</span>
              </p>
              <h1 className="mt-3 max-w-3xl text-balance text-[clamp(2.2rem,4vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.04em]">
                Automation that runs while you sleep — hosted &amp; managed for you.
              </h1>
              <p className="mt-4 max-w-2xl text-[18px] leading-[1.45] text-white/75">
                Self-hosted n8n workflows plus 24/7 managed hosting, Redis queue scaling, WhatsApp
                Evolution API, and CRM integrations with zero per-task SaaS lock-in.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={TEAMS_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center rounded-full bg-[#0B7A70] px-6 py-2.5 text-[15px] font-medium text-white hover:bg-[#08655C]"
                >
                  Schedule a Meeting - Teams
                </a>
                <button
                  type="button"
                  onClick={() => onNavigate?.('checkout', 'n8n-managed-growth')}
                  className="inline-flex min-h-[46px] items-center rounded-full border border-[#0D9488]/70 px-6 py-2.5 text-[15px] font-medium text-white hover:bg-[#0D9488]/10 cursor-pointer"
                >
                  Order Managed n8n ($99+)
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="art-frame relative h-[270px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/home_automation_architecture_1797105755193.jpg')}
                  alt="Managed n8n Docker automation topology and Redis worker architecture"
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
                <p className="absolute bottom-4 left-4 right-4 font-mono text-xs text-[#5eead4]">
                  Docker · Redis Workers · PostgreSQL · Unlimited Executions
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee matching n8n.html */}
      <div className="overflow-hidden border-y border-neutral-800 bg-[#0b0b0d] py-3 text-[13px] text-white/75">
        <div className="rs-marquee-track px-6">
          {[
            'Managed n8n Hosting',
            'Zero Per-Task Fees',
            'WhatsApp Evolution API',
            'HubSpot & SFMC Sync',
            'WooCommerce Webhooks',
            'Dead-Letter Retries',
            'Managed n8n Hosting',
            'Zero Per-Task Fees',
            'WhatsApp Evolution API',
            'HubSpot & SFMC Sync',
            'WooCommerce Webhooks',
            'Dead-Letter Retries',
          ].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6">
              <span>{item}</span>
              <span aria-hidden="true" className="text-teal-500/70">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* Managed n8n Hosting & Operations Plans */}
      <section className="py-14">
        <div className="mx-auto max-w-[1060px] px-6">
          <p className="text-[12px] font-semibold text-[#0D9488]">
            Managed n8n Retainers &amp; Infrastructure
          </p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
            Sellable Managed n8n Plans — 72% lower automation cost vs Zapier.
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] text-[#515154]">
            Choose fully managed private hosting or full-stack workflow engineering with 24/7 retry
            monitoring.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {MANAGED_N8N_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`tile tile-lift flex flex-col justify-between rounded-[18px] border p-7 ${
                  tier.featured
                    ? 'border-[#0B7A70] bg-white shadow-[0_12px_40px_rgba(13,148,136,0.12)]'
                    : 'border-[#d2d2d7] bg-white'
                }`}
              >
                <div>
                  <h3 className="text-[19px] font-semibold text-[#1d1d1f]">{tier.name}</h3>
                  <div className="mt-3 flex items-baseline gap-1.5">
                    <span className="font-mono text-[36px] font-semibold tracking-[-0.04em] text-[#0B7A70]">
                      {tier.priceLabel}
                    </span>
                    <span className="text-[13px] text-[#515154]">{tier.periodLabel}</span>
                  </div>
                  <p className="mt-3 text-[14.5px] leading-[1.55] text-[#515154]">{tier.summary}</p>
                  <ul className="mt-5 space-y-2.5 text-[13.5px] text-[#1d1d1f]">
                    {tier.specs.map((spec) => (
                      <li key={spec} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (onNavigate) onNavigate('checkout', tier.id);
                      else onOpenLiveChat?.(`${tier.name} (${tier.priceLabel}/mo)`);
                    }}
                    className={`flex-1 rounded-full px-4 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
                      tier.featured
                        ? 'bg-[#0B7A70] text-white hover:bg-[#08655C]'
                        : 'border border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10'
                    }`}
                  >
                    Order {tier.priceLabel}/mo
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenLiveChat?.(`${tier.name} (${tier.priceLabel}/mo)`)}
                    className="rounded-full border border-[#d2d2d7] px-4 py-2.5 text-[13px] font-medium text-[#424245] hover:bg-[#f5f5f7] cursor-pointer"
                  >
                    Chat
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Workflow Blueprints Grid with Icons */}
          <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {BLUEPRINTS.map((bp) => {
              const Icon = bp.icon;
              return (
                <div
                  key={bp.title}
                  className="tile tile-lift rounded-[16px] border border-[#d2d2d7] bg-[#f8fafc] p-5"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="h-5 w-5 text-[#0B7A70]" />
                    <span className="font-mono text-[11px] font-semibold text-[#0B7A70]">
                      {bp.metric}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[#1d1d1f]">{bp.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#515154]">{bp.detail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Five Stages, One Pipeline */}
      <section className="border-y border-slate-200 bg-[#f5f5f7] py-14">
        <div className="mx-auto max-w-[1060px] px-6">
          <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
            Five stages, one pipeline.
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
            {[
              { step: '01 Capture', title: 'Lead & Cookie Sync', body: 'Forms, WooCommerce webhooks, First/Last Name, Phone, Email & UTM/GCLID.' },
              { step: '02 Qualify', title: 'Enrich & Score', body: 'Dedupe, score buyer intent, and write evidence-backed CRM records.' },
              { step: '03 Draft', title: 'AI Outreach', body: 'Marketing & Sales follow-ups prepared with human approval guardrails.' },
              { step: '04 Send', title: 'Multi-Channel', body: 'Gmail CDP, HubSpot, SFMC, and WhatsApp Evolution API delivery caps.' },
              { step: '05 Report', title: 'Retry & Digest', body: 'Ticket IDs, dead-letter retries, and live Microsoft Teams notifications.' },
            ].map((stage) => (
              <div key={stage.step} className="rounded-[14px] border border-[#d2d2d7] bg-white p-5">
                <p className="font-mono text-[12px] font-semibold text-[#0D9488]">{stage.step}</p>
                <h3 className="mt-1.5 text-[16px] font-semibold text-[#1d1d1f]">{stage.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.55] text-[#515154]">{stage.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pre-hydrated Quote & Build Request */}
      <section className="py-14">
        <div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-10 px-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">
              What we build &amp; manage for you
            </h2>
            <ul className="space-y-3 text-[15px] text-[#334155]">
              {autoAd.diagnosticsChecklist.concat(autoAd.deliverables).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#0D9488]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2">
              <a
                href={TEAMS_CALL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full border border-[#0D9488] px-5 py-2.5 text-[14px] font-medium text-[#0D9488] hover:bg-[#0D9488]/10"
              >
                Walk your workflow on a 15-min Teams call →
              </a>
            </div>
          </div>

          <div className="rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-7 lg:col-span-6">
            <h3 className="text-xl font-semibold text-[#1d1d1f]">
              Order Managed n8n or Custom Workflow
            </h3>
            <p className="mt-1 mb-5 text-xs text-[#515154]">
              Automatically pre-filled from your cookies, session, or Chrome autofill.
            </p>
            <SmartLeadForm
              compact
              defaultServiceName="Managed n8n Services & Workflow Automation"
              submitLabel="Request Managed n8n"
            />
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        eyebrow="Managed n8n Launchpad"
        headline="Migrate Zapier or Launch Private n8n Workers Today"
        description="Dedicated Dockerized Redis queue setup with zero per-task pricing and 24/7 retry monitoring."
        primaryLabel="Order Managed n8n ($99/mo)"
        onPrimaryAction={() => onNavigate?.('checkout', 'n8n-managed-starter')}
      />
    </div>
  );
}
