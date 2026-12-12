import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AdsLandingView } from './components/AdsLandingView';
import { AgenticAiView } from './components/AgenticAiView';
import { AiDirectoryView } from './components/AiDirectoryView';
import { ConsentBanner } from './components/ConsentBanner';
import { ContactView } from './components/ContactView';
import { Footer } from './components/Footer';
import { HelpArticlesView } from './components/HelpArticlesView';
import { HomeView } from './components/HomeView';
import { LegalAndTrackView } from './components/LegalAndTrackView';
import { N8nView } from './components/N8nView';
import { Navbar } from './components/Navbar';
import { PricingView } from './components/PricingView';
import { ServicesView } from './components/ServicesView';
import { SmartLeadForm } from './components/SmartLeadForm';
import { ProfileProvider } from './context/ProfileContext';
import { AppPage } from './types';

function AppShell() {
  const [activePage, setActivePage] = useState<AppPage>('home');
  const [subSlug, setSubSlug] = useState<string | undefined>(undefined);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatService, setChatService] = useState<string>('WordPress Emergency Support');
  const [activeLang, setActiveLang] = useState<'en' | 'hi' | 'es' | 'ar'>('en');

  useEffect(() => {
    document.documentElement.dir = activeLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = activeLang;
  }, [activeLang]);

  const handleNavigate = (page: AppPage, slug?: string) => {
    setActivePage(page);
    setSubSlug(slug);
  };

  const handleOpenLiveChat = (serviceName?: string) => {
    if (serviceName) setChatService(serviceName);
    setChatOpen(true);
  };

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1d1d1f]">
      <Navbar
        activePage={activePage}
        onNavigate={(p) => handleNavigate(p)}
        onOpenLiveChat={() => handleOpenLiveChat()}
      />

      {activeLang !== 'en' && (
        <div className="border-b border-teal-200 bg-teal-50 px-4 py-2 text-center text-xs text-teal-900">
          {activeLang === 'hi' &&
            'हिन्दी मोड सक्रिय — 24/7 WordPress सपोर्ट, Managed n8n और AI एजेंट्स उपलब्ध हैं।'}
          {activeLang === 'es' &&
            'Modo Español activo — Soporte WordPress 24/7, n8n gestionado y Agentes de IA disponibles.'}
          {activeLang === 'ar' &&
            'تم تفعيل اللغة العربية — دعم ووردبريس على مدار الساعة وخدمات n8n المُدارة ووكلاء الذكاء الاصطناعي.'}
          <button
            type="button"
            onClick={() => setActiveLang('en')}
            className="ml-3 font-semibold underline cursor-pointer"
          >
            English
          </button>
        </div>
      )}

      <main className="flex-1">
        {activePage === 'home' && (
          <HomeView
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {activePage === 'services' && (
          <ServicesView
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {activePage === 'n8n' && <N8nView onOpenLiveChat={handleOpenLiveChat} />}
        {activePage === 'agentic-ai' && (
          <AgenticAiView onOpenLiveChat={handleOpenLiveChat} />
        )}
        {activePage === 'ai-directory' && (
          <AiDirectoryView onOpenLiveChat={handleOpenLiveChat} />
        )}
        {activePage === 'help-articles' && (
          <HelpArticlesView
            onNavigate={handleNavigate}
            onOpenLiveChat={handleOpenLiveChat}
          />
        )}
        {activePage === 'pricing' && (
          <PricingView onOpenLiveChat={handleOpenLiveChat} />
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
      </main>

      <Footer
        onNavigate={handleNavigate}
        activeLang={activeLang}
        onChangeLang={setActiveLang}
      />

      {/* Live Chat / Service Intake Modal */}
      {chatOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="live-chat-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#d2d2d7] bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-[#e5e5ea] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#0D9488]">24/7 Live Engineering Desk</p>
                <h2 id="live-chat-title" className="mt-1 text-xl font-semibold text-[#1d1d1f]">
                  Start Live Support or Order
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close live chat modal"
                onClick={() => setChatOpen(false)}
                className="rounded-lg border border-slate-200 p-2 text-[#424245] hover:bg-[#f5f5f7] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5">
              <SmartLeadForm
                defaultServiceName={chatService}
                submitLabel="Start Live Session"
              />
            </div>
          </div>
        </div>
      )}

      <ConsentBanner />
    </div>
  );
}

export default function App() {
  return (
    <ProfileProvider>
      <AppShell />
    </ProfileProvider>
  );
}
