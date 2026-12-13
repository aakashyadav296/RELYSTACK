import heroEngineeringImg from '../assets/images/hero_engineering_hub_1797114731680.jpg';
import adEmergencyImg from '../assets/images/ad_emergency_recovery_1797114733117.jpg';
import adWooCommerceImg from '../assets/images/ad_woocommerce_speed_1797114732769.jpg';
import adAiAutomationImg from '../assets/images/ad_ai_automation_1797114733180.jpg';
import rawServices from './rawServices.json';
import aiToolsJson from './aiToolsSample.json';
import helpArticlesJson from './helpArticles.json';
import {
  AdCampaignPage,
  AiDirectoryTool,
  BusinessAgentOffer,
  HelpArticle,
  LandingPageVertical,
  ManagedN8nTier,
  PricingPlan,
  ServiceItem,
} from '../types';
import { resolveAppAsset } from '../utils/urlRouter';

export const HERO_IMAGE = resolveAppAsset('img/team/practice-hub.jpg');
export const FLOW_IMAGE = resolveAppAsset('img/hero-flow.jpg');
export const LOGO_LIGHT_BG = resolveAppAsset('img/logo/relystack-logo.png');
export const HERO_BANNER_IMAGE = heroEngineeringImg;
export const TEAMS_CHAT_URL = 'https://teams.microsoft.com/l/chat/0/0?users=aakashyadav2963@gmail.com';
export const TEAMS_CALL_URL = 'https://teams.microsoft.com/l/call/0/0?users=aakashyadav2963@gmail.com';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/aakash-yadav-a27573170/';
export const X_URL = 'https://x.com/Aakash2963';
export const CONTACT_EMAIL = 'aakashyadav2963@gmail.com';

export const CRM_LOGOS: { name: string; src: string }[] = [
  { name: 'Salesforce Marketing Cloud', src: resolveAppAsset('img/logos/original/sfmc.svg') },
  { name: 'HubSpot', src: resolveAppAsset('img/logos/original/hubspot.svg') },
  { name: 'Pardot', src: resolveAppAsset('img/logos/original/pardot.png') },
  { name: 'Braze', src: resolveAppAsset('img/logos/original/braze.png') },
  { name: 'Marketo', src: resolveAppAsset('img/logos/original/marketo.png') },
  { name: 'Klaviyo', src: resolveAppAsset('img/logos/original/klaviyo.svg') },
  { name: 'Salesforce', src: resolveAppAsset('img/logos/original/salesforce.png') },
  { name: 'Zoho', src: resolveAppAsset('img/logos/original/zoho.png') },
  { name: 'Dynamics 365', src: resolveAppAsset('img/logos/original/dynamics365.png') },
  { name: 'Freshsales CRM', src: resolveAppAsset('img/logos/original/freshsales.png') },
  { name: 'SugarCRM', src: resolveAppAsset('img/logos/original/sugarcrm.png') },
  { name: 'Copper CRM', src: resolveAppAsset('img/logos/original/copper.png') },
];

export const CRM_PLATFORMS = CRM_LOGOS.map((c) => c.name);

