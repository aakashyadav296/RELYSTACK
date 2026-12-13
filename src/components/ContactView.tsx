import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  PhoneCall,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { CONTACT_EMAIL, TEAMS_CALL_URL, TEAMS_CHAT_URL } from '../data/relystackData';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { SmartLeadForm } from './SmartLeadForm';

const ESCALATION_TIERS = [
  {
    icon: PhoneCall,
    tier: 'Emergency 15m',
    price: '$29 / 30-min or Priority',
    title: 'Site Down, HTTP 500 & Broken Checkout',
    desc: 'Immediate production containment, debug trace, plugin/theme isolation, and reversible hotfix.',
  },
  {
    icon: Clock,
    tier: 'Priority 30m',
    price: 'Care Plans · $195+/mo',
    title: 'Staged Maintenance & Core Web Vitals',
    desc: 'Daily backups, staging visual diffs, WooCommerce HPOS tuning, and Cloudflare WAF updates.',
  },
  {
    icon: ShieldCheck,
    tier: 'Retainer 24/7',
    price: 'n8n & AI · $99–$2,849/mo',
    title: 'Dedicated n8n, CRM & Business AI Ops',
    desc: 'Guaranteed uptime watch, dead-letter queue alerts, and direct Microsoft Teams escalation.',
  },
];

