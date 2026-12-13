import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Globe, Menu, Search, ShieldCheck, X } from 'lucide-react';
import { SUPPORTED_LOCALES, useI18n } from '../context/I18nContext';
import { AppPage, ExtractedServicePage } from '../types';
import { resolveAppAsset } from '../utils/urlRouter';

interface NavbarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage, subSlug?: string) => void;
  onOpenLiveChat: () => void;
  onOpenFinder: () => void;
}

export function Navbar({ activePage, onNavigate, onOpenLiveChat, onOpenFinder }: NavbarProps) {
  const { locale, localeOption, setLocale, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [megaCollapsed, setMegaCollapsed] = useState(false);
  const [megaTab, setMegaTab] = useState<string>('all');
  const [megaQuery, setMegaQuery] = useState('');
  const [langOpen, setLangOpen] = useState(false);
  const [allServices, setAllServices] = useState<ExtractedServicePage[]>([]);
  const [allAds, setAllAds] = useState<{ slug: string; title?: string; h1?: string }[]>([]);
  const [allLps, setAllLps] = useState<{ slug: string; title?: string; h1?: string }[]>([]);
  const langRef = useRef<HTMLDivElement | null>(null);
  const megaInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setLangOpen(false);
      }
      if (e.altKey && e.key.toLowerCase() === 'm') {
        e.preventDefault();
        setMegaOpen((v) => !v);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  // Lock body scroll & load 138+ services, 7 Google Ads pages & 9 Landing Pages when Mega Menu opens
  useEffect(() => {
    if (megaOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => megaInputRef.current?.focus(), 60);
      if (allServices.length === 0) {
        fetch(resolveAppAsset('data/services_full.json'))
          .then((r) => (r.ok ? r.json() : []))
          .then((data: ExtractedServicePage[]) => {
            if (Array.isArray(data)) setAllServices(data);
          })
          .catch(() => {});
      }
      if (allAds.length === 0) {
        fetch(resolveAppAsset('data/ads_full.json'))
          .then((r) => (r.ok ? r.json() : []))
          .then((data: { slug: string; title?: string; h1?: string }[]) => {
            if (Array.isArray(data)) setAllAds(data);
          })
          .catch(() => {});
      }
      if (allLps.length === 0) {
        fetch(resolveAppAsset('data/lp_full.json'))
          .then((r) => (r.ok ? r.json() : []))
          .then((data: { slug: string; title?: string; h1?: string }[]) => {
            if (Array.isArray(data)) setAllLps(data);
          })
          .catch(() => {});
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [megaOpen, allServices.length, allAds.length, allLps.length]);

  const handleNav = (id: AppPage, slug?: string) => {
    onNavigate(id, slug);
    setMobileOpen(false);
    setMegaOpen(false);
    setLangOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Top Tier Links matching live site js/nav.js
  const topLinks: { id: AppPage; slug?: string; label: string }[] = [
    { id: 'services', label: t('nav.services', 'Services') },
    { id: 'n8n', label: 'Automation' },
    { id: 'ai-directory', label: 'AI & Tools' },
    { id: 'pricing', label: t('nav.pricing', 'Pricing') },
    { id: 'help-articles', label: 'Blog & Docs' },
  ];

  // Second Tier ("Pages:") sub-navigation strip matching js/nav.js + Google Ads & Landing Pages + Ops/Admin
  const pageLinks: { id: AppPage; slug?: string; label: string; isAdmin?: boolean }[] = [
    { id: 'home', label: 'Home' },
    { id: 'services', label: 'Services (138+)' },
    { id: 'ads', slug: 'emergency-wordpress-support', label: 'Google Ads (7)' },
    { id: 'lp', slug: 'wordpress-maintenance-plans', label: 'Landing Pages (9)' },
    { id: 'pricing', label: 'Pricing ($29-$2,849)' },
    { id: 'n8n', label: 'Managed n8n' },
    { id: 'agentic-ai', label: 'Business AI Agents' },
    { id: 'ai-directory', label: 'AI Directory' },
    { id: 'site-check', label: '30s Site Check' },
    { id: 'help-articles', label: 'Blog (128+)' },
    { id: 'checkout', label: 'Checkout' },
    { id: 'about', label: 'About' },
    { id: 'admin', label: 'Admin & Ops', isAdmin: true },
  ];

  const featuredMegaItems: {
    title: string;
    category: string;
    page: AppPage;
    slug?: string;
  }[] = [
    { title: 'Agentic AI Automation (Marketing, Sales, Audit, Ops)', category: 'Featured', page: 'agentic-ai' },
    { title: 'Managed n8n Workflow Automation ($99–$499/mo)', category: 'Featured', page: 'n8n' },
    { title: 'Google Ads Conversion Pages Hub (7 Campaigns)', category: 'Featured', page: 'ads', slug: 'emergency-wordpress-support' },
    { title: 'Enterprise Vertical Landing Pages (9 Solutions)', category: 'Featured', page: 'lp', slug: 'wordpress-maintenance-plans' },
    { title: 'Free AI Tools Directory (180+ utilities)', category: 'Featured', page: 'ai-directory' },
    { title: '30-Second Live Site Check Diagnostic', category: 'Featured', page: 'site-check' },
    { title: 'Ops Portal & Admin CRM Console', category: 'Featured', page: 'ops-portal' },
  ];

  const megaCategories = useMemo(() => {
    const cats = new Set<string>(['Featured', 'Google Ads Pages', 'Landing Pages']);
    for (const s of allServices) {
      if (s.category) cats.add(s.category);
    }
    return Array.from(cats);
  }, [allServices]);

  const groupedMega = useMemo(() => {
    const q = megaQuery.trim().toLowerCase();
    const groups = new Map<
      string,
      { title: string; page: AppPage; slug?: string; category: string }[]
    >();

    const addItem = (item: { title: string; page: AppPage; slug?: string; category: string }) => {
      if (megaTab !== 'all' && item.category !== megaTab) return;
      if (q && !item.title.toLowerCase().includes(q) && !item.category.toLowerCase().includes(q)) {
        return;
      }
      const arr = groups.get(item.category) || [];
      arr.push(item);
      groups.set(item.category, arr);
    };

    for (const f of featuredMegaItems) addItem(f);
    for (const ad of allAds) {
      const clean = ad.slug.replace(/^ads\//, '').replace(/\.html$/, '');
      addItem({
        title: ad.h1 || ad.title || clean,
        page: 'ads',
        slug: clean,
        category: 'Google Ads Pages',
      });
    }
    for (const lp of allLps) {
      const clean = lp.slug.replace(/^lp\//, '').replace(/\.html$/, '');
      addItem({
        title: lp.h1 || lp.title || clean,
        page: 'lp',
        slug: clean,
        category: 'Landing Pages',
      });
    }
    for (const s of allServices) {
      addItem({
        title: s.h1 || s.title || s.slug,
        page: 'services',
        slug: s.slug,
        category: s.category || 'WordPress Core & Higher-Ed',
      });
    }
    return Array.from(groups.entries());
  }, [allServices, allAds, allLps, megaQuery, megaTab]);

  const totalVisibleCount = useMemo(
    () => groupedMega.reduce((sum, [, list]) => sum + list.length, 0),
    [groupedMega],
  );

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/10 bg-black/92 text-[#f5f5f7] backdrop-blur-xl">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
          {/* Tier 1: Brand + Top Links + Services Mega Trigger + Get Help + Language + Finder */}
          <div className="flex h-[54px] items-center justify-between gap-3">
            <div className="flex items-center gap-5 overflow-x-auto no-scrollbar">
              <a
                href="#home"
                onClick={(e) => {
                  e.preventDefault();
                  handleNav('home');
                }}
                aria-label="RelyStack Home"
                className="inline-flex shrink-0 items-center gap-2 pr-2"
              >
                <img
                  src={resolveAppAsset('img/logo/relystack-logo-light.png')}
                  alt="RelyStack"
                  width={132}
                  height={37}
                  className="h-[30px] w-auto object-contain block"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </a>

              <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5">
                {topLinks.map((item) => {
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNav(item.id, item.slug)}
                      className={`relative py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive ? 'text-white' : 'text-[#f5f5f7]/85 hover:text-[#14B8A6]'
                      }`}
                    >
                      {item.label}
                      {isActive && (
                        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#14B8A6]" />
                      )}
                    </button>
                  );
                })}

                {/* Live website mega.js trigger ("Services ▾") */}
                <button
                  type="button"
                  onClick={() => {
                    setMegaOpen(true);
                    setMegaCollapsed(false);
                  }}
                  aria-label="Open all services mega menu"
                  className="py-2 text-[13px] font-semibold text-[#5eead4] transition-colors hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  All Services ▾
                </button>
              </nav>
            </div>

            {/* Right Utilities matching nav.css */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="hidden sm:inline-flex items-center justify-center rounded-full bg-[#0B7A70] px-4 py-1.5 text-[12.5px] font-semibold text-white transition-all hover:bg-[#0D9488] active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Get Help
              </button>

              {/* Language Pill */}
              <div ref={langRef} className="relative">
                <button
                  type="button"
                  aria-label="Site language"
                  aria-expanded={langOpen}
                  onClick={() => setLangOpen((v) => !v)}
                  className="inline-flex items-center gap-1 rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[11.5px] font-semibold uppercase tracking-wide text-[#f5f5f7] hover:bg-white/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Globe className="h-3 w-3 text-[#14B8A6]" />
                  <span>{localeOption.shortLabel}</span>
                </button>

                {langOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 text-[#1d1d1f] shadow-2xl">
                    <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-[#6e6e73]">
                      Official &amp; Regional Editions (11)
                    </p>
                    <div className="mt-1.5 max-h-72 overflow-y-auto space-y-0.5">
                      {SUPPORTED_LOCALES.map((loc) => (
                        <button
                          key={loc.code}
                          type="button"
                          onClick={() => {
                            setLocale(loc.code);
                            setLangOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                            locale === loc.code
                              ? 'bg-[#0B7A70] font-semibold text-white'
                              : 'text-[#1d1d1f] hover:bg-[#f5f5f7]'
                          }`}
                        >
                          <span>{loc.name}</span>
                          <span className="font-mono text-[11px] opacity-75">{loc.shortLabel}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Find a service pill button matching button.wps-open-finder */}
              <button
                type="button"
                onClick={onOpenFinder}
                aria-label="Find a service"
                className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[#0D9488] bg-[#0B7A70] px-3.5 py-1.5 text-[12px] font-semibold text-white hover:bg-[#0D9488] active:scale-[0.97] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Search className="h-3.5 w-3.5" />
                <span>Find a service</span>
              </button>

              <button
                type="button"
                onClick={onOpenLiveChat}
                className="hidden xl:inline-flex items-center rounded-full border border-white/25 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-white/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Live Chat
              </button>

              <button
                type="button"
                aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen((prev) => !prev)}
                className="inline-flex lg:hidden items-center justify-center rounded-lg border border-white/20 p-2 text-white hover:bg-white/10 cursor-pointer min-h-[40px] min-w-[40px]"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>

          {/* Tier 2: Pages sub-navigation strip matching .nav-pages in nav.js / nav.css */}
          <nav
            aria-label="Pages sub-navigation"
            className="hidden lg:flex h-[40px] items-center gap-3.5 overflow-x-auto border-t border-white/10 text-[12.5px] no-scrollbar"
          >
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#94a3b8] whitespace-nowrap shrink-0">
              Pages:
            </span>
            {pageLinks.map((lnk) => {
              const isCurrent =
                activePage === lnk.id &&
                (!lnk.slug || activePage !== 'ads' || lnk.slug === 'emergency-wordpress-support');
              return (
                <button
                  key={`${lnk.id}-${lnk.label}`}
                  type="button"
                  onClick={() => handleNav(lnk.id, lnk.slug)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    lnk.isAdmin
                      ? activePage === 'admin' || activePage === 'ops-portal'
                        ? 'font-semibold text-[#5eead4]'
                        : 'text-[#5eead4]/85 hover:text-[#5eead4]'
                      : isCurrent
                        ? 'font-semibold text-white'
                        : 'text-[#f5f5f7]/80 hover:text-[#14B8A6]'
                  }`}
                >
                  {lnk.isAdmin && <ShieldCheck className="mr-1 inline h-3 w-3" />}
                  {lnk.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <nav aria-label="Mobile navigation" className="border-t border-white/10 bg-[#0b0b0d] px-4 py-4 lg:hidden">
            <div className="mb-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenFinder();
                }}
                className="flex flex-1 items-center justify-between rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs text-white"
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="h-3.5 w-3.5 text-[#14B8A6]" />
                  <span>Find a service (575+ pages)</span>
                </span>
                <span className="font-mono text-[10px] text-white/60">⌘K</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setMegaOpen(true);
                }}
                className="rounded-xl border border-[#0D9488] bg-[#0B7A70] px-3 py-2.5 text-xs font-semibold text-white"
              >
                All Services ▾
              </button>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {pageLinks.concat([{ id: 'ops-portal', label: 'Ops Portal & CRM', isAdmin: true }]).map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={`${item.id}-${item.label}`}
                    type="button"
                    onClick={() => handleNav(item.id, item.slug)}
                    className={`rounded-lg px-3 py-2.5 text-left text-xs font-medium min-h-[42px] ${
                      isActive ? 'bg-[#0B7A70] text-white font-semibold' : 'bg-white/5 text-white/85 hover:bg-white/10'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenLiveChat();
                }}
                className="flex-1 rounded-full bg-[#0B7A70] px-4 py-2.5 text-center text-xs font-semibold text-white"
              >
                Start Live Chat
              </button>
              <button
                type="button"
                onClick={() => handleNav('contact')}
                className="rounded-full border border-white/25 px-4 py-2.5 text-center text-xs font-semibold text-white"
              >
                Get Help
              </button>
            </div>
          </nav>
        )}
      </header>

      {/* Full-Screen Dark Apple-Style "All Services" Mega Menu Overlay matching mega.js & animations.css */}
      {megaOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All services"
          className={`mega-overlay is-open ${megaCollapsed ? 'is-collapsed' : ''}`}
        >
          <div className="mega-inner">
            <div className="mega-top">
              <h2>All services</h2>
              <span className="mega-count">{totalVisibleCount} services &amp; hubs</span>
              <span className="mega-sp" />
              <input
                ref={megaInputRef}
                type="search"
                value={megaQuery}
                onChange={(e) => setMegaQuery(e.target.value)}
                placeholder={`Search ${allServices.length || 138}+ services...`}
                aria-label="Search services"
                className="mega-search"
              />
              <button
                type="button"
                aria-expanded={!megaCollapsed}
                onClick={() => setMegaCollapsed((c) => !c)}
                className="mega-collapse"
              >
                {megaCollapsed ? '▢ Expand menu' : '▁ Minimize menu'}
              </button>
              <button type="button" onClick={() => setMegaOpen(false)} className="mega-close">
                Close
              </button>
            </div>

            {!megaCollapsed && (
              <>
                <div className="mega-tabs" role="tablist">
                  <button
                    type="button"
                    onClick={() => setMegaTab('all')}
                    className={`mega-tab ${megaTab === 'all' ? 'on' : ''}`}
                  >
                    All
                  </button>
                  {megaCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMegaTab(cat)}
                      className={`mega-tab ${megaTab === cat ? 'on' : ''}`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="mega-actions">
                  <a
                    href="#services"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('services');
                    }}
                  >
                    Full catalog (138+)
                  </a>
                  <a
                    href="#ads"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('ads', 'emergency-wordpress-support');
                    }}
                  >
                    Google Ads Pages (7)
                  </a>
                  <a
                    href="#lp"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('lp', 'wordpress-maintenance-plans');
                    }}
                  >
                    Landing Pages (9)
                  </a>
                  <a
                    href="#blog"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('help-articles');
                    }}
                  >
                    Blog (128+)
                  </a>
                  <a
                    href="#site-check"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('site-check');
                    }}
                  >
                    Free site check
                  </a>
                  <a
                    href="#ai-directory"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('ai-directory');
                    }}
                  >
                    AI Directory (180+)
                  </a>
                  <a
                    href="#admin"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('admin');
                    }}
                  >
                    Admin Console
                  </a>
                  <a
                    href="#ops-portal"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('ops-portal');
                    }}
                  >
                    Ops Portal CRM
                  </a>
                  <a
                    href="#about"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNav('about');
                    }}
                  >
                    About
                  </a>
                </div>

                {groupedMega.length === 0 ? (
                  <div className="mega-empty">
                    No services matched “{megaQuery}”. Open the{' '}
                    <a
                      href="#finder"
                      onClick={(e) => {
                        e.preventDefault();
                        setMegaOpen(false);
                        onOpenFinder();
                      }}
                    >
                      full 575+ page finder (⌘K)
                    </a>
                    .
                  </div>
                ) : (
                  <div className="mega-cats">
                    {groupedMega.map(([cat, list], catIdx) => (
                      <section
                        key={cat}
                        className="mega-cat"
                        style={{ '--ci': catIdx } as React.CSSProperties}
                      >
                        <div className="mega-cat-head">
                          <span className="mega-cat-name">{cat}</span>
                          <span className="mega-cat-n">{list.length}</span>
                        </div>
                        <ul>
                          {list.map((item) => (
                            <li key={`${item.page}-${item.slug || item.title}`}>
                              <a
                                href={`#${item.slug || item.page}`}
                                title={item.title}
                                onClick={(e) => {
                                  e.preventDefault();
                                  handleNav(item.page, item.slug);
                                }}
                              >
                                {item.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
