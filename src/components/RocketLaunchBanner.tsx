import { useState } from 'react';
import { ArrowRight, CheckCircle2, Gauge, Lock, Rocket, RotateCcw, Server, Zap } from 'lucide-react';
import { AppPage } from '../types';

interface RocketLaunchBannerProps {
  variant?: 'showcase' | 'mini';
  eyebrow?: string;
  headline?: string;
  description?: string;
  title?: string;
  subtitle?: string;
  primaryLabel?: string;
  onPrimaryAction?: () => void;
  onNavigate?: (page: AppPage, slug?: string) => void;
}

const LAUNCH_STAGES = [
  {
    code: 'T-00',
    title: 'Root-Cause Diagnostic',
    detail: 'TTFB trace, error log isolation, database locks & Core Web Vitals snapshot.',
    icon: Gauge,
  },
  {
    code: 'T+05',
    title: 'Staging & Security Seal',
    detail: 'Clean git/filesystem snapshot, WAF rules, checksum repair & secret rotation.',
    icon: Lock,
  },
  {
    code: 'T+15',
    title: 'Production Cutover',
    detail: 'Zero-downtime deployment, Redis cache warm-up, HPOS & n8n webhook validation.',
    icon: Server,
  },
  {
    code: 'ORBIT',
    title: '24/7 Autonomous Scale',
    detail: 'Continuous synthetic uptime checks, AI agents & Teams alert coverage.',
    icon: Zap,
  },
];

