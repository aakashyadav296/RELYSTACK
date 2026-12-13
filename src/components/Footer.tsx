import { SUPPORTED_LOCALES, useI18n } from '../context/I18nContext';
import {
  CONTACT_EMAIL,
  LINKEDIN_URL,
  LOGO_LIGHT_BG,
  TEAMS_CALL_URL,
  TEAMS_CHAT_URL,
  X_URL,
} from '../data/relystackData';
import { AppPage } from '../types';

interface FooterProps {
  onNavigate: (page: AppPage, subSlug?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { locale, setLocale, t } = useI18n();

  const go = (page: AppPage, slug?: string) => {
    onNavigate(page, slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <footer className="mt-10 border-t border-[#e5e5eb] bg-[#f5f5f7] pt-11 text-[#1d1d1f]">
        <div className="mx-auto max-w-[1200px] px-6">
          <div className="grid grid-cols-1 gap-8 pb-9 md:grid-cols-[2fr_1.4fr_1.4fr] md:gap-12">
            {/* Col 1: Brand + Tagline */}
            <div className="flex flex-col gap-2">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  go('home');
                }}
                aria-label="RelyStack home"
                className="inline-block w-fit"
              >
                <img
                  src={LOGO_LIGHT_BG}
                  alt="RelyStack"
                  width={132}
                  height={37}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="h-[34px] w-auto block"
                />
              </a>
              <p className="mt-3.5 max-w-[42ch] text-[14px] leading-[1.6] text-[#6e6e73]">
                WordPress, IT services, Managed n8n automation, and business agentic AI. Real
                engineering, clear evidence, no paid API lock-in.
              </p>
            </div>

            {/* Col 2: Explore */}
            <div className="flex flex-col gap-2">
              <h5 className="mb-1 text-[14px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
                {t('footer.explore', 'Explore')}
              </h5>
              <nav aria-label="Explore" className="flex flex-col items-start gap-2">
                <button
                  type="button"
                  onClick={() => go('services')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  {t('nav.allServices', 'All services (138+)')}
                </button>
                <button
                  type="button"
                  onClick={() => go('n8n')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  n8n Managed Services
                </button>
                <button
                  type="button"
                  onClick={() => go('agentic-ai')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Business AI Agents
                </button>
                <button
                  type="button"
                  onClick={() => go('ai-directory')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  AI Directory (180+)
                </button>
                <button
                  type="button"
                  onClick={() => go('site-check')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  30s Site Check
                </button>
                <button
                  type="button"
                  onClick={() => go('help-articles')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Blog &amp; Knowledge Base (128+)
                </button>
                <button
                  type="button"
                  onClick={() => go('ads', 'emergency-wordpress-support')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Google Ads Pages (7)
                </button>
                <button
                  type="button"
                  onClick={() => go('lp', 'wordpress-maintenance-plans')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Vertical Landing Pages (9)
                </button>
                <button
                  type="button"
                  onClick={() => go('pricing')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Pricing &amp; Checkout
                </button>
              </nav>
            </div>

            {/* Col 3: Connect & Portals */}
            <div className="flex flex-col gap-2">
              <h5 className="mb-1 text-[14px] font-semibold tracking-[-0.01em] text-[#1d1d1f]">
                {t('footer.connect', 'Connect')}
              </h5>
              <nav aria-label="Connect" className="flex flex-col items-start gap-2">
                <a
                  href={TEAMS_CHAT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-0.5 text-[14px] text-[#424245] transition-colors hover:text-[#0D9488]"
                >
                  {t('footer.teamsChat', 'Teams chat')}
                </a>
                <a
                  href={TEAMS_CALL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-0.5 text-[14px] text-[#424245] transition-colors hover:text-[#0D9488]"
                >
                  Teams call
                </a>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="py-0.5 text-[14px] text-[#424245] transition-colors hover:text-[#0D9488]"
                >
                  {CONTACT_EMAIL}
                </a>
                <button
                  type="button"
                  onClick={() => go('track-ticket')}
                  className="py-0.5 text-left text-[14px] text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                >
                  Track Ticket / Checkout
                </button>
                <div className="flex items-center gap-3 text-[13px]">
                  <button
                    type="button"
                    onClick={() => go('admin')}
                    className="py-0.5 text-left text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                  >
                    Admin Console
                  </button>
                  <span aria-hidden="true" className="text-[#c7c7cc]">·</span>
                  <button
                    type="button"
                    onClick={() => go('ops-portal')}
                    className="py-0.5 text-left text-[#424245] transition-colors hover:text-[#0D9488] cursor-pointer"
                  >
                    Ops Portal
                  </button>
                </div>
                <div className="mt-1 flex items-center gap-3.5">
                  <a
                    href={X_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="X (Twitter)"
                    className="text-[#424245] transition-colors hover:text-[#0D9488]"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 9.24-2.6 2.73L11.09 20.803l-8.502-9.24 8.502-9.24 2.6 2.73L2.244 2.25h3.308l7.227 8.26-8.502 9.24 2.6-2.73L12.91 3.197l8.502 9.24-2.6 2.73L21.756 2.25z" />
                    </svg>
                  </a>
                  <a
                    href={LINKEDIN_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="text-[#424245] transition-colors hover:text-[#0D9488]"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.622v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                    </svg>
                  </a>
                </div>
              </nav>
            </div>
          </div>

          <div className="border-t border-[#e0e0e5] py-6 text-center text-[13px] text-[#6e6e73]">
            {t('footer.copyright', '© 2026 RelyStack. Self-hosted WordPress, Managed n8n, and Business AI Services.')}{' '}
            <a
              href="https://aakashyadav296.github.io/wp-support-services/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#6e6e73] hover:text-[#0D9488]"
            >
              aakashyadav296.github.io/wp-support-services
            </a>
          </div>
        </div>
      </footer>

      <div className="border-t border-[#e0e0e5] bg-[#f5f5f7] px-4 py-3 text-center text-[13px] text-[#6e6e73]">
        <button
          type="button"
          onClick={() => go('legal', 'privacy-policy')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          {t('footer.privacyPolicy', 'Privacy Policy')}
        </button>
        ·
        <button
          type="button"
          onClick={() => go('legal', 'terms')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          {t('footer.terms', 'Terms')}
        </button>
        ·
        <button
          type="button"
          onClick={() => go('legal', 'disclaimer')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          Disclaimer
        </button>
        ·
        <button
          type="button"
          onClick={() => go('legal', 'cookie-policy')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          {t('footer.cookiePolicy', 'Cookie Policy')}
        </button>
        ·
        <button
          type="button"
          onClick={() => go('legal', 'gdpr')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          GDPR
        </button>
        ·
        <button
          type="button"
          onClick={() => go('about')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          About
        </button>
        ·
        <button
          type="button"
          onClick={() => go('checkout')}
          className="mx-1.5 text-[#424245] hover:text-[#0D9488] cursor-pointer"
        >
          Checkout
        </button>
        ·{' '}
        <span className="mx-1 text-[#6e6e73]">Language:</span>
        {SUPPORTED_LOCALES.map((l) => (
          <button
            key={l.code}
            type="button"
            onClick={() => setLocale(l.code)}
            className={`mx-1 cursor-pointer ${
              locale === l.code
                ? 'font-semibold text-[#0D9488]'
                : 'text-[#424245] hover:text-[#0D9488]'
            }`}
          >
            {l.shortLabel}
          </button>
        ))}
      </div>
    </>
  );
}
