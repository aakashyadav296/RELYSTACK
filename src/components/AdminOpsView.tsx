import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  KeyRound,
  Link2,
  LogOut,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  Send,
  Settings,
  Ticket,
  Users,
  Wallet,
} from 'lucide-react';
import { TEAMS_CHAT_URL } from '../data/relystackData';
import {
  AdminLeadRecord,
  ChatSessionRecord,
  PaymentLinkRecord,
  SupportTicket,
} from '../types';
import { apiRequest } from '../utils/apiClient';

interface AdminOpsViewProps {
  initialSection?: 'admin' | 'ops-portal';
}

type WorkspaceTab = 'chats' | 'leads' | 'tickets' | 'analytics' | 'paypal';

interface OverviewPayload {
  ok: boolean;
  upstreamConnected: boolean;
  leads: AdminLeadRecord[];
  tickets: SupportTicket[];
  chats: ChatSessionRecord[];
  analytics: {
    totalPageviews?: number;
    topPaths?: Record<string, number>;
  };
  paypalLogs: {
    id: string;
    eventType: string;
    orderId: string;
    amountUsd: number;
    status: string;
    ts: string;
  }[];
  siteConfig: {
    agent_online: boolean;
    response_minutes: number;
    paypal_handle: string;
    billing_email: string;
    coinbase_checkout_id?: string;
    coinbase_enabled?: boolean;
  };
}