export const TECH_MARQUEE = [
  'WordPress',
  'WooCommerce',
  'Malware cleanup',
  'Core Web Vitals',
  'Managed n8n',
  'WhatsApp API',
  'SFMC',
  'HubSpot',
  'Pardot',
  'Marketing Agents',
  'Sales Agents',
  'Website Audit Agents',
  'Website Ops Agents',
  'Docker',
  'Redis',
  'LibreChat',
  'Chroma RAG',
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'quick-fix-30m',
    group: 'payg',
    name: '30-Minute Emergency Fix',
    priceLabel: '$29',
    periodLabel: 'one-time · 30 min',
    effectiveRate: 'Immediate triage',
    summary: 'Rapid isolation for HTTP 500 errors, plugin conflicts, SSL/DNS issues, or stuck WooCommerce checkouts.',
    features: [
      'Direct engineer triage under 15 minutes',
      'Core/plugin error log isolation',
      'Written root-cause summary',
      '30-day money-back guarantee',
    ],
    amountUsd: 29,
  },
  {
    id: 'hourly-engineering',
    group: 'payg',
    name: 'Hourly Engineering',
    priceLabel: '$49',
    periodLabel: 'per hour',
    effectiveRate: 'Pay-as-you-go',
    summary: 'On-demand senior WordPress, WooCommerce, CRM, or n8n troubleshooting with zero retainer commitment.',
    features: [
      'Staging-tested code & plugin fixes',
      'WooCommerce HPOS & Redis tuning',
      'n8n & CRM webhook debugging',
      'Full documentation upon completion',
    ],
    amountUsd: 49,
  },
  {
    id: 'basic-plan',
    group: 'subscription',
    name: 'Basic Plan',
    priceLabel: '$195',
    periodLabel: 'for 6 months · 5 hours',
    effectiveRate: '$39/hour effective',
    summary: 'Ideal for growing WordPress sites needing proactive care, safe updates, and backup verification.',
    features: [
      '5 banked engineering hours (6 months)',
      'Core & plugin updates with rollback',
      'Daily offsite backup verification',
      'Security & uptime monitoring',
    ],
    amountUsd: 195,
  },
  {
    id: 'silver-plan',
    group: 'subscription',
    name: 'Silver Plan',
    priceLabel: '$499',
    periodLabel: 'per year · 15 hours',
    effectiveRate: '$33.26/hour effective',
    summary: 'Annual engineering coverage for active business sites, lead funnels, and WooCommerce stores.',
    features: [
      '15 banked engineering hours (12 months)',
      'Core Web Vitals & caching optimization',
      'Malware hardening & WAF rules',
      'Priority 30-minute SLA response',
    ],
    amountUsd: 499,
  },
  {
    id: 'gold-plan',
    group: 'subscription',
    name: 'Gold Plan',
    priceLabel: '$870',
    periodLabel: 'per year · 30 hours',
    effectiveRate: '$29/hour effective',
    featured: true,
    summary: 'Our most popular annual retainer for multi-campaign marketing sites, WooCommerce, and CRM sync.',
    features: [
      '30 banked engineering hours (12 months)',
      'WooCommerce HPOS & checkout speed SLA',
      'HubSpot / SFMC / n8n integration support',
      'Dedicated engineer & 15-min urgent triage',
    ],
    amountUsd: 870,
  },
  {
    id: 'lifetime-plan',
    group: 'subscription',
    name: 'Lifetime Support Plan',
    priceLabel: '$1,399',
    periodLabel: 'one-time · lifetime coverage',
    effectiveRate: 'Single payment',
    summary: 'Long-term maintenance peace of mind for single self-hosted WordPress properties.',
    features: [
      'Ongoing updates & security patching',
      'Malware cleanup guarantee included',
      'Annual Core Web Vitals tune-up',
      'Direct Teams & email escalation',
    ],
    amountUsd: 1399,
  },
  {
    id: 'platinum-enterprise',
    group: 'enterprise',
    name: 'Platinum Enterprise Plan',
    priceLabel: '$2,849',
    periodLabel: 'one-time · 5 years (150 hours)',
    effectiveRate: '$19/hour effective',
    featured: true,
    summary: 'Built for higher-ed institutions, multi-brand agencies, and enterprise marketing automation stacks.',
    features: [
      '150 banked engineering hours across 5 years',
      'Multisite governance & CI/CD pipelines',
      'SFMC, Pardot, Braze, Marketo & n8n coverage',
      'Private LibreChat / Chroma RAG & Claude MCP',
      '24/7 NOC incident response SLA',
      'FERPA / HIPAA / WCAG 2.1 AA compliance checks',
    ],
    amountUsd: 2849,
  },
  {
    id: 'dev-starter',
    group: 'development',
    name: 'Starter Website Build',
    priceLabel: '$249',
    periodLabel: 'one-time · up to 5 pages',
    effectiveRate: 'Fixed scope',
    summary: 'Ultra-fast self-hosted WordPress launch with SEO schema, security headers, and consent-ready lead forms.',
    features: [
      '5 custom responsive pages',
      '90+ Mobile Core Web Vitals baseline',
      'CRM & email form integration',
      '30-day post-launch warranty',
    ],
    amountUsd: 249,
  },
  {
    id: 'dev-business',
    group: 'development',
    name: 'Business Website Build',
    priceLabel: '$449',
    periodLabel: 'one-time · up to 10 pages',
    effectiveRate: 'Fixed scope',
    summary: 'Conversion-focused marketing site or WooCommerce storefront built on clean, maintainable WordPress architecture.',
    features: [
      '10 custom pages + WooCommerce or blog',
      'Automated UTM & cookie/autofill lead capture',
      'Cloudflare CDN & security hardening',
      'Full ownership & zero vendor lock-in',
    ],
    amountUsd: 449,
  },
];

interface RawServiceEntry {
  name: string;
  category: string;
  url: string;
}

const CATEGORY_META: Record<
  string,
  { sla: string; basePrice: number; roi: string; deliverables: string[] }