export function ContactView() {
  const { profile, tickets, updateProfile, setConsent, clearAllData } = useProfile();

  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [company, setCompany] = useState(profile.company);
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setEmail(profile.email);
    setPhone(profile.phone);
    setCompany(profile.company);
    setWebsiteUrl(profile.websiteUrl);
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ firstName, lastName, email, phone, company, websiteUrl }, 'form');
    setSavedNotice('Your contact details are updated across cookies and session.');
    window.setTimeout(() => setSavedNotice(''), 3000);
  };

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-black py-14 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="space-y-6 lg:col-span-5">
              <p className="text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                Direct Engineering Contact · 24/7 Standby
              </p>
              <h1 className="text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                Talk to the engineer who will do the work
              </h1>
              <p className="text-[17px] leading-[1.5] text-white/75">
                Tell us what stopped working and when it started. You get a plain-language
                diagnosis, a fixed quote in writing, and a 30-minute critical response promise — not
                a ticket number and not a queue.
              </p>

              <div className="art-frame relative h-44 overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/hero_incident_desk_1797105506943.jpg')}
                  alt="RelyStack 24/7 engineering incident response desk"
                  width={900}
                  height={500}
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
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="font-mono text-xs font-semibold text-[#5eead4]">
                    24/7 Incident &amp; Project Desk
                  </p>
                  <p className="mt-0.5 text-xs text-slate-200">
                    Direct handoff via Microsoft Teams, email, or instant Ticket ID
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-white/15 pt-5 text-sm">
                <a
                  href={TEAMS_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-full bg-[#0B7A70] px-5 py-3 font-semibold text-white hover:bg-[#08655C]"
                >
                  <MessageSquare className="h-4 w-4 shrink-0" />
                  <span>Chat on Microsoft Teams</span>
                </a>
                <a
                  href={TEAMS_CALL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-full border border-[#0D9488]/70 px-5 py-3 font-semibold text-white hover:bg-[#0D9488]/10"
                >
                  <PhoneCall className="h-4 w-4 shrink-0 text-[#5eead4]" />
                  <span>Start Instant Teams Call</span>
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="flex items-center gap-3 rounded-full border border-white/20 px-5 py-3 font-semibold text-white/90 hover:border-[#0D9488]"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#5eead4]" />
                  <span>{CONTACT_EMAIL}</span>
                </a>
              </div>
            </div>

            <div className="rounded-[18px] border border-[#d2d2d7] bg-white p-6 text-[#1d1d1f] sm:p-8 lg:col-span-7">
              <h2 className="text-xl font-semibold text-[#1d1d1f]">
                Send a Support or Project Inquiry
              </h2>
              <p className="mt-1 mb-5 text-xs text-[#515154]">
                Pre-hydrated automatically from your saved cookies, session, or Chrome autofill.
              </p>
              <SmartLeadForm submitLabel="Send Message to Engineering" />
            </div>
          </div>
        </div>
      </section>

      {/* SLA Response & Escalation Matrix */}
      <section className="border-b border-slate-200 bg-[#f8fafc] py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#0B7A70]">
              Response &amp; Escalation Matrix
            </p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">
              How Tickets Are Routed &amp; Resolved
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {ESCALATION_TIERS.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.tier}
                  className="tile rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B7A70]">
                      <IconComp className="h-4 w-4" />
                      <span>{item.tier}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {item.price}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-950">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RelyStack Customer Profile Data System (Upgraded version of js/user-data.js) */}
      <section className="py-12" aria-label="Your Profile Data">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-950">Your Profile Data</h2>
              <p className="mt-1 text-sm text-slate-600">
                Information stored in cookies, session storage, or browser autofill (First Name,
                Last Name, Phone, Email, and site details). No card details are ever stored.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  void setConsent(profile.consentStatus === 'accepted' ? 'rejected' : 'accepted')
                }
                className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
              >
                {profile.consentStatus === 'accepted'
                  ? 'Cookies: Accepted'
                  : 'Enable Convenience Cookies'}
              </button>
              <button
                type="button"
                onClick={() => void clearAllData()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Saved Data</span>
              </button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Quick Edit / Chrome Autofill Sync */}
            <form
              onSubmit={handleSave}
              autoComplete="on"
              className="rounded-xl border border-slate-200 bg-slate-50 p-6 lg:col-span-6"
            >
              <h3 className="font-display text-base font-bold text-slate-950">
                Update or Autofill Contact Details
              </h3>
              <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ud-fn" className="block text-xs font-medium text-slate-700">
                    First name
                  </label>
                  <input
                    id="ud-fn"
                    name="given-name"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ firstName: e.target.value }, 'form');
                    }}
                    onAnimationStart={(e) => {
                      if (e.animationName === 'onAutoFillStart' && e.currentTarget.value) {
                        void updateProfile({ firstName: e.currentTarget.value }, 'autofill');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ud-ln" className="block text-xs font-medium text-slate-700">
                    Last name
                  </label>
                  <input
                    id="ud-ln"
                    name="family-name"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ lastName: e.target.value }, 'form');
                    }}
                    onAnimationStart={(e) => {
                      if (e.animationName === 'onAutoFillStart' && e.currentTarget.value) {
                        void updateProfile({ lastName: e.currentTarget.value }, 'autofill');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ud-phone" className="block text-xs font-medium text-slate-700">
                    Phone
                  </label>
                  <input
                    id="ud-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ phone: e.target.value }, 'form');
                    }}
                    onAnimationStart={(e) => {
                      if (e.animationName === 'onAutoFillStart' && e.currentTarget.value) {
                        void updateProfile({ phone: e.currentTarget.value }, 'autofill');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ud-email" className="block text-xs font-medium text-slate-700">
                    Email
                  </label>
                  <input
                    id="ud-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ email: e.target.value }, 'form');
                    }}
                    onAnimationStart={(e) => {
                      if (e.animationName === 'onAutoFillStart' && e.currentTarget.value) {
                        void updateProfile({ email: e.currentTarget.value }, 'autofill');
                      }
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ud-co" className="block text-xs font-medium text-slate-700">
                    Company
                  </label>
                  <input
                    id="ud-co"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ company: e.target.value }, 'form');
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ud-url" className="block text-xs font-medium text-slate-700">
                    Website URL
                  </label>
                  <input
                    id="ud-url"
                    name="url"
                    type="url"
                    autoComplete="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    onBlur={(e) => {
                      if (e.target.value.trim()) void updateProfile({ websiteUrl: e.target.value }, 'form');
                    }}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
              {savedNotice && (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{savedNotice}</span>
                </p>
              )}
              <button
                type="submit"
                className="mt-4 rounded-lg bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700 cursor-pointer"
              >
                Save Contact Details
              </button>
            </form>

            {/* Recent Submitted Requests */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6">
              <h3 className="font-display text-base font-bold text-slate-950">
                Your Recent Support Requests ({tickets.length})
              </h3>
              {tickets.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">
                  No requests submitted in this browser session yet. Once you submit a form or
                  order a plan, your confirmation ID appears here.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {tickets.slice(0, 5).map((t) => (
                    <li key={t.id} className="py-3 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-semibold text-teal-700">
                          {t.id}
                        </span>
                        <span className="text-xs text-slate-500">{t.slaTier} SLA</span>
                      </div>
                      <p className="mt-0.5 font-medium text-slate-900">{t.serviceName}</p>
                      <p className="text-xs text-slate-600">{t.issueSummary}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