export function AdminOpsView({ initialSection = 'admin' }: AdminOpsViewProps) {
  const [authStatus, setAuthStatus] = useState<{
    checked: boolean;
    configured: boolean;
    needsBootstrap: boolean;
    upstreamConnected: boolean;
  }>({ checked: false, configured: true, needsBootstrap: false, upstreamConnected: false });

  // Server-issued Bearer token held strictly in React state (never localStorage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(
    initialSection === 'ops-portal' ? 'leads' : 'chats',
  );
  const [overview, setOverview] = useState<OverviewPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);

  // Filters & interactive selection
  const [searchQuery, setSearchQuery] = useState('');
  const [leadFilter, setLeadFilter] = useState<string>('all');
  const [ticketFilter, setTicketFilter] = useState<string>('all');
  const [selectedChatId, setSelectedChatId] = useState<string>('');
  const [chatReplyText, setChatReplyText] = useState('');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [commentText, setCommentText] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('49');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Send Payment Link Composer state
  const [linkTargetLabel, setLinkTargetLabel] = useState('');
  const [linkTicketId, setLinkTicketId] = useState('');
  const [linkLeadId, setLinkLeadId] = useState('');
  const [linkEmail, setLinkEmail] = useState('');
  const [linkRecipient, setLinkRecipient] = useState('');
  const [linkAmount, setLinkAmount] = useState('49');
  const [linkDescription, setLinkDescription] = useState('RelyStack Engineering & Support');
  const [linkMethod, setLinkMethod] = useState<'both' | 'paypal' | 'coinbase'>('both');
  const [sendingLink, setSendingLink] = useState(false);
  const [lastPaymentLink, setLastPaymentLink] = useState<PaymentLinkRecord | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Config settings state
  const [paypalHandle, setPaypalHandle] = useState('RelyStackSupport');
  const [billingEmail, setBillingEmail] = useState('aakashyadav2963@gmail.com');
  const [coinbaseCheckoutId, setCoinbaseCheckoutId] = useState('');
  const [coinbaseEnabled, setCoinbaseEnabled] = useState(true);
  const [agentOnline, setAgentOnline] = useState(true);
  const [responseMinutes, setResponseMinutes] = useState('3');

  useEffect(() => {
    setActiveTab(initialSection === 'ops-portal' ? 'leads' : 'chats');
  }, [initialSection]);

  useEffect(() => {
    apiRequest<{
      configured: boolean;
      needsBootstrap: boolean;
      authenticated: boolean;
      upstreamConnected: boolean;
    }>('/api/admin/status').then((res) => {
      if (res.ok && res.data) {
        setAuthStatus({
          checked: true,
          configured: res.data.configured,
          needsBootstrap: res.data.needsBootstrap,
          upstreamConnected: res.data.upstreamConnected,
        });
      } else {
        setAuthStatus({
          checked: true,
          configured: true,
          needsBootstrap: false,
          upstreamConnected: false,
        });
      }
    });
  }, []);

  const loadOverview = useCallback(
    async (token: string) => {
      if (!token) return;
      setLoadingData(true);
      const res = await apiRequest<OverviewPayload>('/api/admin/overview', {
        adminToken: token,
        timeoutMs: 6000,
      });
      if (res.ok && res.data) {
        setOverview(res.data);
        if (res.data.chats?.length && !selectedChatId) {
          setSelectedChatId(res.data.chats[0].session);
        }
        if (res.data.siteConfig) {
          setPaypalHandle(res.data.siteConfig.paypal_handle || 'RelyStackSupport');
          setBillingEmail(res.data.siteConfig.billing_email || 'aakashyadav2963@gmail.com');
          setCoinbaseCheckoutId(res.data.siteConfig.coinbase_checkout_id || '');
          setCoinbaseEnabled(res.data.siteConfig.coinbase_enabled !== false);
          setAgentOnline(Boolean(res.data.siteConfig.agent_online));
          setResponseMinutes(String(res.data.siteConfig.response_minutes || 3));
        }
      } else if (res.status === 401) {
        setAdminToken('');
      }
      setLoadingData(false);
    },
    [selectedChatId],
  );

  useEffect(() => {
    if (adminToken) {
      loadOverview(adminToken);
    }
  }, [adminToken, loadOverview]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    const endpoint = authStatus.needsBootstrap ? '/api/admin/bootstrap' : '/api/admin/login';
    const res = await apiRequest<{ ok?: boolean; token?: string; error?: string }>(endpoint, {
      method: 'POST',
      body: { passcode: passcodeInput },
    });

    if (res.ok && res.data?.token) {
      setAdminToken(res.data.token);
      setPasscodeInput('');
      setAuthStatus((prev) => ({ ...prev, configured: true, needsBootstrap: false }));
    } else {
      setAuthError(res.data?.error || 'Authentication failed. Check your passcode.');
    }
    setAuthLoading(false);
  };

  const handleLogout = async () => {
    if (adminToken) {
      await apiRequest('/api/admin/logout', { method: 'POST', adminToken });
    }
    setAdminToken('');
    setOverview(null);
  };

  const flashNotice = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => setStatusBanner(null), 4500);
  };

  const copyText = (key: string, text: string) => {
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 2000);
  };

  const openPaymentLinkBuilderForLead = (l: AdminLeadRecord) => {
    setLinkTargetLabel(`Lead ${l.name || l.email}`);
    setLinkLeadId(l.id);
    setLinkTicketId('');
    setLinkEmail(l.email || '');
    setLinkRecipient(l.name || l.firstName || '');
    setLinkAmount(String(l.estimatedAmountUsd || l.amount || 49));
    setLinkDescription(l.serviceName || l.service || 'WordPress Support Package');
    setActiveTab('paypal');
  };

  const openPaymentLinkBuilderForTicket = (t: SupportTicket) => {
    setLinkTargetLabel(`Ticket ${t.id}`);
    setLinkTicketId(t.id);
    setLinkLeadId('');
    setLinkEmail(t.email || '');
    setLinkRecipient(t.name || t.firstName || '');
    setLinkAmount(String(t.estimatedMonthlyUsd || paymentAmount || 49));
    setLinkDescription(t.serviceName || t.subject || `Ticket ${t.id}`);
    setActiveTab('paypal');
  };

  const handleGeneratePaymentLink = async (e: FormEvent) => {
    e.preventDefault();
    setSendingLink(true);
    const res = await apiRequest<{
      ok?: boolean;
      link?: PaymentLinkRecord;
      error?: string;
    }>('/api/admin/payment-link', {
      method: 'POST',
      adminToken,
      body: {
        amountUsd: Number(linkAmount) || 49,
        description: linkDescription.trim() || 'RelyStack Engineering Invoice',
        ticketId: linkTicketId.trim() || undefined,
        leadId: linkLeadId.trim() || undefined,
        email: linkEmail.trim() || undefined,
        recipientName: linkRecipient.trim() || undefined,
        method: linkMethod,
      },
    });
    if (res.ok && res.data?.link) {
      setLastPaymentLink(res.data.link);
      flashNotice(
        `Payment link ${res.data.link.token} ($${res.data.link.amountUsd} USD) generated and ready to send.`,
      );
      loadOverview(adminToken);
    }
    setSendingLink(false);
  };

  const handleSendChatReply = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedChatId || !chatReplyText.trim()) return;
    const res = await apiRequest('/api/admin/chat/reply', {
      method: 'POST',
      adminToken,
      body: { session: selectedChatId, text: chatReplyText.trim() },
    });
    if (res.ok) {
      setChatReplyText('');
      flashNotice('Reply sent to visitor chat.');
      loadOverview(adminToken);
    }
  };

  const handleUpdateLeadStatus = async (id: string, status: AdminLeadRecord['status']) => {
    const res = await apiRequest(`/api/admin/leads/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      adminToken,
      body: { status },
    });
    if (res.ok) {
      flashNotice(`Lead ${id} updated to ${status}.`);
      loadOverview(adminToken);
    }
  };

  const handleUpdateTicketStatus = async (id: string, status: SupportTicket['status']) => {
    const res = await apiRequest(`/api/admin/tickets/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      adminToken,
      body: { status },
    });
    if (res.ok) {
      flashNotice(`Ticket ${id} marked ${status}.`);
      loadOverview(adminToken);
    }
  };

  const handleAddTicketComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !commentText.trim()) return;
    const res = await apiRequest(`/api/admin/tickets/${encodeURIComponent(selectedTicket.id)}/comments`, {
      method: 'POST',
      adminToken,
      body: { text: commentText.trim() },
    });
    if (res.ok) {
      setCommentText('');
      flashNotice(`Comment posted to ${selectedTicket.id}.`);
      loadOverview(adminToken);
    }
  };

  const handleSendMagicLink = async (id: string) => {
    const res = await apiRequest<{ token?: string }>('/api/admin/tickets/magic', {
      method: 'POST',
      adminToken,
      body: { id },
    });
    if (res.ok && res.data?.token) {
      flashNotice(`Magic tracking token for ${id}: ${res.data.token}`);
    }
  };

  const handleRequestPayment = async (id: string) => {
    const amt = Number(paymentAmount) || 49;
    const res = await apiRequest<{ link?: PaymentLinkRecord; payLink?: string }>(
      `/api/admin/tickets/${encodeURIComponent(id)}/payment-request`,
      {
        method: 'POST',
        adminToken,
        body: { amountUsd: amt },
      },
    );
    if (res.ok) {
      if (res.data?.link) {
        setLastPaymentLink(res.data.link);
      }
      flashNotice(`PayPal + Coinbase payment link ($${amt}) attached to ${id}.`);
      loadOverview(adminToken);
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    const res = await apiRequest('/api/admin/config', {
      method: 'POST',
      adminToken,
      body: {
        agent_online: agentOnline,
        response_minutes: Number(responseMinutes) || 3,
        paypal_handle: paypalHandle,
        billing_email: billingEmail,
        coinbase_checkout_id: coinbaseCheckoutId,
        coinbase_enabled: coinbaseEnabled,
      },
    });
    if (res.ok) {
      flashNotice('Workspace, PayPal & Coinbase Commerce settings saved.');
      loadOverview(adminToken);
    }
  };

  const exportLeadsCsv = () => {
    const rows = overview?.leads || [];
    const header = [
      'ID',
      'Name',
      'Email',
      'Phone',
      'Service',
      'AmountUSD',
      'Status',
      'PayLink',
      'UTM_Source',
      'Created',
    ];
    const csvLines = [
      header.join(','),
      ...rows.map((l) =>
        [
          l.id,
          `"${(l.name || '').replace(/"/g, '""')}"`,
          l.email || '',
          l.phone || '',
          `"${(l.serviceName || l.service || '').replace(/"/g, '""')}"`,
          l.estimatedAmountUsd || l.amount || 0,
          l.status,
          l.payLink || '',
          l.attribution?.utm_source || '',
          l.createdAt || l.created_at || '',
        ].join(','),
      ),
    ];
    const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `relystack-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredLeads = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (overview?.leads || []).filter((l) => {
      if (leadFilter !== 'all' && l.status !== leadFilter) return false;
      if (!q) return true;
      return (
        (l.name || '').toLowerCase().includes(q) ||
        (l.email || '').toLowerCase().includes(q) ||
        (l.id || '').toLowerCase().includes(q) ||
        (l.serviceName || l.service || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.leads, leadFilter, searchQuery]);

  const filteredTickets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return (overview?.tickets || []).filter((t) => {
      if (ticketFilter !== 'all' && t.status !== ticketFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        (t.email || '').toLowerCase().includes(q) ||
        (t.serviceName || t.subject || '').toLowerCase().includes(q)
      );
    });
  }, [overview?.tickets, ticketFilter, searchQuery]);

  const activeChat = useMemo(
    () => (overview?.chats || []).find((c) => c.session === selectedChatId) || overview?.chats?.[0] || null,
    [overview?.chats, selectedChatId],
  );

  // Authentication Gate
  if (!adminToken) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#f8fafc] px-5 py-16">
        <div className="w-full max-w-md rounded-2xl border border-[#d2d2d7] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-2.5 text-[#0B7A70]">
            <KeyRound className="h-5 w-5" />
            <span className="text-xs font-semibold uppercase tracking-wider">
              {authStatus.needsBootstrap ? 'First-Run Admin Setup' : 'RelyStack Operations Gate'}
            </span>
          </div>
          <h1 className="mt-2 text-2xl font-bold text-[#1d1d1f]">
            {authStatus.needsBootstrap ? 'Create Admin Passcode' : 'Sign in to Admin & Ops Portal'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#424245]">
            {authStatus.needsBootstrap
              ? 'No environment passcode is set yet. Choose an 8+ character operator passcode to protect your live chats, tickets, payment links, and CRM leads.'
              : 'Enter your operator passcode to access live chats, lead CRM stages, SLA tickets, and PayPal/Coinbase payment links.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#424245]">
                {authStatus.needsBootstrap ? 'New Admin Passcode (min 8 chars)' : 'Admin Passcode'}
              </label>
              <input
                type="password"
                required
                minLength={authStatus.needsBootstrap ? 8 : 1}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2.5 text-sm text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
              />
            </div>

            {authError && (
              <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{authError}</p>
            )}

            <button
              type="submit"
              disabled={authLoading || !authStatus.checked}
              className="w-full rounded-xl bg-[#0B7A70] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#08655C] disabled:opacity-60 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : authStatus.needsBootstrap
                  ? 'Claim Admin Access'
                  : 'Unlock Console'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[82vh] bg-[#f8fafc] text-[#1d1d1f]">
      {/* Workspace Top Bar */}
      <div className="border-b border-[#e5e5eb] bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-semibold text-[#6e6e73]">RelyStack</span>
            <span className="text-[#d2d2d7]">/</span>
            <span className="font-bold text-[#1d1d1f]">Admin &amp; Ops Portal</span>
            <span className="text-xs text-[#6e6e73]">
              · {overview?.upstreamConnected ? 'Synced with Live Upstream API' : 'Express Local Store'}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setActiveTab('paypal')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B7A70] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>Send Payment Link</span>
            </button>
            <button
              type="button"
              onClick={() => loadOverview(adminToken)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] hover:border-[#0D9488] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3 py-1.5 text-xs font-semibold text-[#424245] hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Lock</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1360px] gap-6 px-6 py-6 lg:grid-cols-[240px_1fr]">
        {/* Left Navigation Rail (240px) */}
        <aside className="space-y-1.5">
          {[
            { id: 'chats' as WorkspaceTab, label: 'Live Chats', icon: MessageSquare, count: overview?.chats?.length || 0 },
            { id: 'leads' as WorkspaceTab, label: 'CRM Leads', icon: Users, count: overview?.leads?.length || 0 },
            { id: 'tickets' as WorkspaceTab, label: 'Tickets Queue', icon: Ticket, count: overview?.tickets?.length || 0 },
            { id: 'analytics' as WorkspaceTab, label: 'Site Analytics', icon: BarChart3, count: overview?.analytics?.totalPageviews || 0 },
            { id: 'paypal' as WorkspaceTab, label: 'PayPal, Coinbase & Links', icon: Settings, count: overview?.paypalLogs?.length || 0 },
          ].map((nav) => {
            const Icon = nav.icon;
            const active = activeTab === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => setActiveTab(nav.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#0B7A70] font-semibold border border-[#d2d2d7]'
                    : 'text-[#424245] hover:bg-white/70'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{nav.label}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[#6e6e73]">{nav.count}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Workspace Viewport */}
        <div className="space-y-6 min-w-0">
          {statusBanner && (
            <div className="flex items-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-900">
              <CheckCircle2 className="h-4 w-4 text-[#0B7A70]" />
              <span>{statusBanner}</span>
            </div>
          )}

          {/* Top KPI Row */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-[#e5e5eb] bg-white p-4">
              <p className="text-xs text-[#6e6e73]">Active Chat Threads</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {overview?.chats?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#e5e5eb] bg-white p-4">
              <p className="text-xs text-[#6e6e73]">CRM Leads</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {overview?.leads?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#e5e5eb] bg-white p-4">
              <p className="text-xs text-[#6e6e73]">Support Tickets</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                {overview?.tickets?.length || 0}
              </p>
            </div>
            <div className="rounded-xl border border-[#e5e5eb] bg-white p-4">
              <p className="text-xs text-[#6e6e73]">Tracked Pageviews</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-[#0B7A70]">
                {overview?.analytics?.totalPageviews || 0}
              </p>
            </div>
          </div>

          {/* Generated Payment Link Ready Banner (shows in any tab when generated) */}
          {lastPaymentLink && (
            <div className="rounded-2xl border border-[#0D9488] bg-white p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-[11px] font-semibold text-[#0B7A70]">
                    READY TO SEND · {lastPaymentLink.token} · ${lastPaymentLink.amountUsd} USD
                  </p>
                  <p className="text-sm font-bold text-[#1d1d1f]">
                    {lastPaymentLink.description}
                    {lastPaymentLink.email ? ` → ${lastPaymentLink.email}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => copyText('lastCheckout', lastPaymentLink.checkoutUrl)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A70] px-3 py-1.5 font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    {copiedField === 'lastCheckout' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedField === 'lastCheckout' ? 'Copied URL' : 'Copy Checkout Link'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText('lastPaypal', lastPaymentLink.paypalUrl)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d2d2d7] px-3 py-1.5 font-semibold text-[#0070BA] cursor-pointer"
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    <span>{copiedField === 'lastPaypal' ? 'Copied' : 'Copy PayPal'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => copyText('lastCb', lastPaymentLink.coinbaseUrl)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d2d2d7] px-3 py-1.5 font-semibold text-[#0052FF] cursor-pointer"
                  >
                    <Wallet className="h-3.5 w-3.5" />
                    <span>{copiedField === 'lastCb' ? 'Copied' : 'Copy Coinbase'}</span>
                  </button>
                  <a
                    href={`mailto:${lastPaymentLink.email || billingEmail}?subject=${encodeURIComponent(`RelyStack Payment Link ($${lastPaymentLink.amountUsd} USD) — ${lastPaymentLink.description}`)}&body=${encodeURIComponent(`Hi${lastPaymentLink.recipientName ? ` ${lastPaymentLink.recipientName}` : ''},\n\nPlease complete your secure payment of $${lastPaymentLink.amountUsd} USD for ${lastPaymentLink.description}:\n\nCheckout Link (PayPal + Coinbase): ${lastPaymentLink.checkoutUrl}\nPayPal Direct: ${lastPaymentLink.paypalUrl}\nCoinbase Commerce: ${lastPaymentLink.coinbaseUrl}\n\nThank you,\nRelyStack Engineering`)}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d2d2d7] px-3 py-1.5 font-semibold text-[#1d1d1f] hover:border-[#0D9488]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>Email</span>
                  </a>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`RelyStack Payment Link ($${lastPaymentLink.amountUsd} USD): ${lastPaymentLink.checkoutUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d2d2d7] px-3 py-1.5 font-semibold text-[#16A34A] hover:border-[#0D9488]"
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>WhatsApp</span>
                  </a>
                  <a
                    href={`${TEAMS_CHAT_URL}&message=${encodeURIComponent(`Payment link (${lastPaymentLink.token} · $${lastPaymentLink.amountUsd}): ${lastPaymentLink.checkoutUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-[#d2d2d7] px-3 py-1.5 font-semibold text-[#0B7A70] hover:border-[#0D9488]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Teams</span>
                  </a>
                </div>
              </div>
              <p className="truncate rounded-lg bg-[#f8fafc] px-3 py-2 font-mono text-[11px] text-[#424245]">
                {lastPaymentLink.checkoutUrl}
              </p>
            </div>
          )}

          {/* 1. LIVE CHATS INBOX */}
          {activeTab === 'chats' && (
            <div className="grid gap-5 rounded-2xl border border-[#e5e5eb] bg-white p-5 lg:grid-cols-[280px_1fr]">
              <div className="border-r border-[#f2f2f5] pr-3 space-y-2 max-h-[460px] overflow-y-auto">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#6e6e73]">
                  Visitor Sessions
                </p>
                {(overview?.chats || []).length === 0 ? (
                  <p className="py-8 text-xs text-[#6e6e73]">
                    No active visitor chats yet. Send a test message in the Live Chat widget to see it appear here.
                  </p>
                ) : (
                  (overview?.chats || []).map((c) => (
                    <button
                      key={c.session}
                      type="button"
                      onClick={() => setSelectedChatId(c.session)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition-colors cursor-pointer ${
                        activeChat?.session === c.session
                          ? 'border-[#0D9488] bg-teal-50/50'
                          : 'border-[#e5e5eb] hover:bg-[#f8fafc]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-[#1d1d1f] truncate">
                          {c.name || c.session}
                        </span>
                        <span className="font-mono text-[10px] text-[#6e6e73]">{c.lang || 'en'}</span>
                      </div>
                      <p className="mt-1 truncate text-[#6e6e73]">
                        {c.messages?.[c.messages.length - 1]?.text || 'Open session'}
                      </p>
                    </button>
                  ))
                )}
              </div>

              <div className="flex flex-col justify-between min-h-[400px]">
                {activeChat ? (
                  <>
                    <div>
                      <div className="flex flex-wrap items-center justify-between border-b border-[#f2f2f5] pb-3">
                        <div>
                          <h2 className="text-sm font-bold text-[#1d1d1f]">
                            {activeChat.name || activeChat.session}
                          </h2>
                          <p className="font-mono text-[11px] text-[#6e6e73]">
                            Page: {activeChat.page || '/'} · Session: {activeChat.session}
                          </p>
                        </div>
                      </div>
                      <div className="my-4 max-h-[280px] overflow-y-auto space-y-2.5">
                        {activeChat.messages.map((m, idx) => (
                          <div
                            key={m.id || idx}
                            className={`rounded-xl px-3.5 py-2.5 text-xs ${
                              m.from === 'visitor'
                                ? 'bg-[#f5f5f7] text-[#1d1d1f]'
                                : 'bg-teal-50 text-[#0B7A70] border border-teal-200'
                            }`}
                          >
                            <span className="font-semibold uppercase tracking-wide text-[10px]">
                              {m.from === 'visitor' ? 'Visitor' : 'RelyStack Engineer'} ·{' '}
                              {new Date(m.ts).toLocaleTimeString()}
                            </span>
                            <p className="mt-1">{m.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleSendChatReply} className="flex gap-2 border-t border-[#f2f2f5] pt-3">
                      <input
                        type="text"
                        value={chatReplyText}
                        onChange={(e) => setChatReplyText(e.target.value)}
                        placeholder="Send engineering reply..."
                        className="flex-1 rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B7A70] px-4 py-2 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Reply</span>
                      </button>
                    </form>
                  </>
                ) : (
                  <p className="m-auto text-sm text-[#6e6e73]">Select a chat thread to respond.</p>
                )}
              </div>
            </div>
          )}

          {/* 2. CRM LEADS PIPELINE */}
          {activeTab === 'leads' && (
            <div className="rounded-2xl border border-[#e5e5eb] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {['all', 'new', 'contacted', 'qualified', 'paid', 'archived'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setLeadFilter(st)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                        leadFilter === st ? 'bg-[#0B7A70] text-white' : 'bg-[#f5f5f7] text-[#424245]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6e6e73]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search leads..."
                      className="rounded-lg border border-[#d2d2d7] py-1.5 pl-8 pr-3 text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={exportLeadsCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d2d2d7] bg-white px-3 py-1.5 text-xs font-semibold text-[#1d1d1f] hover:border-[#0D9488] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>CSV</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#e5e5eb] text-[#6e6e73]">
                    <tr>
                      <th className="py-2.5 pr-4 font-semibold">Contact</th>
                      <th className="py-2.5 pr-4 font-semibold">Service / Package</th>
                      <th className="py-2.5 pr-4 font-semibold text-right">Amount</th>
                      <th className="py-2.5 pr-4 font-semibold">Stage</th>
                      <th className="py-2.5 font-semibold">Payment Link Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#f2f2f5]">
                    {filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-[#6e6e73]">
                          No leads match your current filter.
                        </td>
                      </tr>
                    ) : (
                      filteredLeads.map((l) => (
                        <tr key={l.id} className="hover:bg-[#f8fafc]">
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#1d1d1f]">{l.name || 'Prospect'}</p>
                            <p className="text-[#6e6e73]">{l.email}</p>
                          </td>
                          <td className="py-3 pr-4 text-[#424245]">
                            {l.serviceName || l.service || 'WordPress Support'}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono tabular-nums font-semibold">
                            ${l.estimatedAmountUsd || l.amount || 0}
                          </td>
                          <td className="py-3 pr-4">
                            <select
                              value={l.status || 'new'}
                              onChange={(e) =>
                                handleUpdateLeadStatus(l.id, e.target.value as AdminLeadRecord['status'])
                              }
                              className="rounded-lg border border-[#d2d2d7] bg-white px-2 py-1 text-xs font-medium capitalize"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="qualified">Qualified</option>
                              <option value="paid">Paid</option>
                              <option value="archived">Archived</option>
                            </select>
                          </td>
                          <td className="py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openPaymentLinkBuilderForLead(l)}
                                className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                              >
                                <Link2 className="h-3 w-3" />
                                <span>Send Pay Link</span>
                              </button>
                              {l.payLink && (
                                <button
                                  type="button"
                                  onClick={() => copyText(`lead-${l.id}`, l.payLink!)}
                                  className="rounded-lg border border-[#d2d2d7] px-2 py-1 text-[11px] font-medium text-[#424245] hover:border-[#0D9488] cursor-pointer"
                                >
                                  {copiedField === `lead-${l.id}` ? 'Copied' : 'Copy'}
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. TICKETS & DELIVERABLES QUEUE */}
          {activeTab === 'tickets' && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-[#e5e5eb] bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {['all', 'open', 'in_progress', 'resolved'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTicketFilter(st)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                          ticketFilter === st ? 'bg-[#0B7A70] text-white' : 'bg-[#f5f5f7] text-[#424245]'
                        }`}
                      >
                        {st.replace('_', ' ')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-[#e5e5eb] text-[#6e6e73]">
                      <tr>
                        <th className="py-2.5 pr-4 font-semibold">Ticket ID</th>
                        <th className="py-2.5 pr-4 font-semibold">Requester</th>
                        <th className="py-2.5 pr-4 font-semibold">Service / Billing</th>
                        <th className="py-2.5 pr-4 font-semibold">Status</th>
                        <th className="py-2.5 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f2f2f5]">
                      {filteredTickets.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-[#6e6e73]">
                            No tickets in queue yet.
                          </td>
                        </tr>
                      ) : (
                        filteredTickets.map((t) => (
                          <tr key={t.id} className="hover:bg-[#f8fafc]">
                            <td className="py-3 pr-4 font-mono font-semibold text-[#0B7A70]">{t.id}</td>
                            <td className="py-3 pr-4">
                              <p className="font-semibold">{t.name || t.firstName}</p>
                              <p className="text-[#6e6e73]">{t.email}</p>
                            </td>
                            <td className="py-3 pr-4">
                              <p>{t.serviceName || t.subject}</p>
                              <p className="font-mono text-[#6e6e73]">
                                SLA: {t.slaTier} · Pay: {t.paymentStatus || 'unpaid'}
                              </p>
                            </td>
                            <td className="py-3 pr-4">
                              <select
                                value={t.status}
                                onChange={(e) =>
                                  handleUpdateTicketStatus(t.id, e.target.value as SupportTicket['status'])
                                }
                                className="rounded-lg border border-[#d2d2d7] bg-white px-2 py-1 text-xs font-medium"
                              >
                                <option value="open">Open</option>
                                <option value="in_progress">In Progress</option>
                                <option value="resolved">Resolved</option>
                              </select>
                            </td>
                            <td className="py-3">
                              <div className="flex flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedTicket(t)}
                                  className="rounded-lg border border-[#d2d2d7] px-2.5 py-1 text-[11px] font-semibold hover:border-[#0D9488] cursor-pointer"
                                >
                                  Inspect
                                </button>
                                <button
                                  type="button"
                                  onClick={() => openPaymentLinkBuilderForTicket(t)}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#0B7A70] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                                >
                                  <Link2 className="h-3 w-3" />
                                  <span>Pay Link</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleSendMagicLink(t.id)}
                                  className="rounded-lg border border-[#d2d2d7] px-2.5 py-1 text-[11px] font-semibold hover:border-[#0D9488] cursor-pointer"
                                >
                                  Token
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {selectedTicket && (
                <div className="rounded-2xl border border-[#0D9488]/40 bg-white p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e5e5eb] pb-3">
                    <div>
                      <p className="font-mono text-xs font-semibold text-[#0B7A70]">{selectedTicket.id}</p>
                      <h3 className="text-base font-bold text-[#1d1d1f]">
                        {selectedTicket.serviceName || selectedTicket.subject}
                      </h3>
                      <p className="mt-1 text-xs text-[#424245]">{selectedTicket.issueSummary}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={paymentAmount}
                        onChange={(e) => setPaymentAmount(e.target.value)}
                        className="w-20 rounded-lg border border-[#d2d2d7] px-2.5 py-1.5 font-mono text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRequestPayment(selectedTicket.id)}
                        className="rounded-lg bg-[#0B7A70] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                      >
                        Create PayPal + Coinbase Link
                      </button>
                    </div>
                  </div>

                  <form onSubmit={handleAddTicketComment} className="flex gap-2">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add engineering update or deliverable note..."
                      className="flex-1 rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-xs focus:border-[#0D9488] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded-xl bg-[#1d1d1f] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      Post Comment
                    </button>
                  </form>
                </div>
              )}
            </div>
          )}

          {/* 4. SITE ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="rounded-2xl border border-[#e5e5eb] bg-white p-6 space-y-4">
              <h2 className="text-base font-bold text-[#1d1d1f]">Live Visitor Path Breakdown</h2>
              <div className="divide-y divide-[#f2f2f5] text-xs">
                {Object.entries(overview?.analytics?.topPaths || {}).length === 0 ? (
                  <p className="py-6 text-[#6e6e73]">Browse pages across the app to populate live path telemetry.</p>
                ) : (
                  Object.entries(overview?.analytics?.topPaths || {}).map(([pathStr, hits]) => (
                    <div key={pathStr} className="flex items-center justify-between py-2.5">
                      <span className="font-mono text-[#1d1d1f]">{pathStr}</span>
                      <span className="font-mono font-semibold tabular-nums text-[#0B7A70]">{hits} views</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 5. PAYPAL, COINBASE COMMERCE & PAYMENT LINK GENERATOR */}
          {activeTab === 'paypal' && (
            <div className="space-y-6">
              {/* Send Payment Link Composer */}
              <form
                onSubmit={handleGeneratePaymentLink}
                className="rounded-2xl border border-[#0D9488]/40 bg-white p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#0B7A70]">
                      Direct Client Payment Dispatch
                    </p>
                    <h2 className="text-base font-bold text-[#1d1d1f]">
                      Generate &amp; Send Payment Link (PayPal + Coinbase Commerce)
                    </h2>
                  </div>
                  {linkTargetLabel && (
                    <span className="font-mono text-xs font-semibold text-[#0B7A70]">
                      Linked to: {linkTargetLabel}
                    </span>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Amount (USD) *
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={25000}
                      required
                      value={linkAmount}
                      onChange={(e) => setLinkAmount(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Recipient Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={linkEmail}
                      onChange={(e) => setLinkEmail(e.target.value)}
                      placeholder="client@company.com"
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Payment Rail
                    </label>
                    <select
                      value={linkMethod}
                      onChange={(e) =>
                        setLinkMethod(e.target.value as 'both' | 'paypal' | 'coinbase')
                      }
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] bg-white px-3.5 py-2 text-sm"
                    >
                      <option value="both">Both PayPal &amp; Coinbase</option>
                      <option value="paypal">PayPal Only</option>
                      <option value="coinbase">Coinbase Commerce Crypto</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#424245]">
                      Service / Invoice Description
                    </label>
                    <input
                      type="text"
                      value={linkDescription}
                      onChange={(e) => setLinkDescription(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Ticket ID (Optional)
                    </label>
                    <input
                      type="text"
                      value={linkTicketId}
                      onChange={(e) => setLinkTicketId(e.target.value)}
                      placeholder="TPM-..."
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 font-mono text-sm"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={sendingLink}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] disabled:opacity-60 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>{sendingLink ? 'Creating Link...' : `Create $${linkAmount || 49} Payment Link`}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLinkTargetLabel('');
                      setLinkTicketId('');
                      setLinkLeadId('');
                    }}
                    className="text-xs font-medium text-[#6e6e73] hover:text-[#1d1d1f] cursor-pointer"
                  >
                    Clear Target Binding
                  </button>
                </div>
              </form>

              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={handleSaveSettings}
                  className="rounded-2xl border border-[#e5e5eb] bg-white p-6 space-y-4"
                >
                  <h2 className="text-base font-bold text-[#1d1d1f]">
                    PayPal, Coinbase &amp; Desk Settings
                  </h2>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      PayPal.me Handle
                    </label>
                    <input
                      type="text"
                      value={paypalHandle}
                      onChange={(e) => setPaypalHandle(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Coinbase Commerce Checkout ID (Public Slug)
                    </label>
                    <input
                      type="text"
                      value={coinbaseCheckoutId}
                      onChange={(e) => setCoinbaseCheckoutId(e.target.value)}
                      placeholder="Optional hosted Coinbase checkout UUID"
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 font-mono text-sm"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#424245]">
                      Enable Coinbase Crypto Checkout
                    </label>
                    <input
                      type="checkbox"
                      checked={coinbaseEnabled}
                      onChange={(e) => setCoinbaseEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#0B7A70]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Billing Notification Email
                    </label>
                    <input
                      type="email"
                      value={billingEmail}
                      onChange={(e) => setBillingEmail(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-[#d2d2d7] px-3.5 py-2 text-sm"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#424245]">
                      Live Chat Engineers Online
                    </label>
                    <input
                      type="checkbox"
                      checked={agentOnline}
                      onChange={(e) => setAgentOnline(e.target.checked)}
                      className="h-4 w-4 accent-[#0B7A70]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#424245]">
                      Typical Response Time (min)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={120}
                      value={responseMinutes}
                      onChange={(e) => setResponseMinutes(e.target.value)}
                      className="mt-1.5 w-28 rounded-xl border border-[#d2d2d7] px-3 py-2 text-sm font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-[#0B7A70] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                  >
                    Save Payment &amp; Desk Config
                  </button>
                </form>

                <div className="rounded-2xl border border-[#e5e5eb] bg-white p-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#1d1d1f]">
                      PayPal, Coinbase &amp; Payment Link Ledger
                    </h2>
                    <a
                      href={`https://paypal.me/${paypalHandle}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B7A70] hover:underline"
                    >
                      <span>Test PayPal.me</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                  <div className="divide-y divide-[#f2f2f5] text-xs max-h-[380px] overflow-y-auto">
                    {(overview?.paypalLogs || []).length === 0 ? (
                      <p className="py-6 text-[#6e6e73]">
                        No PayPal, Coinbase, or payment link events recorded yet.
                      </p>
                    ) : (
                      (overview?.paypalLogs || []).map((log) => (
                        <div key={log.id} className="flex items-center justify-between py-2.5">
                          <div>
                            <p className="font-mono font-semibold text-[#1d1d1f]">{log.orderId}</p>
                            <p className="text-[#6e6e73]">{log.eventType}</p>
                          </div>
                          <div className="text-right font-mono">
                            <p className="font-semibold text-[#0B7A70] tabular-nums">
                              ${log.amountUsd}
                            </p>
                            <p className="text-[10px] uppercase text-[#6e6e73]">{log.status}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
