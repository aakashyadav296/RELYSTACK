import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  CreditCard,
  FileCheck,
  Globe,
  Lock,
  Mail,
  Scale,
  Search,
  Server,
  ShieldCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { CONTACT_EMAIL, LINKEDIN_URL, TEAMS_CALL_URL, TEAMS_CHAT_URL } from '../data/relystackData';
import { AppPage, SupportTicket } from '../types';
import { apiRequest } from '../utils/apiClient';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';
import { SmartLeadForm } from './SmartLeadForm';

interface LegalAndTrackViewProps {
  mode: 'legal' | 'track-ticket' | 'about';
  subSlug?: string;
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

const LEGAL_SECTIONS: Record<
  string,
  { title: string; subtitle: string; points: string[] }
> = {
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'Customer-controlled contact data with zero third-party brokerage.',
    points: [
      'RelyStack collects only the contact details you explicitly provide or permit via cookies, browser session, or browser autofill (First Name, Last Name, Phone, Email, Company, and Site URL).',
      'Payment card numbers, CVVs, or credentials are never stored in browser cookies, localStorage, or sessionStorage.',
      'Your encrypted server session cookie uses HttpOnly and SameSite protections, and you can delete all stored details anytime from Contact -> Clear Saved Data.',
    ],
  },
  'cookie-policy': {
    title: 'Cookie Policy',
    subtitle: 'First-party continuity cookies with transparent opt-in/opt-out control.',
    points: [
      'Essential storage maintains active consent preferences and ticket session continuity.',
      'When you accept convenience cookies, First Name, Last Name, Phone, and Email are stored in first-party cookies so forms across Services, Pricing, and Ads pre-fill automatically.',
      'Selecting Essential only clears convenience cookies and pauses non-essential persistence immediately.',
    ],
  },
  gdpr: {
    title: 'GDPR Compliance & Data Rights',
    subtitle: 'Access, portability, rectification, and immediate erasure on demand.',
    points: [
      'Lawful basis: explicit consent for convenience pre-fill cookies and contractual performance for support requests.',
      'Data minimization: only operational contact metadata required to assign an engineer is retained.',
      'Right to erasure: click Clear Saved Data on the Contact page or email aakashyadav2963@gmail.com to purge session state immediately.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    subtitle: 'Transparent SLAs, staging verification, and 30-day money-back guarantee.',
    points: [
      'Every $29 quick fix, $49/hr engagement, Care Plan, Managed n8n tier, and AI Agent deployment runs with written scope and staging/rollback verification.',
      'All self-hosted WordPress, n8n, and RAG stacks remain 100% owned by the client with zero vendor lock-in.',
      'Backed by our 30-day money-back guarantee if verified deliverables are not met.',
    ],
  },
  disclaimer: {
    title: 'Service Disclaimer',
    subtitle: 'Self-hosted WordPress, CRM, n8n & private AI engineering scope.',
    points: [
      'RelyStack supports self-hosted WordPress (WordPress.org) deployments, WooCommerce, managed Docker/n8n infrastructure, and enterprise CRM workflows.',
      'Independent entity — RelyStack is not affiliated with Automattic, Salesforce, HubSpot, or n8n GmbH.',
      'Automated agents always run behind least-privilege permissions and human review gates before publishing production changes.',
    ],
  },
};

const GOVERNANCE_MATRIX = [
  {
    icon: Lock,
    title: 'Zero Credential Storage',
    desc: 'Card numbers and server secrets never touch client cookies or localStorage.',
  },
  {
    icon: FileCheck,
    title: 'Audit Logs & Staging',
    desc: 'Every production change includes rollback checkpoints and written confirmation.',
  },
  {
    icon: Scale,
    title: '100% Client Ownership',
    desc: 'Self-hosted WordPress, n8n workflows, and RAG databases belong solely to your team.',
  },
  {
    icon: ShieldCheck,
    title: 'GDPR Erase-on-Demand',
    desc: 'One-click profile & cookie erasure from the Contact or consent preferences panel.',
  },
];

const TICKET_LIFECYCLE = [
  {
    icon: Clock,
    step: '1. Logged & Triage',
    desc: 'Assigned an instant TPM ID with 15–30 min critical SLA response.',
  },
  {
    icon: Wrench,
    step: '2. Staging Fix',
    desc: 'Reproduced off-production, patched cleanly, and verified with rollback backup.',
  },
  {
    icon: CreditCard,
    step: '3. Payment Link Ready',
    desc: 'Settle via PayPal, Coinbase Commerce, or a direct engineer-sent Checkout Link.',
  },
  {
    icon: ShieldCheck,
    step: '4. Post-Deploy Watch',
    desc: 'Confirmed healthy HTTP, TTFB, and CRM webhook execution before closing.',
  },
];

export function LegalAndTrackView({ mode, subSlug, onNavigate }: LegalAndTrackViewProps) {
  const { profile, tickets, quotes, updateTicketStatus } = useProfile();
  const [lookupToken, setLookupToken] = useState('');
  const [lookedUpTicket, setLookedUpTicket] = useState<SupportTicket | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  const handleTrackLookup = async (e: FormEvent) => {
    e.preventDefault();
    const tok = lookupToken.trim();
    if (!tok) return;
    setLookupLoading(true);
    setLookupError(null);
    const localHit = tickets.find((t) => t.id.toUpperCase() === tok.toUpperCase());
    if (localHit) {
      setLookedUpTicket(localHit);
      setLookupLoading(false);
      return;
    }
    const res = await apiRequest<{ ticket?: SupportTicket; error?: string }>(
      `/api/tickets/track?token=${encodeURIComponent(tok)}`,
    );
    if (res.ok && res.data?.ticket) {
      setLookedUpTicket(res.data.ticket);
    } else {
      setLookedUpTicket(null);
      setLookupError(res.data?.error || 'No matching ticket found for that Ticket ID or magic token.');
    }
    setLookupLoading(false);
  };

  if (mode === 'about') {
    return (
      <div className="bg-white">
        <section className="relative overflow-hidden bg-black py-16 text-white">
          <HeroCanvas />
          <div className="hero-kicker relative z-10 mx-auto max-w-[1060px] px-6">
            <p className="text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
              About the Architect · RelyStack Practice
            </p>
            <h1 className="mt-3 max-w-2xl text-[clamp(2.1rem,4vw,3.3rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
              Aakash Yadav — WordPress Architect, Marketing Automation &amp; Agentic AI Engineer.
            </h1>
            <p className="mt-4 max-w-2xl text-[18px] leading-[1.5] text-white/75">
              200+ institutional &amp; business websites across 6 countries. Direct engineer
              ownership across WordPress recovery, Managed n8n infrastructure, SFMC/HubSpot/Pardot
              pipelines, and private AI agents.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={TEAMS_CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full bg-[#0B7A70] px-6 py-2.5 text-[14px] font-medium text-white hover:bg-[#08655C]"
              >
                Chat on Microsoft Teams
              </a>
              <a
                href={LINKEDIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#0D9488]/70 px-6 py-2.5 text-[14px] font-medium text-white hover:bg-[#0D9488]/10"
              >
                LinkedIn Profile
              </a>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="mx-auto max-w-[1060px] space-y-10 px-6">
            <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
              <div className="art-frame overflow-hidden rounded-2xl md:col-span-5">
                <img
                  src={resolveAppAsset('img/team/aakash-yadav.jpg')}
                  alt="Aakash Yadav — Lead Architect at RelyStack"
                  width={480}
                  height={480}
                  className="w-full rounded-2xl border border-slate-200 object-cover shadow-sm"
                  onError={(e) => {
                    e.currentTarget.src = resolveAppAsset('img/team/practice-hub.jpg');
                  }}
                />
              </div>
              <div className="space-y-4 md:col-span-7">
                <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">
                  Led by an engineer, not an account manager.
                </h2>
                <p className="text-[15px] leading-relaxed text-[#424245]">
                  Every support request, WooCommerce HPOS upgrade, Managed n8n cluster, and Business
                  AI Agent is engineered end-to-end with verified staging tests, clean Git-trackable
                  fixes, and direct Microsoft Teams accountability.
                </p>
                <div className="relative h-44 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
                  <img
                    src={resolveAppAsset('img/home_practice_studio_1797105755058.jpg')}
                    alt="RelyStack Engineering Studio & Practice Hub"
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"
                  />
                  <p className="absolute bottom-3 left-4 right-4 text-xs font-medium text-white">
                    Direct architectural accountability across WordPress, WooCommerce, Managed n8n, and private MCP stacks.
                  </p>
                </div>
                <div className="flex flex-wrap gap-4 border-t border-slate-200 pt-4 text-sm">
                  <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex items-center gap-1.5 font-medium text-[#0D9488]">
                    <Mail className="h-4 w-4" />
                    <span>{CONTACT_EMAIL}</span>
                  </a>
                  <a href={TEAMS_CALL_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-[#1d1d1f] hover:text-[#0D9488]">
                    Direct Teams Call →
                  </a>
                </div>
              </div>
            </div>

            {/* 4 Engineering Credentials / Impact Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: Users, value: '200+ Sites', label: 'Institutional & Enterprise Portals' },
                { icon: Globe, value: '6 Countries', label: '24/7 Cross-Timezone Coverage' },
                { icon: Clock, value: '≤ 30 min SLA', label: 'Direct Senior Engineer Triage' },
                { icon: Server, value: '100% Owned', label: 'Self-Hosted Docker, n8n & AI' },
              ].map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="tile rounded-2xl border border-slate-200 bg-[#f8fafc] p-5"
                  >
                    <StatIcon className="h-5 w-5 text-[#0B7A70]" />
                    <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-[#1d1d1f]">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-xs text-[#424245]">{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <RocketLaunchBanner
          variant="showcase"
          title="Work directly with senior WordPress & AI systems engineers"
          subtitle="Start a 30-minute Quick Fix ($29) or monthly Care, n8n, or Agentic AI retainer via PayPal or Coinbase Checkout."
          onNavigate={onNavigate}
          onPrimaryAction={() => onNavigate('checkout', 'quick-fix-30m')}
        />
      </div>
    );
  }

  if (mode === 'track-ticket') {
    return (
      <div className="bg-white">
        <section className="relative overflow-hidden bg-black py-14 text-white">
          <HeroCanvas />
          <div className="hero-kicker relative z-10 mx-auto max-w-[1060px] px-6">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7">
                <p className="text-[12px] font-semibold text-[#5eead4]">
                  RelyStack Client Desk · Request &amp; Quote Tracker
                </p>
                <h1 className="mt-2 text-[clamp(2rem,3.6vw,3rem)] font-semibold tracking-[-0.03em]">
                  Track a Support Request or SLA Quote
                </h1>
                <p className="mt-3 max-w-2xl text-[17px] text-white/75">
                  {profile.firstName
                    ? `Signed in session for ${profile.firstName} ${profile.lastName} (${profile.email || 'profile active'}).`
                    : 'Look up any Ticket ID or magic tracking token, or view requests saved in your encrypted session.'}
                </p>

                <form onSubmit={handleTrackLookup} className="mt-6 flex max-w-lg gap-2.5">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={lookupToken}
                      onChange={(e) => setLookupToken(e.target.value)}
                      placeholder="Enter Ticket ID (TPM-...) or magic token"
                      className="w-full rounded-xl border border-white/20 bg-white/10 py-2.5 pl-9 pr-3 text-sm text-white placeholder-slate-400 focus:border-teal-400 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={lookupLoading}
                    className="rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    {lookupLoading ? 'Checking...' : 'Track'}
                  </button>
                </form>
                {lookupError && <p className="mt-2 text-xs text-rose-300">{lookupError}</p>}
              </div>

              <div className="lg:col-span-5">
                <div className="art-frame relative h-[220px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                  <img
                    src={resolveAppAsset('img/hero-monitor.jpg')}
                    alt="Live ticket telemetry and engineering queue monitoring"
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
                      Live SLA Telemetry · TPM Desk
                    </p>
                    <p className="mt-1 text-xs text-slate-200">
                      Real-time ticket status synced with PayPal, Coinbase, and Payment Links
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Ticket Lifecycle Guide */}
        <section className="border-b border-slate-200 bg-[#f8fafc] py-8">
          <div className="mx-auto max-w-[1060px] px-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TICKET_LIFECYCLE.map((item) => {
                const StepIcon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <StepIcon className="h-4 w-4 text-[#0B7A70]" />
                    <p className="mt-2 text-xs font-bold text-[#1d1d1f]">{item.step}</p>
                    <p className="mt-1 text-xs text-[#424245]">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-8 px-6 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              {lookedUpTicket && (
                <div className="rounded-2xl border border-[#0D9488] bg-teal-50/40 p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-[#0B7A70]">
                      {lookedUpTicket.id}
                    </span>
                    <span className="text-xs font-semibold uppercase text-[#1d1d1f]">
                      {lookedUpTicket.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-base font-bold text-[#1d1d1f]">
                    {lookedUpTicket.serviceName || lookedUpTicket.subject}
                  </h3>
                  <p className="mt-1 text-xs text-[#424245]">{lookedUpTicket.issueSummary}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('checkout', lookedUpTicket.id)}
                      className="rounded-lg bg-[#0B7A70] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Pay or Upgrade Plan for Ticket →
                    </button>
                    {lookedUpTicket.payLink && (
                      <a
                        href={lookedUpTicket.payLink}
                        className="rounded-lg border border-[#0B7A70] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0B7A70] hover:bg-teal-50"
                      >
                        Open Direct Payment Link →
                      </a>
                    )}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-[#1d1d1f]">
                  Active Session Requests ({tickets.length})
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="text-xs font-semibold text-[#0D9488] hover:underline cursor-pointer"
                >
                  Edit saved contact profile →
                </button>
              </div>

              {tickets.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-[#f5f5f7] p-6 text-sm text-[#424245]">
                  No tickets submitted from this browser session yet. Use the form on the right to
                  submit a support request, or chat live on Teams.
                </div>
              ) : (
                <div className="space-y-3">
                  {tickets.map((t) => (
                    <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#0D9488]">
                          {t.id}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs text-[#6e6e73]">
                            <Clock className="h-3.5 w-3.5" />
                            {t.slaTier} SLA
                          </span>
                          <select
                            aria-label={`Status for ticket ${t.id}`}
                            value={t.status}
                            onChange={(e) =>
                              void updateTicketStatus(
                                t.id,
                                e.target.value as 'open' | 'in_progress' | 'resolved',
                              )
                            }
                            className="rounded border border-slate-300 bg-[#f5f5f7] px-2 py-1 text-xs font-medium text-[#1d1d1f]"
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>
                      <h3 className="mt-2 font-semibold text-[#1d1d1f]">{t.serviceName}</h3>
                      <p className="mt-1 text-xs text-[#424245]">{t.issueSummary}</p>
                      <div className="mt-3">
                        <button
                          type="button"
                          onClick={() => onNavigate('checkout', t.id)}
                          className="text-xs font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                        >
                          Open Checkout for this ticket →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {quotes.length > 0 && (
                <div className="pt-4">
                  <h2 className="text-lg font-semibold text-[#1d1d1f]">
                    Saved Retainer Estimates ({quotes.length})
                  </h2>
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {quotes.map((q) => (
                      <div key={q.id} className="rounded-xl border border-slate-200 bg-[#f5f5f7] p-4">
                        <div className="flex justify-between font-mono text-xs text-[#0D9488]">
                          <span>{q.id}</span>
                          <span>{q.slaTier} SLA</span>
                        </div>
                        <p className="mt-1 font-mono text-lg font-bold tabular-nums text-[#1d1d1f]">
                          ${q.estimatedMonthlyUsd}/mo
                        </p>
                        <p className="text-xs text-[#6e6e73]">
                          {q.stackType} · {q.siteCount} site(s)
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-[#f5f5f7] p-6 lg:col-span-5">
              <h2 className="text-lg font-semibold text-[#1d1d1f]">Open New Support Request</h2>
              <p className="mt-1 mb-4 text-xs text-[#6e6e73]">
                Hydrated automatically from your cookies, session, or Chrome autofill.
              </p>
              <SmartLeadForm compact submitLabel="Create Support Ticket" />
            </div>
          </div>
        </section>
      </div>
    );
  }

  const doc = LEGAL_SECTIONS[subSlug || 'privacy-policy'] || LEGAL_SECTIONS['privacy-policy'];

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-black py-12 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1060px] px-6">
          <div className="flex flex-wrap gap-2 pb-5">
            {Object.entries(LEGAL_SECTIONS).map(([slug, item]) => (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate('legal', slug)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer ${
                  (subSlug || 'privacy-policy') === slug
                    ? 'bg-[#0B7A70] text-white'
                    : 'border border-white/20 bg-white/5 text-white/80 hover:border-[#0D9488]'
                }`}
              >
                {item.title}
              </button>
            ))}
          </div>
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5eead4]">
            <ShieldCheck className="h-4 w-4" />
            <span>RelyStack Governance &amp; Legal Documentation</span>
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            {doc.title}
          </h1>
          <p className="mt-2 text-base text-slate-300">{doc.subtitle}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1060px] space-y-8 px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {GOVERNANCE_MATRIX.map((card) => {
              const IconComp = card.icon;
              return (
                <div
                  key={card.title}
                  className="tile rounded-xl border border-slate-200 bg-[#f8fafc] p-5"
                >
                  <IconComp className="h-5 w-5 text-[#0B7A70]" />
                  <h2 className="mt-3 text-sm font-bold text-[#1d1d1f]">{card.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-[#424245]">{card.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            {doc.points.map((pt) => (
              <div
                key={pt}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0D9488]" />
                <p className="text-[15px] leading-relaxed text-[#1d1d1f]">{pt}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
