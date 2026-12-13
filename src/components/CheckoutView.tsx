import { FormEvent, useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Link2,
  Lock,
  Mail,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { useProfile } from '../context/ProfileContext';
import {
  BUSINESS_AGENT_OFFERS,
  CONTACT_EMAIL,
  MANAGED_N8N_TIERS,
  PRICING_PLANS,
  TEAMS_CHAT_URL,
} from '../data/relystackData';
import { AppPage, PaymentLinkRecord } from '../types';
import { apiRequest } from '../utils/apiClient';
import { resolveAppAsset } from '../utils/urlRouter';
import { HeroCanvas } from './HeroCanvas';
import { RocketLaunchBanner } from './RocketLaunchBanner';

interface CheckoutViewProps {
  initialSlug?: string;
  onNavigate: (page: AppPage, slug?: string) => void;
}

const CHECKOUT_OFFERS = [
  ...PRICING_PLANS.map((p) => ({
    id: p.id,
    label: `${p.name} (${p.priceLabel})`,
    amountUsd: p.amountUsd,
  })),
  ...MANAGED_N8N_TIERS.map((n) => ({
    id: n.id,
    label: `${n.name} (${n.priceLabel}/mo)`,
    amountUsd: n.id.includes('starter') ? 99 : n.id.includes('growth') ? 249 : 499,
  })),
  ...BUSINESS_AGENT_OFFERS.map((a) => ({
    id: a.id,
    label: `${a.name} (${a.priceLabel})`,
    amountUsd: a.id.includes('marketing')
      ? 195
      : a.id.includes('sales')
        ? 249
        : a.id.includes('audit')
          ? 149
          : 299,
  })),
];

type CryptoSymbol = 'USDC' | 'USDT' | 'ETH' | 'BTC';

export function CheckoutView({ initialSlug, onNavigate }: CheckoutViewProps) {
  const { profile, tickets, updateProfile, submitTicket } = useProfile();

  const [customInvoice, setCustomInvoice] = useState<{
    token?: string;
    amountUsd: number;
    description: string;
    ticketId?: string;
  } | null>(null);

  const [selectedOfferId, setSelectedOfferId] = useState<string>(() => {
    const matched = CHECKOUT_OFFERS.find((o) => o.id === initialSlug);
    return matched ? matched.id : 'quick-fix-30m';
  });
  const [customAmountInput, setCustomAmountInput] = useState<string>('');

  const [ticketRef, setTicketRef] = useState(
    initialSlug?.startsWith('TPM-') ? initialSlug : tickets[0]?.id || '',
  );
  const [method, setMethod] = useState<'paypal' | 'crypto'>('paypal');
  const [cryptoAsset, setCryptoAsset] = useState<CryptoSymbol>('USDC');
  const [cryptoRates, setCryptoRates] = useState<Record<CryptoSymbol, number>>({
    USDC: 1,
    USDT: 1,
    ETH: 3200,
    BTC: 94000,
  });
  const [countdownSec, setCountdownSec] = useState(900);

  const [firstName, setFirstName] = useState(profile.firstName || '');
  const [lastName, setLastName] = useState(profile.lastName || '');
  const [email, setEmail] = useState(profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [websiteUrl, setWebsiteUrl] = useState(profile.websiteUrl || '');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [capturing, setCapturing] = useState(false);
  const [capturedDone, setCapturedDone] = useState(false);

  const [shareLinkBusy, setShareLinkBusy] = useState(false);
  const [generatedShareLink, setGeneratedShareLink] = useState<PaymentLinkRecord | null>(null);

  const [orderResult, setOrderResult] = useState<{
    orderId: string;
    code?: string;
    ticketId: string;
    amountUsd: number;
    approvalUrl: string;
    coinbaseUrl?: string;
    provider?: string;
    method: 'paypal' | 'crypto';
  } | null>(null);

  // Resolve incoming ?pay=, ?amount=, or ?ticket= payment link URL params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const payToken = sp.get('pay');
    const urlAmt = Number(sp.get('amount') || 0);
    const urlTicket = sp.get('ticket');

    if (urlTicket) setTicketRef(urlTicket);
    if (urlAmt > 0 && Number.isFinite(urlAmt)) {
      setCustomAmountInput(String(urlAmt));
    }

    if (payToken) {
      apiRequest<{ ok?: boolean; link?: PaymentLinkRecord }>(
        `/api/payments/link/${encodeURIComponent(payToken)}`,
      ).then((res) => {
        if (res.ok && res.data?.link) {
          const lnk = res.data.link;
          setCustomInvoice({
            token: lnk.token,
            amountUsd: lnk.amountUsd,
            description: lnk.description,
            ticketId: lnk.ticketId,
          });
          setCustomAmountInput(String(lnk.amountUsd));
          if (lnk.ticketId) setTicketRef(lnk.ticketId);
          if (lnk.email && !email) setEmail(lnk.email);
          if (lnk.recipientName && !firstName) setFirstName(lnk.recipientName);
          if (lnk.method === 'coinbase') setMethod('crypto');
          setNotes(lnk.description);
        }
      });
    }
  }, [email, firstName]);

  useEffect(() => {
    if (!initialSlug) return;
    if (initialSlug.startsWith('TPM-')) {
      setTicketRef(initialSlug);
      return;
    }
    const matched = CHECKOUT_OFFERS.find((o) => o.id === initialSlug);
    if (matched) {
      setSelectedOfferId(matched.id);
      setCustomAmountInput('');
      setCustomInvoice(null);
    }
  }, [initialSlug]);

  useEffect(() => {
    if (profile.firstName && !firstName) setFirstName(profile.firstName);
    if (profile.lastName && !lastName) setLastName(profile.lastName);
    if (profile.email && !email) setEmail(profile.email);
    if (profile.phone && !phone) setPhone(profile.phone);
    if (profile.websiteUrl && !websiteUrl) setWebsiteUrl(profile.websiteUrl);
  }, [profile, firstName, lastName, email, phone, websiteUrl]);

  useEffect(() => {
    if (method !== 'crypto') return;
    fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=usd-coin,tether,ethereum,bitcoin&vs_currencies=usd',
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j) return;
        setCryptoRates({
          USDC: j['usd-coin']?.usd || 1,
          USDT: j.tether?.usd || 1,
          ETH: j.ethereum?.usd || 3200,
          BTC: j.bitcoin?.usd || 94000,
        });
      })
      .catch(() => {});
  }, [method]);

  useEffect(() => {
    if (method !== 'crypto') return;
    const t = window.setInterval(() => {
      setCountdownSec((s) => (s <= 1 ? 900 : s - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [method]);

  const activeOffer =
    CHECKOUT_OFFERS.find((o) => o.id === selectedOfferId) || CHECKOUT_OFFERS[0];
  const parsedCustomAmt = Number(customAmountInput);
  const amountUsd =
    Number.isFinite(parsedCustomAmt) && parsedCustomAmt > 0
      ? Math.round(parsedCustomAmt)
      : customInvoice?.amountUsd || activeOffer.amountUsd;
  const effectiveLabel = customInvoice?.description || activeOffer.label;

  const cryptoAmount = (amountUsd / (cryptoRates[cryptoAsset] || 1)).toFixed(
    cryptoAsset === 'USDC' || cryptoAsset === 'USDT' ? 2 : 6,
  );

  const copyValue = (key: string, text: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  const handleGenerateShareLink = async () => {
    setShareLinkBusy(true);
    const res = await apiRequest<{ ok?: boolean; link?: PaymentLinkRecord }>(
      '/api/payments/share-link',
      {
        method: 'POST',
        body: {
          amountUsd,
          description: notes.trim() || effectiveLabel,
          ticketId: ticketRef.trim() || undefined,
          email: email.trim() || undefined,
          recipientName: firstName.trim() || undefined,
          method: method === 'crypto' ? 'coinbase' : 'both',
        },
      },
    );
    if (res.ok && res.data?.link) {
      setGeneratedShareLink(res.data.link);
    }
    setShareLinkBusy(false);
  };

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!firstName.trim() || !email.trim()) {
      setErrorMsg('First name and billing email are required.');
      return;
    }
    setSubmitting(true);

    await updateProfile({ firstName, lastName, email, phone, websiteUrl }, 'form');

    let activeTicketId = ticketRef.trim();
    if (!activeTicketId) {
      const created = await submitTicket({
        firstName,
        lastName,
        email,
        phone,
        company: profile.company || '',
        websiteUrl,
        serviceName: effectiveLabel,
        slaTier: amountUsd >= 499 ? '15m' : '30m',
        priority: amountUsd <= 49 ? 'emergency' : 'high',
        issueSummary:
          notes.trim() ||
          `Checkout order initiated for ${effectiveLabel} (${method === 'crypto' ? `Coinbase ${cryptoAsset}` : 'PayPal'}).`,
        estimatedMonthlyUsd: amountUsd,
      });
      activeTicketId = created.id;
    }

    await apiRequest('/api/leads/intake', {
      method: 'POST',
      body: {
        firstName,
        lastName,
        email,
        phone,
        websiteUrl,
        serviceName: effectiveLabel,
        packageName: activeOffer.id,
        estimatedAmountUsd: amountUsd,
        notes: `Checkout payment via ${method} · Ticket ${activeTicketId}`,
      },
    });

    if (method === 'paypal') {
      const ppRes = await apiRequest<{
        orderId?: string;
        approvalUrl?: string;
        provider?: string;
      }>('/api/paypal/orders', {
        method: 'POST',
        body: {
          amountUsd,
          description: effectiveLabel,
          ticketId: activeTicketId,
          email,
        },
      });

      const orderId =
        ppRes.data?.orderId || `PP-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const approvalUrl =
        ppRes.data?.approvalUrl ||
        `https://www.paypal.com/paypalme/RelyStackSupport/${amountUsd}USD`;

      setOrderResult({
        orderId,
        ticketId: activeTicketId,
        amountUsd,
        approvalUrl,
        provider: ppRes.data?.provider || 'paypal',
        method: 'paypal',
      });
    } else {
      const cbRes = await apiRequest<{
        chargeId?: string;
        code?: string;
        hostedUrl?: string;
        provider?: string;
      }>('/api/coinbase/charges', {
        method: 'POST',
        body: {
          amountUsd,
          asset: cryptoAsset,
          description: effectiveLabel,
          ticketId: activeTicketId,
          email,
        },
      });

      const orderId =
        cbRes.data?.chargeId || `CB-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      const coinbaseUrl =
        cbRes.data?.hostedUrl ||
        `${window.location.origin}/checkout/ticket.html?amount=${amountUsd}&ticket=${encodeURIComponent(activeTicketId)}`;

      setOrderResult({
        orderId,
        code: cbRes.data?.code,
        ticketId: activeTicketId,
        amountUsd,
        approvalUrl: `https://www.paypal.com/paypalme/RelyStackSupport/${amountUsd}USD`,
        coinbaseUrl,
        provider: cbRes.data?.provider || 'coinbase-commerce',
        method: 'crypto',
      });
    }

    setSubmitting(false);
  };

  const [captureVerified, setCaptureVerified] = useState(false);

  const handleCaptureOrder = async () => {
    if (!orderResult) return;
    setCapturing(true);
    const res = await apiRequest<{ ok?: boolean; verified?: boolean; status?: string }>(
      `/api/paypal/orders/${encodeURIComponent(orderResult.orderId)}/capture`,
      {
        method: 'POST',
        body: {
          ticketId: orderResult.ticketId,
          amountUsd: orderResult.amountUsd,
        },
      },
    );
    if (res.ok) {
      setCapturedDone(true);
      setCaptureVerified(Boolean(res.data?.verified || res.data?.status === 'COMPLETED'));
    }
    setCapturing(false);
  };

  return (
    <div className="bg-[#f5f5f7]">
      {/* Dark Checkout Header */}
      <section className="relative overflow-hidden bg-black py-12 text-white">
        <HeroCanvas />
        <div className="hero-kicker relative z-10 mx-auto max-w-[1080px] px-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#5eead4]">
                <Lock className="h-3.5 w-3.5" />
                <span>RelyStack Secure Checkout · PayPal &amp; Coinbase Commerce</span>
              </p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                Pay a Support Ticket, Invoice Link, or Managed Plan
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-white/75">
                30-day money-back guarantee · Pre-filled automatically from your saved session ·
                Pay via PayPal, Card, Coinbase Commerce Crypto, or generate a shareable Payment Link.
              </p>
            </div>
            <button
              type="button"
              onClick={handleGenerateShareLink}
              disabled={shareLinkBusy}
              className="inline-flex items-center gap-2 rounded-full border border-[#5eead4]/50 bg-[#0B7A70]/25 px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#0B7A70] cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{shareLinkBusy ? 'Generating Link...' : 'Generate Shareable Payment Link'}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1080px] space-y-8 px-5 py-10">
        {customInvoice && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#0D9488] bg-teal-50 p-4 text-xs text-teal-950">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-[#0B7A70]" />
              <span>
                Loaded Payment Request <span className="font-mono font-bold">{customInvoice.token}</span>{' '}
                for <span className="font-semibold">{customInvoice.description}</span> · Amount:{' '}
                <span className="font-mono font-bold">${customInvoice.amountUsd} USD</span>
              </span>
            </div>
            {customInvoice.ticketId && (
              <span className="font-mono font-semibold text-[#0B7A70]">
                Ticket {customInvoice.ticketId}
              </span>
            )}
          </div>
        )}

        {/* Shareable Payment Link Card */}
        {generatedShareLink && (
          <div className="rounded-2xl border border-[#0D9488] bg-white p-6 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#0B7A70]">
                  Payment Link Ready · Token {generatedShareLink.token}
                </p>
                <h2 className="mt-0.5 text-lg font-bold text-[#1d1d1f]">
                  Send ${generatedShareLink.amountUsd} USD Payment Link to Any Client or Teammate
                </h2>
              </div>
              <button
                type="button"
                onClick={() => copyValue('checkoutUrl', generatedShareLink.checkoutUrl)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
              >
                {copiedKey === 'checkoutUrl' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied Checkout URL</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Checkout Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <div className="rounded-xl border border-[#e5e5eb] bg-[#f8fafc] p-3 text-xs">
                <p className="font-semibold text-[#6e6e73]">Direct Checkout URL</p>
                <p className="mt-1 truncate font-mono text-[#1d1d1f]">{generatedShareLink.checkoutUrl}</p>
              </div>
              <div className="rounded-xl border border-[#e5e5eb] bg-[#f8fafc] p-3 text-xs">
                <p className="font-semibold text-[#6e6e73]">PayPal Express URL</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="truncate font-mono text-[#0070BA]">{generatedShareLink.paypalUrl}</p>
                  <button
                    type="button"
                    onClick={() => copyValue('ppUrl', generatedShareLink.paypalUrl)}
                    className="shrink-0 font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                  >
                    {copiedKey === 'ppUrl' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
              <div className="rounded-xl border border-[#e5e5eb] bg-[#f8fafc] p-3 text-xs">
                <p className="font-semibold text-[#6e6e73]">Coinbase Commerce URL</p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <p className="truncate font-mono text-[#0B7A70]">{generatedShareLink.coinbaseUrl}</p>
                  <button
                    type="button"
                    onClick={() => copyValue('cbUrl', generatedShareLink.coinbaseUrl)}
                    className="shrink-0 font-semibold text-[#0B7A70] hover:underline cursor-pointer"
                  >
                    {copiedKey === 'cbUrl' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 text-xs">
              <a
                href={`mailto:${generatedShareLink.email || CONTACT_EMAIL}?subject=${encodeURIComponent(`RelyStack Payment Link ($${generatedShareLink.amountUsd} USD) — ${generatedShareLink.description}`)}&body=${encodeURIComponent(`Complete your secure payment for ${generatedShareLink.description} ($${generatedShareLink.amountUsd} USD):\n\nCheckout Page: ${generatedShareLink.checkoutUrl}\nPayPal Direct: ${generatedShareLink.paypalUrl}\nCoinbase / Crypto: ${generatedShareLink.coinbaseUrl}`)}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3.5 py-2 font-semibold text-[#1d1d1f] hover:border-[#0D9488]"
              >
                <Mail className="h-3.5 w-3.5 text-[#0B7A70]" />
                <span>Send via Email</span>
              </a>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(`RelyStack Payment Link ($${generatedShareLink.amountUsd} USD): ${generatedShareLink.checkoutUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3.5 py-2 font-semibold text-[#1d1d1f] hover:border-[#0D9488]"
              >
                <MessageSquare className="h-3.5 w-3.5 text-[#16A34A]" />
                <span>Send via WhatsApp</span>
              </a>
              <a
                href={`${TEAMS_CHAT_URL}&message=${encodeURIComponent(`Payment link generated (${generatedShareLink.token}, $${generatedShareLink.amountUsd}): ${generatedShareLink.checkoutUrl}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3.5 py-2 font-semibold text-[#1d1d1f] hover:border-[#0D9488]"
              >
                <ExternalLink className="h-3.5 w-3.5 text-[#0070BA]" />
                <span>Share on Microsoft Teams</span>
              </a>
            </div>
          </div>
        )}

        {orderResult ? (
          <div className="space-y-6">
            <RocketLaunchBanner
              variant="mini"
              headline={`Order ${orderResult.orderId} Locked & Assigned to ${orderResult.ticketId}`}
              description={`Your $${orderResult.amountUsd} USD ${orderResult.method === 'crypto' ? 'Coinbase Commerce Crypto' : 'PayPal'} payment reference is active with our engineering desk.`}
            />

            <div className="rounded-2xl border border-[#d2d2d7] bg-white p-8 shadow-sm space-y-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <CheckCircle2 className="h-7 w-7 shrink-0 text-[#16A34A]" />
                  <div>
                    <h2 className="text-xl font-bold text-[#1d1d1f]">
                      Order Created &amp; Linked to Ticket {orderResult.ticketId}
                    </h2>
                    <p className="mt-1.5 text-sm text-[#424245]">
                      Order ID:{' '}
                      <span className="font-mono font-semibold text-[#1d1d1f]">
                        {orderResult.orderId}
                      </span>{' '}
                      {orderResult.code && (
                        <>
                          · Coinbase Code:{' '}
                          <span className="font-mono font-semibold text-[#1d1d1f]">
                            {orderResult.code}
                          </span>{' '}
                        </>
                      )}
                      · Amount:{' '}
                      <span className="font-mono font-semibold tabular-nums text-[#0B7A70]">
                        ${orderResult.amountUsd} USD
                      </span>
                    </p>
                  </div>
                </div>
                {capturedDone && (
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                      captureVerified
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-800'
                    }`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {captureVerified ? 'Payment Confirmed' : 'Receipt Logged · Verification Pending'}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                {orderResult.method === 'paypal' ? (
                  <>
                    <a
                      href={orderResult.approvalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0070BA] px-6 py-3 text-sm font-semibold text-white hover:bg-[#005EA6]"
                    >
                      <span>Complete Payment on PayPal (${orderResult.amountUsd})</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <button
                      type="button"
                      onClick={handleCaptureOrder}
                      disabled={capturing || capturedDone}
                      className="inline-flex items-center gap-2 rounded-xl border border-[#0B7A70] bg-teal-50 px-5 py-3 text-sm font-semibold text-[#0B7A70] hover:bg-teal-100 disabled:opacity-60 cursor-pointer"
                    >
                      <RefreshCw className={`h-4 w-4 ${capturing ? 'animate-spin' : ''}`} />
                      <span>
                        {capturedDone
                          ? captureVerified
                            ? 'PayPal Verified'
                            : 'Verification Queued'
                          : 'I Completed PayPal — Verify Now'}
                      </span>
                    </button>
                  </>
                ) : (
                  <>
                    <a
                      href={orderResult.coinbaseUrl || orderResult.approvalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0052FF] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0040CC]"
                    >
                      <Wallet className="h-4 w-4" />
                      <span>
                        Open Coinbase Hosted Checkout ({cryptoAmount} {cryptoAsset})
                      </span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                    <a
                      href={`${TEAMS_CHAT_URL}&message=${encodeURIComponent(`Coinbase Crypto checkout (${cryptoAmount} ${cryptoAsset}) for order ${orderResult.orderId} / ticket ${orderResult.ticketId}`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A70] px-5 py-3 text-sm font-semibold text-white hover:bg-[#08655C]"
                    >
                      <span>Verify on Microsoft Teams</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('track-ticket')}
                  className="rounded-xl border border-[#d2d2d7] bg-white px-5 py-3 text-sm font-semibold text-[#1d1d1f] hover:border-[#0D9488] cursor-pointer"
                >
                  Track Ticket {orderResult.ticketId}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr]">
            {/* Left Column: Customer & Plan Details */}
            <div className="space-y-6 rounded-2xl border border-[#d2d2d7] bg-white p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-[1fr_140px]">
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">
                    Select Service, Managed n8n Tier, or AI Agent
                  </label>
                  <select
                    value={selectedOfferId}
                    onChange={(e) => {
                      setSelectedOfferId(e.target.value);
                      setCustomAmountInput('');
                    }}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] bg-white px-3.5 py-2.5 text-sm font-medium text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  >
                    {CHECKOUT_OFFERS.map((offer) => (
                      <option key={offer.id} value={offer.id}>
                        {offer.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#424245]">
                    Custom USD (Optional)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={25000}
                    value={customAmountInput}
                    onChange={(e) => setCustomAmountInput(e.target.value)}
                    placeholder={String(activeOffer.amountUsd)}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 font-mono text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">First Name *</label>
                  <input
                    type="text"
                    autoComplete="given-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">Last Name</label>
                  <input
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">Billing Email *</label>
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">Website URL</label>
                  <input
                    type="url"
                    autoComplete="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://yoursite.com"
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#424245]">
                    Existing Ticket ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={ticketRef}
                    onChange={(e) => setTicketRef(e.target.value)}
                    placeholder="TPM-2026..."
                    className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 font-mono text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#424245]">
                  Project / Invoice Reference Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Share domain notes, error codes, or workflow scope..."
                  className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                />
              </div>

              {/* Engineering Trust Strip with Photo */}
              <div className="grid gap-4 rounded-xl border border-[#e5e5eb] bg-[#f8fafc] p-4 sm:grid-cols-[120px_1fr] sm:items-center">
                <div className="h-20 overflow-hidden rounded-lg bg-slate-900">
                  <img
                    src={resolveAppAsset('img/hero-handshake.jpg')}
                    alt="RelyStack SLA engineering accountability"
                    className="h-full w-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
                <div className="space-y-1 text-xs text-[#424245]">
                  <p className="font-semibold text-[#1d1d1f]">
                    Direct Engineer Accountability · 30-Day Money-Back Guarantee
                  </p>
                  <p>
                    Every PayPal and Coinbase Commerce payment is mapped immediately to your Ticket
                    ID with written diagnostics before production modifications.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column: Payment Method Switcher */}
            <div className="space-y-6 rounded-2xl border border-[#d2d2d7] bg-white p-6 sm:p-8 h-fit">
              <div className="flex items-center justify-between border-b border-[#e5e5eb] pb-4">
                <div className="min-w-0 pr-3">
                  <p className="text-xs text-[#6e6e73]">Selected Service / Invoice</p>
                  <p className="truncate text-sm font-semibold text-[#1d1d1f]">{effectiveLabel}</p>
                </div>
                <p className="shrink-0 font-mono text-2xl font-bold tabular-nums text-[#0B7A70]">
                  ${amountUsd}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#f5f5f7] p-1">
                <button
                  type="button"
                  onClick={() => setMethod('paypal')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    method === 'paypal'
                      ? 'bg-white text-[#1d1d1f] shadow-xs'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                  }`}
                >
                  <CreditCard className="h-3.5 w-3.5 text-[#0070BA]" />
                  <span>PayPal / Card</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMethod('crypto')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    method === 'crypto'
                      ? 'bg-white text-[#1d1d1f] shadow-xs'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f]'
                  }`}
                >
                  <Wallet className="h-3.5 w-3.5 text-[#0052FF]" />
                  <span>Coinbase / Crypto</span>
                </button>
              </div>

              {method === 'paypal' ? (
                <div className="space-y-3 rounded-xl border border-[#e5e5eb] bg-[#f9fafb] p-4 text-xs leading-relaxed text-[#424245]">
                  <p className="font-semibold text-[#1d1d1f]">PayPal Orders v2 &amp; PayPal.me Checkout</p>
                  <p>
                    Generates a tracked PayPal order link mapped directly to your ticket reference,
                    with PayPal Buyer Protection, instant card checkout, and 30-day RelyStack
                    refund guarantee.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 rounded-xl border border-[#e5e5eb] bg-[#f9fafb] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1d1d1f]">Coinbase Commerce Asset</span>
                    <span className="font-mono text-[#6e6e73]">
                      Rate lock {Math.floor(countdownSec / 60)}:
                      {String(countdownSec % 60).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['USDC', 'USDT', 'ETH', 'BTC'] as CryptoSymbol[]).map((sym) => (
                      <button
                        key={sym}
                        type="button"
                        onClick={() => setCryptoAsset(sym)}
                        className={`rounded-lg border py-1.5 text-xs font-semibold cursor-pointer ${
                          cryptoAsset === sym
                            ? 'border-[#0052FF] bg-blue-50 text-[#0052FF]'
                            : 'border-[#d2d2d7] bg-white text-[#424245]'
                        }`}
                      >
                        {sym}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center justify-between border-t border-[#e5e5eb] pt-2.5">
                    <span className="text-xs text-[#6e6e73]">Estimated Crypto Total</span>
                    <span className="font-mono text-sm font-semibold tabular-nums text-[#1d1d1f]">
                      {cryptoAmount} {cryptoAsset}
                    </span>
                  </div>
                </div>
              )}

              {errorMsg && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{errorMsg}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-[#0B7A70] py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#08655C] disabled:opacity-60 cursor-pointer"
              >
                {submitting
                  ? 'Creating Order...'
                  : method === 'paypal'
                    ? `Create PayPal Order · $${amountUsd}`
                    : `Create Coinbase Charge · ${cryptoAmount} ${cryptoAsset}`}
              </button>

              <button
                type="button"
                onClick={handleGenerateShareLink}
                disabled={shareLinkBusy}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#d2d2d7] bg-white py-2.5 text-xs font-semibold text-[#1d1d1f] hover:border-[#0D9488] cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5 text-[#0B7A70]" />
                <span>
                  {shareLinkBusy ? 'Generating...' : `Send ${method === 'crypto' ? 'Coinbase' : 'PayPal'} Payment Link ($${amountUsd})`}
                </span>
              </button>

              <div className="flex items-center justify-center gap-4 text-[11px] text-[#6e6e73]">
                <span className="inline-flex items-center gap-1">
                  <Lock className="h-3 w-3" /> Encrypted Session
                </span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="h-3 w-3" /> 30-Day Guarantee
                </span>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
