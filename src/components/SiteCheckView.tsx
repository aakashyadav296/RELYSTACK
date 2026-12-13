import { FormEvent, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Gauge,
  Globe,
  Lock,
  Rocket,
  Server,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import { AppPage, SiteCheckResult } from '../types';
import { apiRequest } from '../utils/apiClient';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';

interface SiteCheckViewProps {
  onNavigate: (page: AppPage, slug?: string) => void;
  onOpenLiveChat: (serviceName?: string) => void;
}

const REMEDIATION_ROADMAP = [
  {
    step: '01',
    icon: Gauge,
    title: 'Telemetry & Edge Baseline',
    desc: 'Capture real origin TTFB, TLS negotiation latency, and CDN edge cache hit ratios before touching production code.',
  },
  {
    step: '02',
    icon: Lock,
    title: 'OWASP Header & WAF Lock',
    desc: 'Enforce Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, and Cloudflare edge rules without breaking checkout.',
  },
  {
    step: '03',
    icon: Server,
    title: 'PHP, Redis & DB Tuning',
    desc: 'Eliminate autoloaded wp_options bloat, upgrade PHP-FPM workers, and enable persistent Redis object caching.',
  },
  {
    step: '04',
    icon: Rocket,
    title: 'Staged Cutover & 24/7 Watch',
    desc: 'Verify Core Web Vitals on staging, promote atomically, and keep autonomous Website Audit monitoring active.',
  },
];

export function SiteCheckView({ onNavigate, onOpenLiveChat }: SiteCheckViewProps) {
  const { profile, updateProfile } = useProfile();
  const [urlInput, setUrlInput] = useState(profile.websiteUrl || 'https://wordpress.org');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<SiteCheckResult | null>(null);

  const runDiagnostic = async (e: FormEvent) => {
    e.preventDefault();
    const raw = urlInput.trim();
    if (!raw) {
      setErrorMsg('Please enter a website domain to inspect.');
      return;
    }
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    setUrlInput(normalized);
    setErrorMsg(null);
    setLoading(true);

    updateProfile({ websiteUrl: normalized }, 'form').catch(() => {});

    const res = await apiRequest<SiteCheckResult & { error?: string }>('/api/sitecheck', {
      method: 'POST',
      body: { url: normalized },
      timeoutMs: 10000,
    });

    if (res.ok && res.data && res.data.ok) {
      setResult(res.data);
      setLoading(false);
      return;
    }

    setErrorMsg(
      res.data?.error ||
        'Target site could not be probed from this server. Verify the URL is publicly reachable or start a live review.',
    );
    setLoading(false);
  };

  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#090e14] py-16 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1160px] px-6">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-teal-400">
                30-Second Live Diagnostic
              </p>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
                Instant WordPress, Speed &amp; Security Header Check
              </h1>
              <p className="mt-4 max-w-2xl text-base text-[#cbd5e1]">
                Run an objective HTTP, TTFB, TLS, stack fingerprint, and HTTP security header check on
                any public site—or deploy our continuous Website Audit Agent for 24/7 monitoring.
              </p>

              <form onSubmit={runDiagnostic} className="mt-8 flex flex-col gap-3 sm:flex-row">
                <div className="relative flex-1">
                  <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://yoursite.com"
                    required
                    className="w-full rounded-xl border border-white/15 bg-white/10 py-3.5 pl-10 pr-4 text-sm text-white placeholder-slate-400 focus:border-teal-400 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-[#0D9488] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B7A70] disabled:opacity-60 cursor-pointer whitespace-nowrap"
                >
                  {loading ? 'Running Check...' : 'Run 30s Site Check'}
                </button>
              </form>

              {errorMsg && (
                <div className="mt-4 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-3 text-sm text-rose-200">
                  {errorMsg}
                </div>
              )}

              <div className="mt-6 flex flex-wrap gap-5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-teal-400" />
                  Non-intrusive HEAD/GET probe
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-teal-400" />
                  OWASP header audit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Server className="h-3.5 w-3.5 text-teal-400" />
                  WordPress &amp; Woo footprint
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="art-frame relative h-[280px] overflow-hidden rounded-2xl border border-white/15 bg-slate-900">
                <img
                  src={resolveAppAsset('img/hero-gauge.jpg')}
                  alt="Site Check telemetry gauge and Core Web Vitals inspection"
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
                  <p className="font-mono text-xs font-semibold text-teal-300">
                    HTTP · TLS · TTFB · WAF
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white">
                    Benchmark speed, headers, and stack posture in 30 seconds
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1160px] px-6 py-12">
        {result ? (
          <div className="space-y-8">
            <div className="grid gap-5 rounded-2xl border border-[#d2d2d7] bg-[#f5f5f7] p-6 sm:grid-cols-4">
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73]">
                  <Gauge className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>Overall Score</span>
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#1d1d1f]">
                  {result.score ?? 80}/100
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73]">
                  <Zap className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>TTFB Response</span>
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#1d1d1f]">
                  {result.ttfbMs ?? '—'} ms
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73]">
                  <Activity className="h-3.5 w-3.5 text-[#0B7A70]" />
                  <span>HTTP Status</span>
                </p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-[#0B7A70]">
                  {result.status ?? 200}
                </p>
              </div>
              <div>
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6e6e73]">
                  <Server className="h-3.5 w-3.5 text-[#0D9488]" />
                  <span>Detected CMS</span>
                </p>
                <p className="mt-1 text-base font-semibold text-[#1d1d1f]">
                  {result.stack?.woocommerceDetected
                    ? 'WordPress + WooCommerce'
                    : result.stack?.wordpressDetected
                    ? 'WordPress'
                    : 'Custom / Static'}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-[#6e6e73]">
                  {result.stack?.server || 'Protected / Hidden'}
                </p>
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#1d1d1f]">Security &amp; Speed Breakdown</h2>
              <div className="mt-4 divide-y divide-[#e5e5eb] rounded-2xl border border-[#d2d2d7] bg-white">
                {(result.checks || []).map((chk) => (
                  <div key={chk.label} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="flex items-center gap-3">
                      {chk.pass ? (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 shrink-0 text-[#D97706]" />
                      )}
                      <div>
                        <p className="text-sm font-semibold text-[#1d1d1f]">{chk.label}</p>
                        <p className="text-xs text-[#6e6e73]">{chk.detail}</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        chk.pass ? 'text-[#16A34A]' : 'text-[#D97706]'
                      }`}
                    >
                      {chk.pass ? 'Pass' : 'Needs Fix'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-teal-200 bg-teal-50 p-6">
              <div>
                <h3 className="text-base font-semibold text-[#1d1d1f]">
                  Want an engineer to fix failed checks or monitor 24/7?
                </h3>
                <p className="mt-1 text-sm text-[#424245]">
                  Emergency fixes start at $29/30-min, or run our autonomous Website Audit Agent for $149/mo.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenLiveChat(`Site Check Follow-up (${result.url})`)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  <span>Fix With Live Engineer</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout', 'quick-fix-30m')}
                  className="rounded-xl bg-black px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                >
                  Order $29 Quick Fix
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('agentic-ai')}
                  className="rounded-xl border border-[#d2d2d7] bg-white px-5 py-2.5 text-xs font-semibold text-[#1d1d1f] hover:border-[#0D9488] cursor-pointer"
                >
                  Deploy Audit Agent ($149/mo)
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="grid gap-5 md:grid-cols-3 lg:col-span-8">
              <div className="tile rounded-2xl border border-[#d2d2d7] p-6">
                <Gauge className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 text-base font-semibold text-[#1d1d1f]">TTFB &amp; Cache Signals</h3>
                <p className="mt-2 text-sm text-[#424245]">
                  Measures real time-to-first-byte response latency and edge cache headers (cf-cache-status, x-cache).
                </p>
              </div>
              <div className="tile rounded-2xl border border-[#d2d2d7] p-6">
                <Lock className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 text-base font-semibold text-[#1d1d1f]">OWASP Header Posture</h3>
                <p className="mt-2 text-sm text-[#424245]">
                  Audits HSTS, Content-Security-Policy, X-Content-Type-Options, and frame protections.
                </p>
              </div>
              <div className="tile rounded-2xl border border-[#d2d2d7] p-6">
                <Server className="h-5 w-5 text-[#0D9488]" />
                <h3 className="mt-3 text-base font-semibold text-[#1d1d1f]">WordPress &amp; Woo Stack</h3>
                <p className="mt-2 text-sm text-[#424245]">
                  Detects WordPress/WooCommerce footprints cleanly without running intrusive scans.
                </p>
              </div>
            </div>

            <div className="relative min-h-[210px] overflow-hidden rounded-2xl border border-[#d2d2d7] bg-slate-900 lg:col-span-4">
              <img
                src={resolveAppAsset('img/hero-diagnose.jpg')}
                alt="Pre-scan engineering inspection guide"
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
                className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/35 to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4">
                <p className="font-mono text-xs font-semibold text-teal-300">Pre-Scan Guide</p>
                <p className="mt-1 text-sm font-semibold text-white">
                  Instant remediation quote included for any failed header or slow TTFB check.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4-Step Remediation Roadmap */}
        <div className="mt-12 rounded-2xl border border-[#e5e5eb] bg-[#f8fafc] p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#0B7A70]">
                From Diagnostic to Hardened Production
              </p>
              <h2 className="mt-1 text-2xl font-bold text-[#1d1d1f]">
                4-Step Remediation Roadmap
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('checkout', 'quick-fix-30m')}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
            >
              <span>Start $29 Remediation Session</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {REMEDIATION_ROADMAP.map((item) => {
              const IconComp = item.icon;
              return (
                <div
                  key={item.step}
                  className="tile flex flex-col justify-between rounded-xl border border-[#d2d2d7] bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-[#0B7A70]">
                        Step {item.step}
                      </span>
                      <IconComp className="h-4 w-4 text-[#0D9488]" />
                    </div>
                    <h3 className="mt-2.5 text-sm font-bold text-[#1d1d1f]">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#424245]">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <RocketLaunchBanner
        variant="showcase"
        title="Turn failed diagnostic checks into 95+ production scores"
        subtitle="Deploy our engineers or autonomous Audit Agent with staged verification and instant PayPal or Coinbase Checkout."
        onNavigate={onNavigate}
        onPrimaryAction={() => onNavigate('checkout', 'quick-fix-30m')}
      />
    </div>
  );
}