> = {
  'WordPress Core Services': {
    sla: '30m',
    basePrice: 29,
    roi: 'Resolves downtime fast—starting at $29/30-min or $49/hour',
    deliverables: ['Core integrity audit', 'Database & PHP error resolution', 'Written root-cause summary'],
  },
  'WordPress Security & Maintenance': {
    sla: '15m',
    basePrice: 195,
    roi: 'Prevents repeat compromises and protects search indexing',
    deliverables: ['Malware quarantine & cleanup', 'WAF & login hardening', 'Verified offsite backup test'],
  },
  'WooCommerce & E-commerce': {
    sla: '15m',
    basePrice: 49,
    roi: '+18% to +34% checkout completion from sub-second cart response',
    deliverables: ['HPOS migration & sync', 'Checkout webhook verification', 'Redis & query tuning'],
  },
  'Performance, SEO & Analytics': {
    sla: '4h',
    basePrice: 195,
    roi: '90+ Mobile Core Web Vitals & +27% organic crawl efficiency',
    deliverables: ['LCP/INP/CLS optimization', 'Critical CSS & asset pipeline', 'Schema & GEO telemetry'],
  },
  'n8n & Workflow Automation': {
    sla: '4h',
    basePrice: 249,
    roi: 'Cuts SaaS automation spend by 60–80% vs per-task Zapier tiers',
    deliverables: ['Dockerized n8n deployment', 'Dead-letter retry queues', 'CRM webhook bridges'],
  },
  'AI Chat, RAG & LibreChat': {
    sla: '4h',
    basePrice: 449,
    roi: 'Deflects 45–65% of repetitive Tier-1 support inquiries',
    deliverables: ['Chroma vector indexing', 'Citation-grounded prompts', 'Human review escalation gates'],
  },
  'Agentic AI & Automation': {
    sla: '4h',
    basePrice: 499,
    roi: 'Saves 14+ engineering hours/week via auditable MCP workflows',
    deliverables: ['Claude MCP server bridge', 'Role-scoped read/write guards', 'Audit trail logging'],
  },
  'Enterprise Marketing Automation & CRM': {
    sla: '4h',
    basePrice: 499,
    roi: 'Unifies lead attribution across SFMC, HubSpot, Pardot & Braze',
    deliverables: ['Bidirectional CRM sync', 'UTM/GCLID attribution capture', 'Deliverability & SPF/DKIM audit'],
  },
  'Marketing Automation & CRM': {
    sla: '4h',
    basePrice: 195,
    roi: 'Eliminates orphaned leads and speeds speed-to-lead under 60s',
    deliverables: ['Lead routing pipelines', 'Field normalization & dedupe', 'Consent-aware cookie sync'],
  },
  'WhatsApp & Messaging': {
    sla: '4h',
    basePrice: 249,
    roi: '3.2x higher response rate vs email-only ticket follow-ups',
    deliverables: ['Evolution API / Cloud API setup', 'CRM conversation sync', 'Automated triage routing'],
  },
  'Migration, Hosting & Development': {
    sla: '30m',
    basePrice: 249,
    roi: 'Zero-downtime DNS cutover with full staging rollback',
    deliverables: ['Host-to-host transfer', 'Nginx/Traefik SSL hardening', 'Staging clone validation'],
  },
  'Data, Search & Infrastructure': {
    sla: '30m',
    basePrice: 299,
    roi: 'Sub-50ms search latency and resilient containerized uptime',
    deliverables: ['Docker & Redis tuning', 'Grafana/Prometheus alerts', 'Automated DB snapshots'],
  },
  'Enterprise & Higher-Ed': {
    sla: '15m',
    basePrice: 870,
    roi: 'Unified governance across 200+ multisite properties & compliance audits',
    deliverables: ['FERPA/EAA/WCAG 2.1 AA review', 'Multisite CI/CD guardrails', '24/7 incident standby'],
  },
};

const DEFAULT_META = {
  sla: '4h',
  basePrice: 195,
  roi: 'Predictable engineering execution with 30-day money-back guarantee',
  deliverables: ['Technical discovery audit', 'Staging-verified deployment', 'Post-launch runbook'],
};