export function RocketLaunchBanner({
  variant = 'showcase',
  eyebrow = 'Rapid Production Launchpad · 15–30 Min Engineering Cutover',
  headline = 'From broken site or manual ops to live production launch.',
  description = 'Trigger a clean launch sequence across WordPress, WooCommerce HPOS, Managed n8n Docker clusters, and autonomous Business AI Agents—backed by staging snapshots and rollback verification.',
  title,
  subtitle,
  primaryLabel = 'Launch Your Stack Now',
  onPrimaryAction,
  onNavigate,
}: RocketLaunchBannerProps) {
  const effectiveHeadline = title || headline;
  const effectiveDescription = subtitle || description;
  const [launchKey, setLaunchKey] = useState(0);
  const [activeStageIdx, setActiveStageIdx] = useState(3);

  const handleReplay = () => {
    setLaunchKey((k) => k + 1);
    setActiveStageIdx(0);
    window.setTimeout(() => setActiveStageIdx(1), 280);
    window.setTimeout(() => setActiveStageIdx(2), 620);
    window.setTimeout(() => setActiveStageIdx(3), 980);
  };

  if (variant === 'mini') {
    return (
      <div className="relative overflow-hidden rounded-2xl border border-teal-500/30 bg-[#090e14] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div
              key={launchKey}
              className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-teal-400/30 bg-slate-900/90"
            >
              <svg
                viewBox="0 0 64 64"
                className="rs-rocket-launch h-10 w-10"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="miniRocketBody" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#f8fafc" />
                    <stop offset="100%" stopColor="#94a3b8" />
                  </linearGradient>
                  <linearGradient id="miniFlame" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5eead4" />
                    <stop offset="55%" stopColor="#14b8a6" />
                    <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M32 6 C23 16 22 29 24 40 L40 40 C42 29 41 16 32 6 Z"
                  fill="url(#miniRocketBody)"
                />
                <circle cx="32" cy="23" r="4.2" fill="#0f172a" stroke="#14b8a6" strokeWidth="1.6" />
                <path d="M24 31 L16 40 L24 41 Z" fill="#0d9488" />
                <path d="M40 31 L48 40 L40 41 Z" fill="#0d9488" />
                <rect x="27" y="40" width="10" height="3" rx="1" fill="#334155" />
                <path
                  d="M28 43 L32 58 L36 43 Z"
                  fill="url(#miniFlame)"
                  className="rs-rocket-flame"
                />
              </svg>
            </div>
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#5eead4]">
                Deployment Sequence Initiated
              </p>
              <h3 className="mt-0.5 text-base font-bold text-white">{effectiveHeadline}</h3>
              <p className="mt-0.5 text-xs text-slate-300">{effectiveDescription}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReplay}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-white hover:border-[#5eead4] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#5eead4]" />
            <span>Replay Launch</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <section
      aria-label="Production launchpad animation"
      className="relative overflow-hidden bg-[#060a10] py-14 text-white"
    >
      {/* Subtle orbital grid background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'radial-gradient(circle at 75% 40%, rgba(20, 184, 166, 0.22), transparent 52%), radial-gradient(circle at 20% 80%, rgba(13, 148, 136, 0.14), transparent 45%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1060px] px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Copy & Launch Telemetry Stages */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <p className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
                <Rocket className="h-3.5 w-3.5" />
                <span>{eyebrow}</span>
              </p>
              <h2 className="mt-2 text-balance text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.1] tracking-[-0.025em] text-white">
                {effectiveHeadline}
              </h2>
              <p className="mt-3 max-w-[58ch] text-[15.5px] leading-[1.6] text-slate-300">
                {effectiveDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {LAUNCH_STAGES.map((st, idx) => {
                const Icon = st.icon;
                const lit = idx <= activeStageIdx;
                return (
                  <div
                    key={st.code}
                    className={`rounded-xl border p-4 transition-colors duration-300 ${
                      lit
                        ? 'border-teal-500/45 bg-slate-900/90'
                        : 'border-slate-800 bg-slate-950/60 opacity-70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#5eead4]">
                        <Icon className="h-3.5 w-3.5" />
                        <span>{st.code}</span>
                      </span>
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${lit ? 'text-teal-400' : 'text-slate-600'}`}
                      />
                    </div>
                    <h3 className="mt-1.5 text-sm font-semibold text-white">{st.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{st.detail}</p>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (onPrimaryAction) onPrimaryAction();
                  else if (onNavigate) onNavigate('checkout', 'quick-fix-30m');
                }}
                className="inline-flex items-center gap-2 rounded-full bg-[#0D9488] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B7A70] cursor-pointer"
              >
                <span>{primaryLabel}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleReplay}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#5eead4] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4 text-[#5eead4]" />
                <span>Re-Launch Simulation</span>
              </button>
            </div>
          </div>

          {/* Right Animated SVG Launchpad Visual */}
          <div className="lg:col-span-5">
            <div className="relative flex min-h-[340px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-800 bg-[#0b121c] p-6">
              <div className="flex w-full items-center justify-between font-mono text-[11px] text-slate-400">
                <span>LAUNCHPAD · RELYSTACK-OPS</span>
                <span className="tabular-nums text-[#5eead4]">99.98% SLA</span>
              </div>

              {/* Animated SVG Rocket + Orbit Ring + Exhaust */}
              <div key={launchKey} className="relative my-2 flex h-56 w-56 items-center justify-center">
                <svg viewBox="0 0 220 220" className="h-full w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="hullGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="65%" stopColor="#cbd5e1" />
                      <stop offset="100%" stopColor="#64748b" />
                    </linearGradient>
                    <linearGradient id="flameGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f0fdfa" />
                      <stop offset="35%" stopColor="#2dd4bf" />
                      <stop offset="75%" stopColor="#0d9488" />
                      <stop offset="100%" stopColor="#0f766e" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Outer dashed orbit ring */}
                  <g className="rs-orbit-ring" style={{ transformOrigin: '110px 110px' }}>
                    <circle
                      cx="110"
                      cy="110"
                      r="92"
                      fill="none"
                      stroke="rgba(45,212,191,0.22)"
                      strokeWidth="1.5"
                      strokeDasharray="6 8"
                    />
                    <circle cx="110" cy="18" r="3.5" fill="#5eead4" />
                    <circle cx="195" cy="145" r="2.5" fill="#14b8a6" />
                  </g>

                  {/* Inner telemetry ring */}
                  <circle
                    cx="110"
                    cy="110"
                    r="66"
                    fill="none"
                    stroke="rgba(148,163,184,0.16)"
                    strokeWidth="1"
                  />

                  {/* Launchpad gantry base */}
                  <rect x="64" y="182" width="92" height="5" rx="2.5" fill="#1e293b" />
                  <line x1="78" y1="182" x2="78" y2="132" stroke="#334155" strokeWidth="2.5" />
                  <line x1="78" y1="142" x2="92" y2="142" stroke="#475569" strokeWidth="2" />

                  {/* Rising exhaust clouds */}
                  <circle
                    cx="102"
                    cy="154"
                    r="8"
                    fill="rgba(45,212,191,0.28)"
                    className="rs-exhaust-puff"
                  />
                  <circle
                    cx="118"
                    cy="156"
                    r="7"
                    fill="rgba(226,232,240,0.22)"
                    className="rs-exhaust-puff"
                    style={{ animationDelay: '0.35s' }}
                  />
                  <circle
                    cx="110"
                    cy="158"
                    r="9"
                    fill="rgba(20,184,166,0.25)"
                    className="rs-exhaust-puff"
                    style={{ animationDelay: '0.7s' }}
                  />

                  {/* Rocket assembly */}
                  <g className="rs-rocket-launch">
                    {/* Left & Right stabilizers */}
                    <path d="M92 112 L75 134 L94 134 Z" fill="#0d9488" />
                    <path d="M128 112 L145 134 L126 134 Z" fill="#0d9488" />
                    {/* Fuselage */}
                    <path
                      d="M110 38 C91 60 89 92 94 132 L126 132 C131 92 129 60 110 38 Z"
                      fill="url(#hullGrad)"
                    />
                    {/* Nose accent */}
                    <path d="M110 38 C102 48 98 58 96 68 L124 68 C122 58 118 48 110 38 Z" fill="#0f766e" />
                    {/* Porthole */}
                    <circle cx="110" cy="86" r="10.5" fill="#090e14" stroke="#2dd4bf" strokeWidth="2.5" />
                    <circle cx="107" cy="83" r="3" fill="#5eead4" opacity="0.65" />
                    {/* Center fin */}
                    <rect x="108.5" y="106" width="3" height="26" rx="1.5" fill="#0f172a" />
                    {/* Nozzle */}
                    <path d="M100 132 L120 132 L117 139 L103 139 Z" fill="#334155" />
                    {/* Animated thruster plume */}
                    <path
                      d="M102 139 L110 176 L118 139 Z"
                      fill="url(#flameGrad)"
                      className="rs-rocket-flame"
                    />
                  </g>
                </svg>
              </div>

              {/* Bottom Telemetry Readout */}
              <div className="grid w-full grid-cols-3 gap-2 border-t border-slate-800 pt-3 text-center font-mono text-[11px]">
                <div>
                  <p className="text-slate-400">TTFB TARGET</p>
                  <p className="mt-0.5 font-bold tabular-nums text-white">&lt; 250ms</p>
                </div>
                <div>
                  <p className="text-slate-400">FIRST REPLY</p>
                  <p className="mt-0.5 font-bold tabular-nums text-[#5eead4]">&le; 12 min</p>
                </div>
                <div>
                  <p className="text-slate-400">ROLLBACK</p>
                  <p className="mt-0.5 font-bold tabular-nums text-white">1-Click</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
