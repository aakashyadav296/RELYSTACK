import { useCallback, useEffect, useState } from 'react';
import { AdminOpsView } from './components/AdminOpsView';
import { AdsLandingView } from './components/AdsLandingView';
import { AgenticAiView } from './components/AgenticAiView';
import { AiDirectoryView } from './components/AiDirectoryView';
import { CheckoutView } from './components/CheckoutView';
import { ConsentBanner } from './components/ConsentBanner';
import { ContactView } from './components/ContactView';
import { Footer } from './components/Footer';
import { HelpArticlesView } from './components/HelpArticlesView';
import { HomeView } from './components/HomeView';
import { LegalAndTrackView } from './components/LegalAndTrackView';
import { LiveChatWidget } from './components/LiveChatWidget';
import { N8nView } from './components/N8nView';
import { Navbar } from './components/Navbar';
import { PricingView } from './components/PricingView';
import { ServiceFinderModal } from './components/ServiceFinderModal';
import { ServicesView } from './components/ServicesView';
import { SiteCheckView } from './components/SiteCheckView';
import { I18nProvider, useI18n } from './context/I18nContext';
import { ProfileProvider } from './context/ProfileContext';
import { useMotionEnhancer } from './hooks/useMotionEnhancer';
import { AppPage } from './types';
import { apiRequest, getOrCreateVisitorChatSession } from './utils/apiClient';
import { buildCanonicalPath, parseCurrentUrl } from './utils/urlRouter';

function AppShell() {
  const { locale, setLocale } = useI18n();
  const [initialRoute] = useState(() => parseCurrentUrl());
  const [activePage, setActivePage] = useState<AppPage>(initialRoute.page);
  const [subSlug, setSubSlug] = useState<string | undefined>(initialRoute.subSlug);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatService, setChatService] = useState<string>('WordPress Emergency Support');
  const [finderOpen, setFinderOpen] = useState(false);

  useMotionEnhancer(activePage, subSlug);

  // Sync URL locale prefix (/hi/, /es/, /ar/) if visited directly
  useEffect(() => {
    if (initialRoute.localeOverride) {
      setLocale(initialRoute.localeOverride);
    }
  }, [initialRoute.localeOverride, setLocale]);

  // Listen to browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseCurrentUrl();
      setActivePage(parsed.page);
      setSubSlug(parsed.subSlug);
      if (parsed.localeOverride) setLocale(parsed.localeOverride);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [setLocale]);

  // Global keyboard shortcuts: Ctrl/Cmd+K or / opens Service Finder (matching js/finder.js)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setFinderOpen((v) => !v);
      } else if (
        e.key === '/' &&
        !finderOpen &&
        !/INPUT|TEXTAREA|SELECT/.test((document.activeElement?.tagName || '').toUpperCase())
      ) {
        e.preventDefault();
        setFinderOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finderOpen]);

  // Record analytics pageview on view transition
  useEffect(() => {
    const canonical = buildCanonicalPath(activePage, subSlug);
    const vid = getOrCreateVisitorChatSession();
    apiRequest('/api/analytics/pageview', {
      method: 'POST',
      body: {
        vid,
        path: canonical,
        title: document.title || 'RelyStack',
        utm_source: new URLSearchParams(window.location.search).get('utm_source') || undefined,
      },
      timeoutMs: 2500,
    }).catch(() => {});
  }, [activePage, subSlug]);

  const handleNavigate = useCallback((page: AppPage, slug?: string) => {
    setActivePage(page);
    setSubSlug(slug);
    const nextPath = buildCanonicalPath(page, slug);
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== nextPath) {
      try {
        window.history.pushState({ page, slug }, '', nextPath);
      } catch {
        // ignore sandboxed history errors
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenLiveChat = useCallback((serviceName?: string) => {
    if (serviceName) setChatService(serviceName);
    setChatOpen(true);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1d1d1f]">
      <div className="wps-progress" aria-hidden="true" />
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenLiveChat={() => handleOpenLiveChat()}
        onOpenFinder={() => setFinderOpen(true)}
      />

      {locale !== 'en-US' && (
        <div className="border-b border-teal-200 bg-teal-50 px-4 py-1.5 text-center text-xs text-teal-900">
          <span>Active Locale: {locale}</span>
          <button
            type="button"
            onClick={() => setLocale('en-US')}
            className="ml-3 font-semibold underline cursor-pointer"
          >
            Switch to English (US)
          </button>
        </div>
      )}

      <main key={`${activePage}-${subSlug || 'root'}`} className="rs-fade-panel flex-1">
        {activePage === 'home' && (
          <HomeView onNavigate={handleNavigate} onOpenLiveChat={handleOpenLiveChat} />
        )}
        {activePage === 'services' && (
          <ServicesView
            subSlug={subSlug}
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {activePage === 'n8n' && (
          <N8nView onOpenLiveChat={handleOpenLiveChat} onNavigate={handleNavigate} />
        )}
        {activePage === 'agentic-ai' && (
          <AgenticAiView onOpenLiveChat={handleOpenLiveChat} onNavigate={handleNavigate} />
        )}
        {activePage === 'ai-directory' && (
          <AiDirectoryView subSlug={subSlug} onOpenLiveChat={handleOpenLiveChat} />
        )}
        {activePage === 'help-articles' && (
          <HelpArticlesView
            subSlug={subSlug}
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {activePage === 'site-check' && (
          <SiteCheckView onNavigate={handleNavigate} onOpenLiveChat={handleOpenLiveChat} />
        )}
        {activePage === 'pricing' && (
          <PricingView onOpenLiveChat={handleOpenLiveChat} onNavigate={handleNavigate} />
        )}
        {activePage === 'checkout' && (
          <CheckoutView initialSlug={subSlug} onNavigate={handleNavigate} />
        )}
        {activePage === 'contact' && <ContactView />}
        {(activePage === 'ads' || activePage === 'lp') && (
          <AdsLandingView
            mode={activePage}
            initialSlug={subSlug}
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {(activePage === 'legal' ||
          activePage === 'track-ticket' ||
          activePage === 'about') && (
          <LegalAndTrackView
            mode={activePage}
            subSlug={subSlug}
            onNavigate={handleNavigate}
          />
        )}
        {(activePage === 'admin' || activePage === 'ops-portal') && (
          <AdminOpsView initialSection={activePage} />
        )}
      </main>

      <Footer onNavigate={handleNavigate} />

      <LiveChatWidget
        open={chatOpen}
        initialService={chatService}
        onOpenChange={setChatOpen}
      />

      <ServiceFinderModal
        open={finderOpen}
        onClose={() => setFinderOpen(false)}
        onNavigate={handleNavigate}
      />

      <ConsentBanner />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ProfileProvider>
        <AppShell />
      </ProfileProvider>
    </I18nProvider>
  );
}