export const SERVICES_CATALOG: ServiceItem[] = (rawServices as RawServiceEntry[]).map((entry, idx) => {
  const meta = CATEGORY_META[entry.category] || DEFAULT_META;
  const cleanUrl = entry.url.replace(/^\/?wp-support\//, '');
  const id =
    cleanUrl.replace(/^services\/(catalog\/)?/, '').replace(/\.html$/, '') || `service-${idx}`;

  return {
    id,
    name: entry.name,
    category: entry.category,
    legacyUrl: cleanUrl,
    slaTarget: meta.sla,
    startingPriceUsd: meta.basePrice,
    roiHighlight: meta.roi,
    deliverables: meta.deliverables,
  };
});

export const SERVICE_CATEGORIES: string[] = Array.from(
  new Set(SERVICES_CATALOG.map((s) => s.category)),
);

export const AI_DIRECTORY_TOOLS: AiDirectoryTool[] = aiToolsJson as AiDirectoryTool[];
export const HELP_ARTICLES: HelpArticle[] = helpArticlesJson as HelpArticle[];

export const AD_CAMPAIGNS: AdCampaignPage[] = [
  {
    slug: 'emergency-wordpress-support',
    eyebrow: 'Emergency WordPress Recovery',
    headline: 'WordPress site down or hacked? Fixed in minutes, not days.',
    lead: 'We isolate broken cores, strip injected backdoors, repair WooCommerce checkouts, and harden your server on infrastructure you own—starting at $29/30-min with written root-cause notes.',
    imagePath: adEmergencyImg,
    imageAlt: 'Server rack diagnostic unit representing RelyStack emergency WordPress recovery',
    slaCommitment: '≤ 12 min median triage · 30-day guarantee',
    roiMetric: 'From $29 / 30-min · Stops lost revenue fast',
    roiContext: 'Protects active ad spend, restores checkout availability, and resolves Google Safe Browsing warnings.',
    startingPrice: '$29 / 30-min or $49 / hr',
    diagnosticsChecklist: [
      'HTTP 500 / White Screen of Death PHP fatal trace isolation',
      'wp-includes & mu-plugins malware backdoor checksum scan',
      'Database wp_options autoload bloat & rogue admin user purge',
      'Cloudflare WAF rules, XML-RPC lockdown, and file-mod hardening',
    ],
    deliverables: [
      'Clean core/plugin checksum verification report',
      'Restored checkout, forms, and transactional SMTP mail',
      'Google Search Console blacklist re-review filing (if flagged)',
      '30-day money-back & post-incident regression warranty',
    ],
    faq: [
      {
        q: 'How quickly can an engineer start fixing my site?',
        a: 'Median first response is under 12 minutes 24/7. You can start immediately at $29 for a 30-minute fix or message us on Microsoft Teams.',
      },
      {
        q: 'Will my Google Ads keep working during recovery?',
        a: 'Yes. We preserve all active landing URLs, UTM/GCLID parameters, and conversion tags while restoring uptime.',
      },
    ],
  },
  {
    slug: 'woocommerce-optimization',
    eyebrow: 'WooCommerce Revenue & Speed',
    headline: 'Turn slow WooCommerce checkouts into fast, reliable revenue.',
    lead: 'We eliminate cart-fragment bottlenecks, enable High-Performance Order Storage (HPOS) and Redis object caching, tune MySQL indexes, and pass Core Web Vitals without breaking payment webhooks.',
    imagePath: adWooCommerceImg,
    imageAlt: 'Clean WooCommerce engineering workstation showing conversion telemetry',
    slaCommitment: 'Sub-800ms cart/checkout · Zero lost webhooks',
    roiMetric: '+24% checkout completion in 30 days',
    roiContext: 'Stores migrating from legacy wp_postmeta order queries to HPOS + Redis cut server CPU by 58% during traffic spikes.',
    startingPrice: '$49/hr or $499/yr Silver Plan',
    diagnosticsChecklist: [
      'WooCommerce HPOS compatibility audit across custom extensions',
      'wc-ajax=get_refreshed_fragments & admin-ajax bottleneck profiling',
      'Stripe, PayPal, and Coinbase webhook retry & idempotency audit',
      'Mobile LCP, INP, and CLS remediation across PDP & Cart templates',
    ],
    deliverables: [
      'Production HPOS migration with dual-sync verification',
      'Persistent Redis object cache + page cache bypass rules for cart',
      'Before/After GTmetrix, CrUX, and query-time benchmark sheet',
    ],
    faq: [
      {
        q: 'Will HPOS migration break our ERP or shipping plugins?',
        a: 'We audit every plugin against WooCommerce OrderUtil APIs in staging first and write compatibility shims where needed.',
      },
      {
        q: 'How fast do we see checkout latency improvements?',
        a: 'Most stores drop from 2.4s–4.8s cart response down to 320ms–650ms within the first 72 hours.',
      },
    ],
  },
  {
    slug: 'wordpress-automation',
    eyebrow: 'n8n & CRM Automation',
    headline: 'Replace brittle Zapier bills with self-hosted n8n automation.',
    lead: 'We architect Dockerized n8n pipelines bridging WordPress forms, HubSpot, Salesforce, SFMC, Pardot, Braze, and WhatsApp—with retry queues and zero per-task SaaS lock-in.',
    imagePath: adAiAutomationImg,
    imageAlt: 'Isometric modular automation architecture connecting CRM and WordPress pipelines',
    slaCommitment: '99.95% webhook delivery · Zero per-task tax',
    roiMetric: '72% lower automation cost annually',
    roiContext: 'Organizations running 100k+ monthly tasks replace $600+/mo SaaS tiers with a private Docker host you own.',
    startingPrice: '$195 Basic or $870/yr Gold Plan',
    diagnosticsChecklist: [
      'Audit existing Zapier/Make zaps and webhook failure logs',
      'Normalize First Name, Last Name, Phone, Email, and UTM attribution',
      'Configure idempotent CRM upserts (HubSpot, Salesforce, SFMC, Zoho)',
      'Add encrypted credential vaults and Slack/Teams alert webhooks',
    ],
    deliverables: [
      'Docker Compose + Traefik SSL n8n stack on your VPS/cloud',
      'Error-workflow retry queues with zero silent lead drops',
      'Full workflow JSON export + team handoff documentation',
    ],
    faq: [
      {
        q: 'Do we own the automation server and workflows?',
        a: '100%. Everything runs on infrastructure you control, with versioned JSON backups in your repository.',
      },
      {
        q: 'Can it preserve ad click attribution (GCLID/UTMs)?',
        a: 'Yes—every lead payload retains firstName, lastName, phone, email, and full click attribution end-to-end.',
      },
    ],
  },
  {
    slug: 'ai-agent-support',
    eyebrow: 'Private Agentic AI & RAG',
    headline: 'Private AI agents grounded in your own docs and runbooks.',
    lead: 'Deploy LibreChat, Chroma vector retrieval, and WordPress MCP bridges on infrastructure you control—complete with inline citations and human approval gates before publishing.',
    imagePath: heroEngineeringImg,
    imageAlt: 'RelyStack engineers designing private retrieval-augmented AI systems',
    slaCommitment: 'Zero public training leak · Human review gates',
    roiMetric: '54% Tier-1 support ticket deflection',
    roiContext: 'Customer-facing assistants answer accurately from verified runbooks and escalate edge cases with full context.',
    startingPrice: '$499/yr Silver or $2,849 Platinum',
    diagnosticsChecklist: [
      'Knowledge-base chunking & Chroma pgvector/embedding setup',
      'Role-scoped WordPress MCP read/draft permissions',
      'Hallucination & prompt-injection boundary testing',
      'Customer PII redaction before model inference',
    ],
    deliverables: [
      'Private RAG & MCP server deployment with audit logging',
      'Citation-enforced support widget & internal ops console',
      'Evaluation test suite covering your top 50 customer questions',
    ],
    faq: [
      {
        q: 'Can the AI edit live WordPress pages autonomously?',
        a: 'Only if you explicitly allow draft creation—all production writes pass through a mandatory human review gate.',
      },
      {
        q: 'Does customer PII stay private?',
        a: 'Yes. We strip or isolate PII and run retrieval against your private vector store.',
      },
    ],
  },
];

export const LANDING_PAGES: LandingPageVertical[] = [
  {
    slug: 'wordpress-maintenance-plans',
    title: 'WordPress Care Plans That Actually Prevent Issues',
    metaDescription:
      'Proactive WordPress maintenance with staging-tested updates, auto-rollback, daily verified offsite backups, and 30-minute SLA response.',
    headline: 'WordPress Care Plans That Actually Prevent Issues',
    lead: 'Core and plugin updates with visual regression checks, security hardening, uptime monitoring, and verified backup test restores—all on infrastructure you own.',
    targetAudience: 'Growing businesses & agencies running mission-critical WordPress sites',
    slaTarget: 'From $195/6mo · ≤ 30 min SLA',
    beforeMetric: '4.2 hrs/mo emergency firefighting',
    afterMetric: '0 unscheduled plugin outages',
    roiOutcome: 'Saves 50+ engineering hours/year and eliminates surprise rebuild invoices.',
    deliverables: [
      'Weekly staging-tested core, theme & plugin updates',
      'Daily encrypted offsite backups with monthly test restore',
      '24/7 synthetic checkout & form uptime probing',
      'Monthly written performance, security & Core Web Vitals audit',
    ],
    complianceStandards: ['GDPR Consent Ready', '30-Day Money-Back Guarantee', 'Zero Vendor Lock-in'],
  },
  {
    slug: 'emergency-wordpress-fix',
    title: 'WordPress Site Down or Hacked? First Response in Under 30 Minutes',
    metaDescription:
      'Immediate WordPress malware cleanup, HTTP 500 error recovery, database repair, and post-incident server hardening starting at $29.',
    headline: 'WordPress Site Down or Hacked? First Response in Under 30 Minutes',
    lead: 'Rapid malware removal, core file integrity restoration, vulnerability patching, and post-incident hardening with full root-cause documentation.',
    targetAudience: 'Site owners facing active outages, redirects, or Google blacklists',
    slaTarget: '$29 / 30-min · ≤ 12 min median triage',
    beforeMetric: 'Site offline / HTTP 500 / Spam redirects',
    afterMetric: 'Clean core + hardened WAF in < 2 hrs',
    roiOutcome: 'Protects paid ad ROI and restores organic search trust immediately.',
    deliverables: [
      'Full filesystem diff against official WP.org checksums',
      'Rogue cron, admin user & obfuscated PHP removal',
      'Credential rotation & security header enforcement',
    ],
    complianceStandards: ['OWASP Top 10 Hardening', 'Zero-Trust Access', 'Post-Incident Report'],
  },
  {
    slug: 'wordpress-speed-optimization',
    title: 'Guaranteed 90+ PageSpeed & Sub-Second Load Times',
    metaDescription:
      'Core Web Vitals engineering for WordPress and WooCommerce: LCP under 1.8s, INP under 120ms, zero CLS, Redis caching, and SQL query tuning.',
    headline: 'Guaranteed 90+ PageSpeed & Sub-Second Load Times',
    lead: 'Eliminate render-blocking CSS/JS bloat, tune slow autoload queries, implement critical CSS, and configure edge caching without breaking visual layout.',
    targetAudience: 'Marketing & e-commerce teams losing conversions to slow mobile load times',
    slaTarget: '90+ Mobile PSI · LCP < 1.8s · CLS 0.00',
    beforeMetric: 'LCP 4.6s · Heavy blocking stylesheets',
    afterMetric: 'LCP 1.1s · Unified purged bundle',
    roiOutcome: '+19% organic landing conversion rate & lower CPC quality-score drag.',
    deliverables: [
      'Render-blocking asset audit & bundle consolidation',
      'MySQL autoload & transient cleanup',
      'Explicit image dimensions, AVIF/WebP & font-display swap',
    ],
    complianceStandards: ['Core Web Vitals 2026', 'Zero Layout Shift', 'CDN Edge Cache'],
  },
  {
    slug: 'hpos-migration',
    title: 'WooCommerce HPOS Migration Without Breaking Plugins or Orders',
    metaDescription:
      'Zero-downtime migration from legacy wp_posts order storage to WooCommerce High-Performance Order Storage (HPOS) with full compatibility testing.',
    headline: 'Your Orders Are Still Saved to a Table WooCommerce Deprecated in 2023',
    lead: 'Upgrade safely to WooCommerce High-Performance Order Storage (HPOS) with custom order meta verification, plugin patching, and live sync validation.',
    targetAudience: 'WooCommerce stores processing 500+ monthly orders experiencing admin slowdowns',
    slaTarget: 'Zero lost orders · 5x faster order search',
    beforeMetric: 'wp_postmeta table locks during peak checkout',
    afterMetric: 'Dedicated indexed HPOS order tables',
    roiOutcome: '58% lower database CPU during flash sales and instant WP-Admin order filtering.',
    deliverables: [
      'Full plugin & custom snippet HPOS compatibility matrix',
      'Staged order backfill & parity checksum verification',
      'Rollback-safe production cutover window',
    ],
    complianceStandards: ['PCI-Safe Checkout', 'Zero Data Loss', 'Webhook Verification'],
  },
  {
    slug: 'ai-search-optimization-geo',
    title: 'Generative Engine Optimization (GEO): Get Cited by ChatGPT & Perplexity',
    metaDescription:
      'Structure your WordPress site with Schema.org entities, llms.txt feeds, and verifiable technical authority to earn citations in AI answer engines.',
    headline: 'Get Cited by ChatGPT, Perplexity & Gemini, Not Just Ranked',
    lead: 'Entity authority engineering, machine-readable Schema.org graphs, llms.txt endpoints, and citation telemetry running natively on your own domain.',
    targetAudience: 'B2B brands & SaaS teams capturing high-intent AI discovery traffic',
    slaTarget: 'Full entity graph + llms.txt in 10 days',
    beforeMetric: 'Invisible in AI answer citations',
    afterMetric: 'Structured entity & citation telemetry',
    roiOutcome: 'Captures high-converting research buyers before they ever click traditional SERPs.',
    deliverables: [
      'JSON-LD Organization, Service & FAQPage graph',
      'Curated llms.txt & clean markdown documentation feeds',
      'AI crawler access & citation benchmarking',
    ],
    complianceStandards: ['Schema.org 2026', 'Robots/AI Policy', 'Canonical Integrity'],
  },
  {
    slug: 'wordpress-mcp-claude-integration',
    title: 'Connect WordPress to Claude & AI Agents via MCP',
    metaDescription:
      'Deploy a secure, auditable Model Context Protocol (MCP) bridge for WordPress with read/query tools, draft staging, and mandatory human approval.',
    headline: 'Connect WordPress to Claude via MCP — Secure, Auditable, Reversible',
    lead: 'Give AI engineering assistants structured read access to posts, WooCommerce metrics, and schema while enforcing strict human review gates on every write.',
    targetAudience: 'Content ops & engineering teams automating multi-site publishing safely',
    slaTarget: 'Scoped OAuth/token guardrails · Full audit logs',
    beforeMetric: 'Manual copy-paste publishing across CMS tabs',
    afterMetric: 'Audited MCP draft & metadata workflows',
    roiOutcome: '3x faster editorial & catalog updates with zero accidental live overwrites.',
    deliverables: [
      'Containerized WordPress MCP connector',
      'Role-based capability allowlists & draft-only write locks',
      'Full action log & 1-click revision rollback',
    ],
    complianceStandards: ['Least-Privilege Scopes', 'Human-in-the-Loop', 'Immutable Logs'],
  },
  {
    slug: 'eaa-accessibility',
    title: 'European Accessibility Act (EAA) & WCAG 2.1 AA Compliance',
    metaDescription:
      'Full WCAG 2.1 AA / EN 301 549 audit, keyboard navigation, ARIA remediation, contrast fixes, and compliance statement for WordPress sites.',
    headline: 'The European Accessibility Act Is Enforced. Is Your Site Compliant?',
    lead: 'Code-level WCAG 2.1 AA and EN 301 549 remediation across templates, forms, focus rings, contrast ratios, and screen-reader landmarks.',
    targetAudience: 'EU-serving e-commerce, SaaS, and higher-ed web properties',
    slaTarget: 'WCAG 2.1 AA pass · Verified axe-core 0 critical',
    beforeMetric: 'Missing labels, trapped focus & low contrast',
    afterMetric: 'Keyboard-complete AA compliance & statement',
    roiOutcome: 'Avoids regulatory fines up to €100k+ while improving checkout usability for all visitors.',
    deliverables: [
      'Automated + manual screen-reader (NVDA/VoiceOver) audit',
      'Accessible form labels, skip links & contrast token fixes',
      'Published Accessibility Statement & monitoring schedule',
    ],
    complianceStandards: ['WCAG 2.1 AA', 'EN 301 549', 'EAA 2025/2026'],
  },
  {
    slug: 'drupal-security-eol',
    title: 'Drupal 10 End-of-Life Security & Migration to WordPress or Drupal 11',
    metaDescription:
      'Upgrade before Drupal 10 loses security support on December 9, 2026: module audits, custom code refactoring, or clean WordPress migration.',
    headline: 'Drupal 10 Loses Security Support on December 9, 2026',
    lead: 'Zero-downtime Drupal 10 → 11 upgrades, custom module refactoring, or structured content migration to modern WordPress block architecture.',
    targetAudience: 'Institutions, associations, and enterprises still running legacy Drupal stacks',
    slaTarget: 'Complete migration roadmap in 5 business days',
    beforeMetric: 'Unsupported EOL modules & security exposure',
    afterMetric: 'Supported LTS core + automated security patches',
    roiOutcome: 'Cuts ongoing CMS maintenance overhead by 40% while eliminating EOL compliance risk.',
    deliverables: [
      'Contrib & custom module deprecation audit',
      'URL redirect map preserving 100% of SEO equity',
      'Staged migration & regression test suite',
    ],
    complianceStandards: ['Zero SEO Loss', 'Security Advisory SLA', 'Clean Content Schema'],
  },
  {
    slug: 'higher-ed-enterprise-it',
    title: 'Higher-Ed & Enterprise Multisite Managed Services',
    metaDescription:
      '24/7 multisite WordPress governance, FERPA/HIPAA/PCI security controls, CI/CD release pipelines, and dedicated engineering SLAs for universities.',
    headline: 'Enterprise IT & Higher Ed — Managed Services That Scale',
    lead: 'Multisite network governance, SSO/SAML integration, zero-downtime deployment pipelines, and 24/7 NOC/SOC incident coverage for 200+ institutional sites.',
    targetAudience: 'Universities, multi-campus networks, and regulated healthcare/enterprise IT',
    slaTarget: '15-min NOC escalation · 99.99% uptime SLA',
    beforeMetric: 'Fragmented department sites & unpatched plugins',
    afterMetric: 'Centralized CI/CD governance & 24/7 standby',
    roiOutcome: 'Protects institutional reputation across 200+ properties under a single predictable SLA.',
    deliverables: [
      'Centralized multisite security & plugin allowlist policy',
      'Automated staging -> production deployment pipelines',
      'Quarterly executive SLA & compliance reporting',
    ],
    complianceStandards: ['FERPA / WCAG AA', 'SSO / SAML', '24/7 NOC Coverage'],
  },
];

export const MANAGED_N8N_TIERS: ManagedN8nTier[] = [
  {
    id: 'n8n-managed-starter',
    name: 'Managed n8n Starter Hosting',
    priceLabel: '$99',
    periodLabel: 'per month · Unlimited workflows',
    summary: 'Dedicated Dockerized n8n instance on private VPS with Traefik SSL, daily PostgreSQL backups, and 24/7 uptime monitoring.',
    specs: [
      'Private Dockerized n8n + PostgreSQL + SSL',
      'Zero per-task SaaS fees (run 100k+ executions/mo)',
      'Automated daily encrypted volume backups',
      'Credential encryption & webhook rate limiting',
    ],
  },
  {
    id: 'n8n-managed-growth',
    name: 'Managed n8n Growth & Workflows',
    priceLabel: '$249',
    periodLabel: 'per month · 4 custom workflows/mo',
    featured: true,
    summary: 'Full managed n8n hosting plus continuous engineering: we build, debug, and monitor your WordPress, CRM, and WhatsApp pipelines.',
    specs: [
      'Everything in Starter + Redis queue worker scaling',
      'Up to 4 new custom CRM/WhatsApp/WordPress workflows/mo',
      'Dead-letter error workflows & instant Teams alerts',
      'Cookie, UTM & GCLID attribution normalization',
    ],
  },
  {
    id: 'n8n-managed-enterprise',
    name: 'Enterprise n8n Cluster & Agent Ops',
    priceLabel: '$499',
    periodLabel: 'per month · Multi-worker SLA',
    summary: 'High-availability multi-worker n8n cluster with dedicated queue workers, SFMC/Pardot/Braze bridges, and 15-minute incident SLA.',
    specs: [
      'Multi-worker Redis + PostgreSQL HA deployment',
      'SFMC, Salesforce Data Cloud, Pardot & Braze connectors',
      'Unlimited workflow updates & staging CI/CD',
      '15-minute emergency incident triage 24/7',
    ],
  },
];

export const BUSINESS_AGENT_OFFERS: BusinessAgentOffer[] = [
  {
    id: 'marketing-agent',
    category: 'Marketing',
    name: 'Autonomous Marketing Agent',
    priceLabel: '$195/mo',
    roiMetric: '3.4x campaign output · Zero ad-spend waste',
    summary:
      'Researches high-intent keywords, drafts SEO/GEO landing pages and email sequences, tracks UTM/GCLID cookie attribution, and prepares campaign assets with human sign-off.',
    tasks: [
      'SEO & Generative Engine Optimization (GEO) article + Schema.org packs',
      'Automated email, SMS & Braze/SFMC/HubSpot lifecycle campaign drafts',
      'Landing page conversion & ad UTM parameter consistency checks',
      'Weekly competitor content & search citation briefs',
    ],
    integrations: ['WordPress', 'HubSpot', 'SFMC', 'Braze', 'Pardot'],
  },
  {
    id: 'sales-agent',
    category: 'Sales',
    name: 'Autonomous Sales & Lead Qualification Agent',
    priceLabel: '$249/mo',
    roiMetric: '< 45s speed-to-lead · +38% booked calls',
    summary:
      'Captures visitor First Name, Last Name, Phone, and Email from forms/cookies, scores buyer intent, sends personalized outreach via Email or WhatsApp API, and syncs CRMs automatically.',
    tasks: [
      'Instant inbound lead qualification & company enrichment',
      'Personalized follow-up drafts via Gmail, SMTP & WhatsApp Evolution API',
      'Bidirectional CRM sync (HubSpot, Salesforce, Zoho, Freshsales)',
      'Automated Teams booking alerts when high-value prospects reply',
    ],
    integrations: ['WhatsApp API', 'Salesforce', 'HubSpot', 'Zoho', 'Teams'],
  },
  {
    id: 'website-audit-agent',
    category: 'Website Audit',
    name: '24/7 Website Audit & QA Agent',
    priceLabel: '$149/mo',
    roiMetric: 'Catches broken links, CSP & speed drops before customers do',
    summary:
      'Continuously crawls every URL across your site to detect broken links, missing image dimensions, CSP blocks, Core Web Vitals regressions, SEO gaps, and WCAG accessibility errors.',
    tasks: [
      'Scheduled multi-page crawl for 404s, broken images & redirect loops',
      'Core Web Vitals (LCP, INP, CLS) & render-blocking CSS/JS detection',
      'Security header, SSL expiry, malware checksum & mixed-content scans',
      'WCAG 2.1 AA / EAA form label & contrast regression alerts',
    ],
    integrations: ['WordPress', 'WooCommerce', 'Lighthouse', 'CSP/WAF', 'Teams'],
  },
  {
    id: 'website-ops-agent',
    category: 'Website Operations',
    name: 'Autonomous Website Operations Agent',
    priceLabel: '$299/mo',
    roiMetric: '15+ engineering hrs saved/wk · Zero manual firefighting',
    summary:
      'Handles daily website operations: staging-first core/plugin update dry runs, backup restore tests, Redis/MySQL bloat cleanup, ticket triage, and WooCommerce order-sync monitoring.',
    tasks: [
      'Staging-first plugin/theme update testing with visual diff verification',
      'Automated database autoload cleanup & Redis cache warm-up',
      'Tier-1 customer ticket classification grounded in your runbooks (RAG)',
      'WordPress MCP draft creation & rollback-safe deployment gates',
    ],
    integrations: ['WP-CLI', 'WordPress MCP', 'WooCommerce HPOS', 'Docker', 'Chroma RAG'],
  },
];

