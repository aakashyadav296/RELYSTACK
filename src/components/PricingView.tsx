import { useMemo, useState } from 'react';
import {
  Bot,
  Check,
  Code2,
  CreditCard,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import {
  BUSINESS_AGENT_OFFERS,
  MANAGED_N8N_TIERS,
  PRICING_PLANS,
  TEAMS_CHAT_URL,
} from '../data/relystackData';
import { AppPage, PricingPlan, SlaQuote } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';
import { SmartLeadForm } from './SmartLeadForm';

interface PricingViewProps {
  onOpenLiveChat: (serviceName?: string) => void;
  onNavigate?: (page: AppPage, subSlug?: string) => void;
}

const SLA_MATRIX = [
  { metric: 'Initial Engineering Response', payg: '< 30 min', silver: '< 30 min', gold: '< 15 min', platinum: '< 15 min 24/7' },
  { metric: 'Written Root-Cause Report', payg: 'Included', silver: 'Included', gold: 'Included', platinum: 'Dedicated Architect' },
  { metric: 'WooCommerce HPOS & Cache Tuning', payg: 'Billable', silver: 'Included', gold: 'Included', platinum: 'Unlimited Staging' },
  { metric: 'Managed n8n & AI Agent Bridges', payg: 'Add-on', silver: '1 Workflow', gold: '3 Workflows', platinum: 'Dedicated Cluster' },
  { metric: 'Payment Methods', payg: 'PayPal / Crypto', silver: 'PayPal / Crypto', gold: 'PayPal / Invoice', platinum: 'PayPal / Crypto / Wire' },
];

export function PricingView({ onOpenLiveChat, onNavigate }: PricingViewProps) {
  const { createQuote } = useProfile();
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan>(PRICING_PLANS[4]);
  const [stackType, setStackType] = useState<SlaQuote['stackType']>('woocommerce');
  const [siteCount, setSiteCount] = useState(2);
  const [slaTier, setSlaTier] = useState<SlaQuote['slaTier']>('30m');
  const [quoteSavedMsg, setQuoteSavedMsg] = useState('');

  const paygPlans = PRICING_PLANS.filter((p) => p.group === 'payg');
  const subPlans = PRICING_PLANS.filter((p) => p.group === 'subscription');
  const entPlans = PRICING_PLANS.filter((p) => p.group === 'enterprise');
  const devPlans = PRICING_PLANS.filter((p) => p.group === 'development');

  const estimate = useMemo(() => {
    const base =
      stackType === 'wordpress'
        ? 195
        : stackType === 'woocommerce'
          ? 349
          : stackType === 'multisite'
            ? 599
            : 499;
    const mult = slaTier === '15m' ? 1.85 : slaTier === '30m' ? 1.35 : 1;
    const extra = siteCount > 1 ? (siteCount - 1) * 75 : 0;
    const monthly = Math.round((base + extra) * mult);
    const annualSavings = Math.round(monthly * 4.5 + siteCount * 1200);
    return { monthly, annualSavings };
  }, [stackType, siteCount, slaTier]);

  const handleSaveEstimate = async () => {
    const saved = await createQuote({
      stackType,
      siteCount,
      slaTier,
      addOns: [],
      estimatedMonthlyUsd: estimate.monthly,
      projectedAnnualSavingsUsd: estimate.annualSavings,
    });
    setQuoteSavedMsg(`Estimate ${saved.id} saved — confirm below to lock it in.`);
  };

  const goCheckout = (slug: string, fallbackTitle: string) => {
    if (onNavigate) onNavigate('checkout', slug);
    else onOpenLiveChat(fallbackTitle);
  };

  return (
    <div className="bg-white">
      {/* Black Hero matching pricing.html + Dashboard Photo */}
      <section className="relative overflow-hidden bg-black py-14 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="inline-flex items-center gap-1.5 text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                <CreditCard className="h-3.5 w-3.5" />
                <span>Transparent WordPress Support, Managed n8n &amp; Business AI Pricing</span>
              </p>
              <h1 className="mt-2 text-[clamp(2.1rem,4vw,3.3rem)] font-semibold tracking-[-0.035em]">
                WordPress, n8n &amp; AI Pricing
              </h1>
              <p className="mt-3 max-w-2xl text-[18px] leading-[1.5] text-white/75">
                Pay only for what you need. Pay online securely via PayPal, Card, Coinbase Commerce
                crypto, or direct invoice link—backed by a 30-day money-back guarantee.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => goCheckout('quick-fix-30m', 'Quick Fix — $29')}
                  className="rounded-full bg-[#0B7A70] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  Pay $29 Quick Fix Online
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLiveChat('Custom Pricing Inquiry')}
                  className="rounded-full border border-white/25 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
                >
                  Ask Live Engineer
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="art-frame relative h-[250px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/dashboard-stats.jpg')}
                  alt="RelyStack real-time monitoring and SLA response metrics"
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
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                  <span>PayPal + Coinbase Commerce Supported</span>
                  <span className="font-mono font-semibold text-[#5eead4]">$29 – $2,849</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1160px] space-y-12 px-6">
          {/* Pay-As-You-Go */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
              <Zap className="h-4 w-4" />
              <span>On-Demand Troubleshooting</span>
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1d1d1f]">Pay-As-You-Go</h2>
            <p className="mt-1 text-sm text-[#515154]">
              Immediate engineering rescue without a monthly retainer.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {paygPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="tile tile-lift flex flex-col justify-between rounded-[18px] border border-[#d2d2d7] bg-white p-7"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-lg font-semibold text-[#1d1d1f]">{plan.name}</h3>
                      <span className="font-mono text-3xl font-semibold tabular-nums text-[#0B7A70]">
                        {plan.priceLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6e6e73]">
                      {plan.periodLabel} · {plan.effectiveRate}
                    </p>
                    <p className="mt-3 text-sm text-[#515154]">{plan.summary}</p>
                    <ul className="mt-4 space-y-2 text-xs text-[#1d1d1f]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-6 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        goCheckout(plan.id, `${plan.name} — ${plan.priceLabel}`);
                      }}
                      className="flex-1 rounded-full bg-[#0B7A70] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Checkout ({plan.priceLabel})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        onOpenLiveChat(`${plan.name} — ${plan.priceLabel}`);
                      }}
                      className="rounded-full border border-[#0D9488] px-4 py-2.5 text-xs font-semibold text-[#0D9488] hover:bg-[#0D9488]/10 cursor-pointer"
                    >
                      Live Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Subscription Plans */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
              <ShieldCheck className="h-4 w-4" />
              <span>Continuous Care &amp; Security</span>
            </div>
            <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1d1d1f]">
              WordPress Care &amp; Support Plans
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
              {subPlans.map((plan) => (
                <div
                  key={plan.id}
                  className={`flex flex-col justify-between rounded-[18px] border p-6 ${
                    plan.featured
                      ? 'border-[#0B7A70] bg-white shadow-[0_12px_40px_rgba(13,148,136,0.12)]'
                      : 'border-[#d2d2d7] bg-white'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0D9488]">{plan.effectiveRate}</p>
                    <h3 className="mt-1 text-lg font-semibold text-[#1d1d1f]">{plan.name}</h3>
                    <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#1d1d1f]">
                      {plan.priceLabel}
                    </p>
                    <p className="text-xs text-[#6e6e73]">{plan.periodLabel}</p>
                    <ul className="mt-4 space-y-2 text-xs text-[#424245]">
                      {plan.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0D9488]" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        goCheckout(plan.id, `${plan.name} — ${plan.priceLabel}`);
                      }}
                      className={`flex-1 rounded-full px-3 py-2.5 text-xs font-semibold cursor-pointer ${
                        plan.featured
                          ? 'bg-[#0B7A70] text-white hover:bg-[#08655C]'
                          : 'border border-[#0D9488] text-[#0D9488] hover:bg-[#0D9488]/10'
                      }`}
                    >
                      Checkout
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedPlan(plan);
                        onOpenLiveChat(`${plan.name} — ${plan.priceLabel}`);
                      }}
                      className="rounded-full border border-[#d2d2d7] px-3 py-2.5 text-xs font-semibold text-[#424245] hover:bg-[#f5f5f7] cursor-pointer"
                    >
                      Ask
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Managed n8n Services & Autonomous Business Agents */}
          <div className="rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0D9488]">
                  <Workflow className="h-4 w-4" />
                  <span>Private Docker Clusters &amp; Autonomous Agents</span>
                </p>
                <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[#1d1d1f]">
                  Managed n8n Services &amp; Business AI Agents
                </h2>
              </div>
              <span className="font-mono text-xs font-semibold text-[#0B7A70]">
                Direct PayPal &amp; Coinbase Checkout
              </span>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {MANAGED_N8N_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="flex flex-col justify-between rounded-[14px] border border-[#d2d2d7] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#0D9488]">Managed n8n</p>
                      <Workflow className="h-4 w-4 text-[#0D9488]" />
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#1d1d1f]">{tier.name}</h3>
                    <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0B7A70]">
                      {tier.priceLabel}
                      <span className="ml-1 font-sans text-xs font-normal text-[#6e6e73]">
                        {tier.periodLabel}
                      </span>
                    </p>
                    <p className="mt-2 text-xs text-[#515154]">{tier.summary}</p>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => goCheckout(tier.id, `${tier.name} (${tier.priceLabel}/mo)`)}
                      className="flex-1 rounded-full bg-[#0B7A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Order Online
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLiveChat(`${tier.name} (${tier.priceLabel}/mo)`)}
                      className="rounded-full border border-[#d2d2d7] px-3 py-2 text-xs font-semibold text-[#424245] hover:border-[#0D9488] cursor-pointer"
                    >
                      Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {BUSINESS_AGENT_OFFERS.map((agent) => (
                <div
                  key={agent.id}
                  className="flex flex-col justify-between rounded-[14px] border border-[#d2d2d7] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-[#0D9488]">{agent.category} Agent</p>
                      <Bot className="h-4 w-4 text-[#0D9488]" />
                    </div>
                    <h3 className="mt-1 text-sm font-semibold text-[#1d1d1f]">{agent.name}</h3>
                    <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#1d1d1f]">
                      {agent.priceLabel}
                    </p>
                    <p className="mt-2 text-xs text-[#515154]">{agent.roiMetric}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => goCheckout(agent.id, `${agent.name} (${agent.priceLabel})`)}
                    className="mt-4 w-full rounded-full border border-[#0D9488] px-3 py-2 text-xs font-semibold text-[#0D9488] hover:bg-[#0D9488]/10 cursor-pointer"
                  >
                    Order {agent.category} Agent
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Enterprise & Development Plans */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {entPlans.map((plan) => (
              <div
                key={plan.id}
                className="flex flex-col justify-between rounded-[18px] border border-[#0B7A70] bg-black p-7 text-white lg:col-span-2"
              >
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <div>
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5eead4]">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{plan.effectiveRate}</span>
                      </p>
                      <h3 className="mt-1 text-2xl font-semibold">{plan.name}</h3>
                    </div>
                    <div className="text-right">
                      <span className="font-mono text-3xl font-semibold tabular-nums">
                        {plan.priceLabel}
                      </span>
                      <p className="text-xs text-white/60">{plan.periodLabel}</p>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-white/75">{plan.summary}</p>
                  <ul className="mt-5 grid grid-cols-1 gap-2.5 text-xs text-white/90 sm:grid-cols-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5eead4]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => goCheckout(plan.id, `${plan.name} — ${plan.priceLabel}`)}
                    className="rounded-full bg-[#0B7A70] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    Order Platinum Checkout
                  </button>
                  <a
                    href={TEAMS_CHAT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-full border border-[#0D9488]/70 px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#0D9488]/10"
                  >
                    Discuss on Teams
                  </a>
                </div>
              </div>
            ))}

            <div className="flex flex-col justify-between rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-6">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                  <Code2 className="h-3.5 w-3.5" />
                  <span>One-time Website Builds</span>
                </p>
                <h3 className="mt-1 text-xl font-semibold text-[#1d1d1f]">Development Plans</h3>
                <div className="mt-4 space-y-4">
                  {devPlans.map((d) => (
                    <div key={d.id} className="rounded-[12px] border border-[#d2d2d7] bg-white p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#1d1d1f]">{d.name}</span>
                        <span className="font-mono text-base font-bold text-[#0B7A70]">
                          {d.priceLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#515154]">{d.summary}</p>
                      <button
                        type="button"
                        onClick={() => goCheckout(d.id, `${d.name} — ${d.priceLabel}`)}
                        className="mt-3 text-xs font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                      >
                        Checkout {d.priceLabel} →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => goCheckout(devPlans[0]?.id || 'dev-business', 'Website Development Package')}
                className="mt-5 w-full rounded-full bg-[#0B7A70] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
              >
                Start Website Build Checkout
              </button>
            </div>
          </div>

          {/* SLA Comparison Table */}
          <div className="rounded-[18px] border border-[#d2d2d7] bg-white p-6 overflow-x-auto">
            <h2 className="text-lg font-semibold text-[#1d1d1f]">
              SLA, Security &amp; Billing Comparison Matrix
            </h2>
            <table className="mt-4 w-full text-left text-xs">
              <thead className="border-b border-[#e5e5eb] text-[#6e6e73]">
                <tr>
                  <th className="py-2.5 pr-4 font-semibold">Capability / Guarantee</th>
                  <th className="py-2.5 pr-4 font-semibold">Pay-As-You-Go</th>
                  <th className="py-2.5 pr-4 font-semibold">Silver ($499/yr)</th>
                  <th className="py-2.5 pr-4 font-semibold">Gold ($870/yr)</th>
                  <th className="py-2.5 font-semibold text-[#0B7A70]">Platinum ($2,849)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f2f2f5] text-[#424245]">
                {SLA_MATRIX.map((row) => (
                  <tr key={row.metric}>
                    <td className="py-3 pr-4 font-medium text-[#1d1d1f]">{row.metric}</td>
                    <td className="py-3 pr-4 font-mono">{row.payg}</td>
                    <td className="py-3 pr-4 font-mono">{row.silver}</td>
                    <td className="py-3 pr-4 font-mono">{row.gold}</td>
                    <td className="py-3 font-mono font-semibold text-[#0B7A70]">{row.platinum}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive SLA Estimator & Hydrated Checkout Intake */}
          <div className="grid grid-cols-1 gap-8 rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-7 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-5">
              <p className="text-xs font-semibold text-[#0D9488]">Custom Multi-Site Estimator</p>
              <h2 className="text-2xl font-semibold text-[#1d1d1f]">Need custom SLA coverage?</h2>
              <div>
                <label htmlFor="p-stack" className="block text-xs font-medium text-[#424245]">
                  Stack type
                </label>
                <select
                  id="p-stack"
                  value={stackType}
                  onChange={(e) => setStackType(e.target.value as SlaQuote['stackType'])}
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#1d1d1f]"
                >
                  <option value="wordpress">WordPress Core &amp; Content</option>
                  <option value="woocommerce">WooCommerce Store</option>
                  <option value="multisite">Multisite / Higher-Ed</option>
                  <option value="automation_ai">Managed n8n &amp; Business AI Agents</option>
                </select>
              </div>
              <div>
                <div className="flex justify-between text-xs font-medium text-[#424245]">
                  <span>Sites</span>
                  <span className="font-mono font-bold text-[#0B7A70]">{siteCount}</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={25}
                  value={siteCount}
                  onChange={(e) => setSiteCount(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0B7A70]"
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-[#424245]">Response SLA</span>
                <div className="mt-1.5 grid grid-cols-3 gap-2">
                  {(['4h', '30m', '15m'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setSlaTier(tier)}
                      className={`rounded-lg border py-2 font-mono text-xs font-bold cursor-pointer ${
                        slaTier === tier
                          ? 'border-[#0B7A70] bg-[#0B7A70] text-white'
                          : 'border-slate-300 bg-white text-[#1d1d1f]'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>
              <div className="rounded-xl bg-black p-5 text-white">
                <p className="text-xs text-white/60">Estimated custom monthly retainer</p>
                <p className="mt-1 font-mono text-3xl font-semibold tabular-nums text-[#5eead4]">
                  ${estimate.monthly.toLocaleString()}/mo
                </p>
                <p className="mt-1 text-xs text-white/60">
                  Projected savings: ${estimate.annualSavings.toLocaleString()}/yr
                </p>
                <button
                  type="button"
                  onClick={handleSaveEstimate}
                  className="mt-3 w-full rounded-full bg-[#0B7A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  Apply to Intake Form
                </button>
                {quoteSavedMsg && <p className="mt-2 text-xs text-[#5eead4]">{quoteSavedMsg}</p>}
              </div>
            </div>

            <div className="rounded-[14px] border border-[#d2d2d7] bg-white p-6 lg:col-span-7">
              <h3 className="text-lg font-semibold text-[#1d1d1f]">
                Complete Service Order: {selectedPlan.name} ({selectedPlan.priceLabel})
              </h3>
              <p className="mt-1 mb-4 text-xs text-[#515154]">
                Your First Name, Last Name, Phone, and Email pre-fill from cookies, session, or
                Chrome autofill.
              </p>
              <SmartLeadForm
                defaultServiceName={`${selectedPlan.name} (${selectedPlan.priceLabel})`}
                defaultSlaTier={slaTier}
                estimatedMonthlyUsd={selectedPlan.amountUsd}
                submitLabel={`Confirm & Start (${selectedPlan.priceLabel})`}
              />
            </div>
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        eyebrow="Risk-Free Production Cutover"
        headline="Ready to stabilize your stack or launch automation?"
        description="Start a $29 fix, order Managed n8n hosting, or test Coinbase & PayPal billing with full 30-day money-back protection."
        primaryLabel="Open Secure Checkout"
        onNavigate={onNavigate}
      />
    </div>
  );
}
