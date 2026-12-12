import { useState } from 'react';
import { Check } from 'lucide-react';
import { BUSINESS_AGENT_OFFERS, TEAMS_CALL_URL, TEAMS_CHAT_URL } from '../data/relystackData';
import { BusinessAgentOffer } from '../types';
import { SmartLeadForm } from './SmartLeadForm';

interface AgenticAiViewProps {
  onOpenLiveChat?: (serviceName?: string) => void;
}

export function AgenticAiView({ onOpenLiveChat }: AgenticAiViewProps) {
  const [selectedAgent, setSelectedAgent] = useState<BusinessAgentOffer>(BUSINESS_AGENT_OFFERS[0]);

  return (
    <div className="bg-white">
      {/* Dark Hero matching agentic-ai.html */}
      <section className="bg-black py-16 text-white">
        <div className="mx-auto max-w-[1060px] px-6">
          <p className="text-[12px] font-semibold tracking-[0.02em] text-[#5eead4]">
            Business Agentic AI · Marketing · Sales · Website Audit · Website Operations
          </p>
          <h1 className="mt-3 max-w-3xl text-balance text-[clamp(2.2rem,4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.04em]">
            Agents that do the work, not just answer.
          </h1>
          <p className="mt-4 max-w-2xl text-[19px] leading-[1.45] text-white/75">
            Hire turnkey autonomous AI agents built on your own infrastructure to run marketing
            campaigns, qualify sales leads, audit every website page 24/7, and handle WordPress
            operations—under strict human review gates.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={TEAMS_CHAT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center rounded-full bg-[#0B7A70] px-6 py-2.5 text-[15px] font-medium text-white hover:bg-[#08655C]"
            >
              Schedule a Meeting - Teams
            </a>
            <button
              type="button"
              onClick={() => onOpenLiveChat?.('Business AI Agent Suite')}
              className="inline-flex min-h-[46px] items-center rounded-full border border-[#0D9488]/70 px-6 py-2.5 text-[15px] font-medium text-white hover:bg-[#0D9488]/10 cursor-pointer"
            >
              Start Live Chat
            </button>
          </div>
        </div>
      </section>

      {/* Marquee matching agentic-ai.html */}
      <div className="overflow-hidden border-y border-neutral-800 bg-[#0b0b0d] py-3 text-[13px] text-white/75">
        <div className="rs-marquee-track px-6">
          {[
            'Marketing Agent',
            'Sales & Lead Agent',
            'Website Audit Agent',
            'Website Operations Agent',
            'LibreChat & Chroma RAG',
            'WordPress MCP Review Gate',
            'Marketing Agent',
            'Sales & Lead Agent',
            'Website Audit Agent',
            'Website Operations Agent',
            'LibreChat & Chroma RAG',
            'WordPress MCP Review Gate',
          ].map((item, idx) => (
            <span key={`${item}-${idx}`} className="inline-flex items-center gap-6">
              <span>{item}</span>
              <span aria-hidden="true" className="text-teal-500/70">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* 4 Sellable Business Agent Packages */}
      <section className="py-14">
        <div className="mx-auto max-w-[1060px] px-6">
          <p className="text-[12px] font-semibold text-[#0D9488]">
            Turnkey Business AI Agents · Fixed Monthly Plans
          </p>
          <h2 className="mt-2 text-[clamp(1.75rem,3vw,2.4rem)] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
            Agents built for Marketing, Sales, Website Audit &amp; Operations.
          </h2>
          <p className="mt-2 max-w-2xl text-[16px] text-[#515154]">
            Each agent deploys inside your private VPS or Docker network, grounded in your business
            runbooks with zero public model leakage.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {BUSINESS_AGENT_OFFERS.map((agent) => {
              const isSelected = selectedAgent.id === agent.id;
              return (
                <article
                  key={agent.id}
                  className={`flex flex-col justify-between rounded-[18px] border p-7 transition-shadow ${
                    isSelected
                      ? 'border-[#0B7A70] bg-white shadow-[0_12px_40px_rgba(13,148,136,0.12)]'
                      : 'border-[#d2d2d7] bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#0D9488]">
                        {agent.category} Agent
                      </span>
                      <span className="font-mono text-[24px] font-semibold text-[#1d1d1f]">
                        {agent.priceLabel}
                      </span>
                    </div>
                    <h3 className="mt-2 text-[21px] font-semibold text-[#1d1d1f]">{agent.name}</h3>
                    <p className="mt-1 font-mono text-[12px] font-semibold text-[#0F5132]">
                      {agent.roiMetric}
                    </p>
                    <p className="mt-3 text-[15px] leading-[1.55] text-[#515154]">
                      {agent.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-[#e5e5ea] pt-4 text-[14px] text-[#1d1d1f]">
                      {agent.tasks.map((task) => (
                        <li key={task} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e5ea] pt-4">
                    <span className="font-mono text-[11.5px] text-[#6e6e73]">
                      {agent.integrations.join(' · ')}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedAgent(agent);
                        onOpenLiveChat?.(`${agent.name} (${agent.priceLabel})`);
                      }}
                      className="rounded-full bg-[#0B7A70] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#08655C] cursor-pointer"
                    >
                      Order {agent.category} Agent
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* From Question to Resolved Work (Flow matching agentic-ai.html) */}
      <section className="border-y border-slate-200 bg-[#f5f5f7] py-14">
        <div className="mx-auto max-w-[1060px] px-6">
          <h2 className="text-[clamp(1.6rem,2.6vw,2.2rem)] font-semibold tracking-[-0.03em] text-[#1d1d1f]">
            From question or trigger to verified business output.
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-5">
            {[
              { title: 'Ask / Trigger', desc: 'Visitor form, schedule cron, or website alert starts the run.' },
              { title: 'Retrieve', desc: 'Chroma vector search pulls your exact SOPs, offers & catalog.' },
              { title: 'Act', desc: 'Agent drafts campaigns, scores sales leads, or audits live pages.' },
              { title: 'Verify', desc: 'Automated QA & security check decides when human approval applies.' },
              { title: 'Handoff', desc: 'Approved work ships; edge cases escalate straight to Teams.' },
            ].map((s, i) => (
              <div key={s.title} className="rounded-[14px] border border-[#d2d2d7] bg-white p-5">
                <p className="font-mono text-[12px] font-semibold text-[#0D9488]">0{i + 1}</p>
                <h3 className="mt-1 text-[16px] font-semibold text-[#1d1d1f]">{s.title}</h3>
                <p className="mt-2 text-[13.5px] leading-[1.55] text-[#515154]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Deploy Selected Agent Form */}
      <section className="py-14">
        <div className="mx-auto grid max-w-[1060px] grid-cols-1 gap-10 px-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#1d1d1f]">
              Build it on hardware you control.
            </h2>
            <p className="text-[15px] leading-relaxed text-[#515154]">
              Bundle Marketing, Sales, Website Audit, and Operations Agents with Gold ($870/yr) or
              Platinum Enterprise ($2,849) coverage, or deploy a dedicated agent individually.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={TEAMS_CALL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center rounded-full bg-[#0B7A70] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#08655C]"
              >
                Live Demo on Teams
              </a>
            </div>
          </div>

          <div className="rounded-[18px] border border-[#d2d2d7] bg-[#f5f5f7] p-7 lg:col-span-6">
            <h3 className="text-xl font-semibold text-[#1d1d1f]">
              Order: {selectedAgent.name} ({selectedAgent.priceLabel})
            </h3>
            <p className="mt-1 mb-5 text-xs text-[#515154]">
              Your First Name, Last Name, Phone, and Email are pre-hydrated automatically.
            </p>
            <SmartLeadForm
              compact
              defaultServiceName={`${selectedAgent.name} (${selectedAgent.priceLabel})`}
              submitLabel={`Deploy ${selectedAgent.category} Agent`}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
