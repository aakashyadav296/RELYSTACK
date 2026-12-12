import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { LOGO_LIGHT_BG, TEAMS_CHAT_URL } from '../data/relystackData';
import { AppPage } from '../types';

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  onOpenLiveChat: () => void;
}

const MENU_ITEMS: { id: AppPage; label: string }[] = [
  { id: 'services', label: 'Services' },
  { id: 'n8n', label: 'n8n Automation' },
  { id: 'agentic-ai', label: 'Agentic AI' },
  { id: 'ai-directory', label: 'AI Directory' },
  { id: 'help-articles', label: 'Help Articles' },
  { id: 'pricing', label: 'Pricing' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activePage, onNavigate, onOpenLiveChat }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id: AppPage) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-5">
        {/* Exact RelyStack Logo */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNav('home');
          }}
          aria-label="RelyStack Home"
          className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488]"
        >
          <img
            src={LOGO_LIGHT_BG}
            alt="RelyStack"
            width={132}
            height={37}
            className="h-[34px] w-auto block"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
          />
        </a>

        {/* Exact Live Navigation Menu */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6">
          {MENU_ITEMS.map((item) => {
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`relative py-1 text-[13.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D9488] rounded ${
                  isActive ? 'text-[#0D9488] font-semibold' : 'text-[#424245] hover:text-[#1d1d1f]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[20px] h-0.5 bg-[#0D9488]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions matching RelyStack nav.css */}
        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href={TEAMS_CHAT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#0B7A70] px-4 py-2 text-[12.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#08655C] whitespace-nowrap shrink-0"
          >
            Teams Chat
          </a>
          <button
            type="button"
            onClick={onOpenLiveChat}
            className="hidden sm:inline-flex items-center justify-center rounded-full border border-[#d2d2d7] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#1d1d1f] transition-colors duration-150 hover:border-[#0D9488] hover:text-[#0D9488] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Live Chat
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-[#1d1d1f] hover:bg-slate-100 cursor-pointer min-h-[44px] min-w-[44px]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-slate-200 bg-white px-5 py-4 lg:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {MENU_ITEMS.map((item) => {
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium min-h-[44px] ${
                    isActive
                      ? 'bg-teal-50 text-[#0D9488] font-semibold'
                      : 'text-[#424245] hover:bg-[#f5f5f7]'
                  }`}
                >
                  <span>{item.label}</span>
                </button>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <a
                href={TEAMS_CHAT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-[#0B7A70] px-4 py-2.5 text-center text-xs font-semibold text-white hover:bg-[#08655C] min-h-[44px]"
              >
                Teams Chat
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLiveChat();
                }}
                className="inline-flex items-center justify-center rounded-full border border-[#d2d2d7] bg-white px-4 py-2.5 text-center text-xs font-semibold text-[#1d1d1f] hover:bg-[#f5f5f7] min-h-[44px]"
              >
                Live Chat
              </button>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
