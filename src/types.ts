export type AppPage =
  | 'home'
  | 'services'
  | 'n8n'
  | 'agentic-ai'
  | 'ai-directory'
  | 'help-articles'
  | 'pricing'
  | 'contact'
  | 'ads'
  | 'lp'
  | 'legal'
  | 'track-ticket'
  | 'about';

export type ConsentStatus = 'pending' | 'accepted' | 'rejected';

export type ProfileSource =
  | 'cookie'
  | 'session'
  | 'local'
  | 'autofill'
  | 'form'
  | 'encrypted_session'
  | 'extension'
  | 'url_param';

export interface AttributionData {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_term?: string;
  utm_content?: string;
  gclid?: string;
  landing_path?: string;
}

export interface FieldProvenance {
  firstName?: ProfileSource;
  lastName?: ProfileSource;
  email?: ProfileSource;
  phone?: ProfileSource;
  company?: ProfileSource;
  websiteUrl?: ProfileSource;
}

export interface VisitorProfile {
  visitorId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  consentStatus: ConsentStatus;
  sources: ProfileSource[];
  fieldProvenance: FieldProvenance;
  attribution: AttributionData;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  legacyUrl: string;
  slaTarget: string;
  startingPriceUsd: number;
  roiHighlight: string;
  deliverables: string[];
}

export interface BusinessAgentOffer {
  id: string;
  category: 'Marketing' | 'Sales' | 'Website Audit' | 'Website Operations';
  name: string;
  priceLabel: string;
  roiMetric: string;
  summary: string;
  tasks: string[];
  integrations: string[];
}

export interface ManagedN8nTier {
  id: string;
  name: string;
  priceLabel: string;
  periodLabel: string;
  featured?: boolean;
  summary: string;
  specs: string[];
}

export interface AdCampaignPage {
  slug: string;
  eyebrow: string;
  headline: string;
  lead: string;
  imagePath: string;
  imageAlt: string;
  slaCommitment: string;
  roiMetric: string;
  roiContext: string;
  startingPrice: string;
  diagnosticsChecklist: string[];
  deliverables: string[];
  faq: { q: string; a: string }[];
}

export interface LandingPageVertical {
  slug: string;
  title: string;
  metaDescription: string;
  headline: string;
  lead: string;
  targetAudience: string;
  slaTarget: string;
  beforeMetric: string;
  afterMetric: string;
  roiOutcome: string;
  deliverables: string[];
  complianceStandards: string[];
}

export interface PricingPlan {
  id: string;
  group: 'payg' | 'subscription' | 'enterprise' | 'development';
  name: string;
  priceLabel: string;
  periodLabel: string;
  effectiveRate: string;
  featured?: boolean;
  summary: string;
  features: string[];
  amountUsd: number;
}

export interface AiDirectoryTool {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  task_category: string;
  tags: string[];
  pricing_type: string;
  free_tier_details: string;
  url: string;
  saves_count: number;
  featured: boolean;
  prompt: string;
}

export interface HelpArticle {
  slug: string;
  title: string;
  desc: string;
}

export interface SlaQuote {
  id: string;
  stackType: 'wordpress' | 'woocommerce' | 'multisite' | 'automation_ai';
  siteCount: number;
  slaTier: '4h' | '30m' | '15m';
  addOns: string[];
  estimatedMonthlyUsd: number;
  projectedAnnualSavingsUsd: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  websiteUrl: string;
  serviceName: string;
  slaTier: '4h' | '30m' | '15m';
  priority: 'standard' | 'high' | 'emergency';
  issueSummary: string;
  status: 'open' | 'in_progress' | 'resolved';
  estimatedMonthlyUsd?: number;
  attribution?: AttributionData;
  createdAt: string;
  updatedAt: string;
}
