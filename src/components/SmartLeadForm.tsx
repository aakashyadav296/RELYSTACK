import React, { useEffect, useState } from 'react';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { SupportTicket } from '../types';

interface SmartLeadFormProps {
  defaultServiceName?: string;
  defaultSlaTier?: SupportTicket['slaTier'];
  defaultPriority?: SupportTicket['priority'];
  estimatedMonthlyUsd?: number;
  compact?: boolean;
  submitLabel?: string;
  onSubmitted?: (ticket: SupportTicket) => void;
}

export function SmartLeadForm({
  defaultServiceName = 'WordPress Emergency & Support',
  defaultSlaTier = '30m',
  defaultPriority = 'high',
  estimatedMonthlyUsd,
  compact = false,
  submitLabel = 'Submit Support Request',
  onSubmitted,
}: SmartLeadFormProps) {
  const { profile, updateProfile, submitTicket } = useProfile();

  const [firstName, setFirstName] = useState(profile.firstName);
  const [lastName, setLastName] = useState(profile.lastName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [company, setCompany] = useState(profile.company);
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl);
  const [serviceName, setServiceName] = useState(defaultServiceName);
  const [slaTier, setSlaTier] = useState<SupportTicket['slaTier']>(defaultSlaTier);
  const [priority, setPriority] = useState<SupportTicket['priority']>(defaultPriority);
  const [issueSummary, setIssueSummary] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(null);

  useEffect(() => {
    setServiceName(defaultServiceName);
  }, [defaultServiceName]);

  useEffect(() => {
    setSlaTier(defaultSlaTier);
  }, [defaultSlaTier]);

  useEffect(() => {
    if (profile.firstName && !firstName) setFirstName(profile.firstName);
    if (profile.lastName && !lastName) setLastName(profile.lastName);
    if (profile.email && !email) setEmail(profile.email);
    if (profile.phone && !phone) setPhone(profile.phone);
    if (profile.company && !company) setCompany(profile.company);
    if (profile.websiteUrl && !websiteUrl) setWebsiteUrl(profile.websiteUrl);
  }, [profile, firstName, lastName, email, phone, company, websiteUrl]);

  // Capture Chrome/browser autofill as soon as it populates an input
  const handleAutofillCapture = (
    field: 'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'websiteUrl',
    value: string,
    isAutofill = false,
  ) => {
    if (!value.trim()) return;
    void updateProfile({ [field]: value }, isAutofill ? 'autofill' : 'form');
  };

  const onAnimationStart = (
    e: React.AnimationEvent<HTMLInputElement>,
    field: 'firstName' | 'lastName' | 'email' | 'phone' | 'company' | 'websiteUrl',
  ) => {
    if (e.animationName === 'onAutoFillStart') {
      const val = e.currentTarget.value;
      if (val) handleAutofillCapture(field, val, true);
    }
  };

  const activeSources = profile.sources.length
    ? profile.sources
        .map((s) => {
          switch (s) {
            case 'cookie':
              return 'Cookie';
            case 'session':
              return 'Session';
            case 'autofill':
              return 'Browser Autofill';
            case 'encrypted_session':
              return 'Encrypted Server Session';
            case 'url_param':
              return 'Campaign Link';
            case 'extension':
              return 'Chrome Extension';
            default:
              return 'Saved Profile';
          }
        })
        .join(' · ')
    : '';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!firstName.trim()) {
      setError('First name is required.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.trim() && !/^[+\d\s().\-]{6,32}$/.test(phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!issueSummary.trim() || issueSummary.trim().length < 10) {
      setError('Please include at least 10 characters describing your request or issue.');
      return;
    }

    setSubmitting(true);
    try {
      const ticket = await submitTicket({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        company: company.trim(),
        websiteUrl: websiteUrl.trim(),
        serviceName,
        slaTier,
        priority,
        issueSummary: issueSummary.trim(),
        estimatedMonthlyUsd,
      });

      // Mirror into Admin/Ops lead intake pipeline with full Google Ads UTM / GCLID attribution
      fetch('/api/leads/intake', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'RelyStack-SPA',
        },
        body: JSON.stringify({
          name: `${firstName.trim()} ${lastName.trim()}`.trim(),
          email: email.trim(),
          phone: phone.trim(),
          company: company.trim(),
          websiteUrl: websiteUrl.trim(),
          serviceName,
          slaTier,
          priority,
          issueSummary: issueSummary.trim(),
          ticketId: ticket.id,
          source: profile.attribution?.gclid
            ? 'google_ads'
            : profile.attribution?.utm_source || 'website_form',
          attribution: profile.attribution || {},
        }),
      }).catch(() => {});

      setCreatedTicket(ticket);
      setIssueSummary('');
      onSubmitted?.(ticket);
    } catch {
      setError('Unable to submit right now. Please verify your inputs and retry.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdTicket) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-700 shrink-0" />
          <div>
            <p className="text-xs font-medium text-emerald-800">
              Ticket Created · <span className="font-mono tabular-nums">{createdTicket.id}</span>
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
              Assigned to standby engineering ({createdTicket.slaTier} SLA)
            </h3>
            <p className="mt-2 text-sm text-slate-700 leading-relaxed">
              Confirmation prepared for{' '}
              <span className="font-semibold">
                {createdTicket.firstName} {createdTicket.lastName}
              </span>{' '}
              ({createdTicket.email}
              {createdTicket.phone ? ` · ${createdTicket.phone}` : ''}). Your contact profile is
              synced securely for future requests.
            </p>
            <button
              type="button"
              onClick={() => setCreatedTicket(null)}
              className="mt-4 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
            >
              Submit Another Request
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" autoComplete="on">
      {activeSources && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5 font-medium text-teal-800">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            Hydrated from: {activeSources}
          </span>
          <span className="text-slate-500">Chrome autofill enabled</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="rs-fname" className="block text-xs font-medium text-slate-700">
            First name *
          </label>
          <input
            id="rs-fname"
            name="given-name"
            type="text"
            autoComplete="given-name"
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            onBlur={(e) => handleAutofillCapture('firstName', e.target.value)}
            onAnimationStart={(e) => onAnimationStart(e, 'firstName')}
            placeholder="First name"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label htmlFor="rs-lname" className="block text-xs font-medium text-slate-700">
            Last name
          </label>
          <input
            id="rs-lname"
            name="family-name"
            type="text"
            autoComplete="family-name"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            onBlur={(e) => handleAutofillCapture('lastName', e.target.value)}
            onAnimationStart={(e) => onAnimationStart(e, 'lastName')}
            placeholder="Last name"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label htmlFor="rs-email" className="block text-xs font-medium text-slate-700">
            Work email *
          </label>
          <input
            id="rs-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={(e) => handleAutofillCapture('email', e.target.value)}
            onAnimationStart={(e) => onAnimationStart(e, 'email')}
            placeholder="you@company.com"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>

        <div>
          <label htmlFor="rs-phone" className="block text-xs font-medium text-slate-700">
            Phone number
          </label>
          <input
            id="rs-phone"
            name="tel"
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={(e) => handleAutofillCapture('phone', e.target.value)}
            onAnimationStart={(e) => onAnimationStart(e, 'phone')}
            placeholder="+1 (555) 234-5678"
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
          />
        </div>
      </div>

      {!compact && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="rs-company" className="block text-xs font-medium text-slate-700">
              Company or institution
            </label>
            <input
              id="rs-company"
              name="organization"
              type="text"
              autoComplete="organization"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              onBlur={(e) => handleAutofillCapture('company', e.target.value)}
              placeholder="Acme Commerce"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>

          <div>
            <label htmlFor="rs-site" className="block text-xs font-medium text-slate-700">
              WordPress site URL
            </label>
            <input
              id="rs-site"
              name="url"
              type="url"
              autoComplete="url"
              value={websiteUrl}
              onChange={(e) => setWebsiteUrl(e.target.value)}
              onBlur={(e) => handleAutofillCapture('websiteUrl', e.target.value)}
              placeholder="https://yoursite.com"
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="rs-service" className="block text-xs font-medium text-slate-700">
            Service scope
          </label>
          <input
            id="rs-service"
            type="text"
            value={serviceName}
            onChange={(e) => setServiceName(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="rs-sla" className="block text-xs font-medium text-slate-700">
            Response SLA &amp; urgency
          </label>
          <select
            id="rs-sla"
            value={`${slaTier}|${priority}`}
            onChange={(e) => {
              const [s, p] = e.target.value.split('|');
              setSlaTier(s as SupportTicket['slaTier']);
              setPriority(p as SupportTicket['priority']);
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
          >
            <option value="15m|emergency">15-min Critical Emergency (Site Down / Hacked)</option>
            <option value="30m|high">30-min Priority Engineering</option>
            <option value="4h|standard">4-hr Scheduled Scope / Audit</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="rs-summary" className="block text-xs font-medium text-slate-700">
          What happened or what do you want to improve? *
        </label>
        <textarea
          id="rs-summary"
          rows={compact ? 3 : 4}
          required
          value={issueSummary}
          onChange={(e) => setIssueSummary(e.target.value)}
          placeholder="Describe error messages, slow checkout pages, plugin updates, or automation workflows..."
          className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
        />
      </div>

      {error && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-slate-500">
          Encrypted session · No spam · Root-cause report included
        </span>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-teal-700 disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
        >
          {submitting ? 'Submitting...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
