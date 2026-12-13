import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ExternalLink, MessageSquare, PhoneCall, Send, Ticket, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useProfile } from '../context/ProfileContext';
import { TEAMS_CALL_URL, TEAMS_CHAT_URL } from '../data/relystackData';
import { ChatMessage } from '../types';
import { apiRequest, getOrCreateVisitorChatSession } from '../utils/apiClient';
import { SmartLeadForm } from './SmartLeadForm';

interface LiveChatWidgetProps {
  open: boolean;
  initialService: string;
  onOpenChange: (next: boolean) => void;
}

const TRANSCRIPT_LS_KEY = 'wps_transcript';

function generateLocalTriageReply(text: string): string {
  const q = text.toLowerCase();
  if (/hack|malware|500|down|critical|broken|virus/.test(q)) {
    return 'Emergency triage active. Our $29 / 30-min fix covers HTTP 500s, core checksum restoration, and malware cleanup with <= 12 min median response. Switch to Ticket Tab or open Teams to share access.';
  }
  if (/n8n|zapier|workflow|automation|webhook/.test(q)) {
    return 'Managed n8n starts at $99/mo (Starter VPS) and $249/mo (Growth + 4 custom CRM/WordPress workflows). Zero per-task fees. Want a scoped workflow architecture?';
  }
  if (/agent|marketing|sales|audit|ai|rag|mcp/.test(q)) {
    return 'We deploy four Business AI Agents: Marketing ($195/mo), Sales ($249/mo), Website Audit ($149/mo), and Website Ops ($299/mo) on infrastructure you own.';
  }
  return 'Thanks for messaging RelyStack Engineering. An engineer can inspect your WordPress stack, Managed n8n cluster, or AI workflow right now—reply with your domain or escalate to a Ticket / Teams call.';
}

export function LiveChatWidget({ open, initialService, onOpenChange }: LiveChatWidgetProps) {
  const { locale } = useI18n();
  const { profile } = useProfile();
  const [tab, setTab] = useState<'chat' | 'ticket'>('chat');
  const [sessionId] = useState<string>(() => getOrCreateVisitorChatSession());
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(TRANSCRIPT_LS_KEY) || '[]');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore
    }
    return [
      {
        id: 'welcome',
        from: 'bot',
        text: 'Hi! Describe what you need fixed, automated (n8n), or built (AI Agents). Typical reply under 3 minutes.',
        ts: new Date().toISOString(),
      },
    ];
  });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [syncLabel, setSyncLabel] = useState<'Live API synced' | 'Teams handoff ready'>('Teams handoff ready');
  const [inviteText, setInviteText] = useState<string | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const persistMessages = useCallback((msgs: ChatMessage[]) => {
    try {
      localStorage.setItem(TRANSCRIPT_LS_KEY, JSON.stringify(msgs.slice(-60)));
    } catch {
      // ignore
    }
  }, []);

  const loadThread = useCallback(async () => {
    const res = await apiRequest<{ messages?: ChatMessage[]; syncedUpstream?: boolean }>(
      `/api/chat?session=${encodeURIComponent(sessionId)}`,
      { timeoutMs: 3500 },
    );
    if (res.ok && res.data && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
      setMessages(res.data.messages);
      persistMessages(res.data.messages);
      setSyncLabel(res.data.syncedUpstream ? 'Live API synced' : 'Teams handoff ready');
    } else if (res.ok) {
      setSyncLabel('Live API synced');
    }
  }, [persistMessages, sessionId]);

  useEffect(() => {
    if (!open) return;
    loadThread();
    const timer = window.setInterval(loadThread, 4000);
    return () => window.clearInterval(timer);
  }, [open, loadThread]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open, tab]);

  // Subtle delayed proactive invite after 45s if visitor has not opened chat
  useEffect(() => {
    try {
      if (localStorage.getItem(`wps_invite_dismissed_${sessionId}`)) return;
    } catch {
      // ignore
    }
    const timer = window.setTimeout(async () => {
      if (open) return;
      const res = await apiRequest<{ text?: string }>('/api/chat/invite', {
        method: 'POST',
        body: {
          session: sessionId,
          page: window.location.href,
          lang: locale,
          tz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
        },
      });
      if (res.ok && res.data?.text) {
        setInviteText(res.data.text);
      }
    }, 45000);
    return () => window.clearTimeout(timer);
  }, [locale, open, sessionId]);

  const sendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || sending) return;
    setDraft('');
    setSending(true);

    const optimisticMsg: ChatMessage = {
      id: `v_${Date.now()}`,
      from: 'visitor',
      text: clean,
      ts: new Date().toISOString(),
    };
    const nextOptimistic = [...messages, optimisticMsg];
    setMessages(nextOptimistic);
    persistMessages(nextOptimistic);

    const visitorName =
      [profile.firstName, profile.lastName].filter(Boolean).join(' ') || profile.email || 'Website visitor';

    const res = await apiRequest<{ messages?: ChatMessage[]; syncedUpstream?: boolean }>('/api/chat', {
      method: 'POST',
      body: {
        session: sessionId,
        name: visitorName,
        message: clean,
        page: window.location.href,
        lang: locale,
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
      },
      timeoutMs: 5000,
    });

    if (res.ok && res.data && Array.isArray(res.data.messages) && res.data.messages.length > 0) {
      setMessages(res.data.messages);
      persistMessages(res.data.messages);
      setSyncLabel(res.data.syncedUpstream ? 'Live API synced' : 'Teams handoff ready');
    } else {
      const botReply: ChatMessage = {
        id: `b_${Date.now()}`,
        from: 'bot',
        text: generateLocalTriageReply(clean),
        ts: new Date().toISOString(),
      };
      const withReply = [...nextOptimistic, botReply];
      setMessages(withReply);
      persistMessages(withReply);
    }

    setSending(false);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(draft);
  };

  const lastVisitorText =
    [...messages].reverse().find((m) => m.from === 'visitor')?.text || initialService || '';
  const teamsHref = `${TEAMS_CHAT_URL}&message=${encodeURIComponent(lastVisitorText.slice(0, 700))}`;

  return (
    <>
      {/* Subtle floating launcher pill */}
      {!open && (
        <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
          {inviteText && (
            <div className="max-w-xs rounded-2xl border border-[#d2d2d7] bg-white p-4 shadow-xl">
              <p className="text-xs leading-relaxed text-[#1d1d1f]">{inviteText}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInviteText(null);
                    onOpenChange(true);
                  }}
                  className="rounded-lg bg-[#0B7A70] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                >
                  Yes, chat now
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setInviteText(null);
                    try {
                      localStorage.setItem(`wps_invite_dismissed_${sessionId}`, '1');
                    } catch {
                      // ignore
                    }
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-xs text-[#6e6e73] hover:bg-[#f5f5f7] cursor-pointer"
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setInviteText(null);
              onOpenChange(true);
            }}
            aria-label="Open live support chat"
            className="inline-flex items-center gap-2 rounded-full bg-[#0B7A70] px-4 py-3 text-xs font-semibold text-white shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#08655C] cursor-pointer"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Live Engineering Chat</span>
          </button>
        </div>
      )}

      {/* Interactive Chat & Ticket Drawer */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="rs-live-chat-title"
          className="fixed bottom-4 right-4 z-50 flex max-h-[86vh] w-[calc(100vw-2rem)] max-w-[440px] flex-col overflow-hidden rounded-2xl border border-[#d2d2d7] bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 bg-[#090e14] px-5 py-4 text-white">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-400">
                {syncLabel} · Median &lt; 3 min
              </p>
              <h2 id="rs-live-chat-title" className="mt-0.5 text-base font-semibold">
                RelyStack Support Desk
              </h2>
            </div>
            <button
              type="button"
              aria-label="Close support drawer"
              onClick={() => onOpenChange(false)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 border-b border-[#e5e5eb] bg-[#f5f5f7] p-1">
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'chat' ? 'bg-white text-[#0B7A70] shadow-xs' : 'text-[#424245] hover:text-[#1d1d1f]'
              }`}
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>Live Triage Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('ticket')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'ticket' ? 'bg-white text-[#0B7A70] shadow-xs' : 'text-[#424245] hover:text-[#1d1d1f]'
              }`}
            >
              <Ticket className="h-3.5 w-3.5" />
              <span>Open Support Ticket</span>
            </button>
          </div>

          {tab === 'chat' ? (
            <>
              {/* Quick Triage Chips */}
              <div className="flex flex-wrap gap-1.5 border-b border-[#e5e5eb] px-4 py-2.5">
                {[
                  'Fix HTTP 500 / malware ($29)',
                  'Managed n8n pricing ($99+)',
                  'Deploy Business AI Agents',
                  'WooCommerce HPOS & speed',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="rounded-lg border border-[#d2d2d7] bg-[#f5f5f7] px-2.5 py-1 text-[11px] font-medium text-[#1d1d1f] hover:border-[#0D9488] hover:text-[#0B7A70] cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Conversation Thread */}
              <div className="flex-1 overflow-y-auto space-y-3 bg-[#f9fafb] p-4 min-h-[240px] max-h-[340px]">
                {messages.map((m, i) => {
                  const isMe = m.from === 'visitor';
                  return (
                    <div
                      key={m.id || `${m.ts}-${i}`}
                      className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isMe
                            ? 'bg-[#0B7A70] text-white'
                            : 'border border-[#e5e5eb] bg-white text-[#1d1d1f]'
                        }`}
                      >
                        {!isMe && (
                          <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#0B7A70]">
                            RelyStack Support
                          </span>
                        )}
                        <p className="whitespace-pre-wrap">{m.text}</p>
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-[#6e6e73]">
                        {new Date(m.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}
                <div ref={scrollEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#e5e5eb] bg-white p-3">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Describe your issue, n8n flow, or domain..."
                  className="flex-1 rounded-xl border border-[#d2d2d7] px-3 py-2 text-xs text-[#1d1d1f] focus:border-[#0D9488] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label="Send message"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0B7A70] text-white hover:bg-[#08655C] disabled:opacity-50 cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>

              {/* Teams & Call Escalation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e5e5eb] bg-[#f5f5f7] px-4 py-2.5 text-[11px]">
                <span className="text-[#424245]">Prefer live screen-share?</span>
                <div className="flex items-center gap-3">
                  <a
                    href={teamsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#0B7A70] hover:underline"
                  >
                    <span>Teams Chat</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={TEAMS_CALL_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1d1d1f] hover:underline"
                  >
                    <PhoneCall className="h-3 w-3" />
                    <span>Call</span>
                  </a>
                </div>
              </div>
            </>
          ) : (
            <div className="max-h-[65vh] overflow-y-auto p-5">
              <SmartLeadForm
                defaultServiceName={initialService}
                submitLabel="Create Tracked Ticket"
              />
            </div>
          )}
        </div>
      )}
    </>
  );
}
