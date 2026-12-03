import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Handshake, Lock, X } from 'lucide-react';
import { TRADES, TradeId } from './data/trades';
import { UserRole, updateQuoteInFirestoreByAdmin } from './lib/firebase';
import { updateStoredQuote } from './lib/quoteStorage';
import { verifyPaystackTransaction } from './lib/paystackClient';
import { fetchLiveRatesFromAppsScript, loadCachedLiveRates } from './lib/liveRates';
import { useAuth } from './context/AuthContext';
import { Header, NavPage } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { TrustStrip } from './components/TrustStrip';
import { QuoteLogoStudio } from './components/QuoteLogoStudio';
import { TradesGrid } from './components/TradesGrid';
import { WalkthroughAndFaq } from './components/WalkthroughAndFaq';
import { Footer } from './components/Footer';
import { CurrencyCode, getStoredCurrency, setStoredCurrency } from './lib/currency';
import { WhatsAppAdvisorChat } from './components/WhatsAppAdvisorChat';
import { RoleCardsSection } from './components/RoleCardsSection';
import { OfflineIndicator } from './components/OfflineIndicator';

const ShopsPage = lazy(() => import('./components/ShopsPage').then((m) => ({ default: m.ShopsPage })));
const ContractorsPage = lazy(() => import('./components/ContractorsPage').then((m) => ({ default: m.ContractorsPage })));
const VendorDashboard = lazy(() => import('./components/VendorDashboard').then((m) => ({ default: m.VendorDashboard })));
const OwnerDispatchDesk = lazy(() => import('./components/OwnerDispatchDesk').then((m) => ({ default: m.OwnerDispatchDesk })));
const SampleQuoteModal = lazy(() => import('./components/SampleQuoteModal').then((m) => ({ default: m.SampleQuoteModal })));
const GeminiAdvisorChat = lazy(() => import('./components/GeminiAdvisorChat').then((m) => ({ default: m.GeminiAdvisorChat })));
const LoginPage = lazy(() => import('./components/LoginPage').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./components/SignupPage').then((m) => ({ default: m.SignupPage })));
const WorkspacePortal = lazy(() => import('./components/WorkspacePortal').then((m) => ({ default: m.WorkspacePortal })));
const PartnersPage = lazy(() => import('./components/PartnersPage').then((m) => ({ default: m.PartnersPage })));
const ToolkitsPage = lazy(() => import('./components/ToolkitsPage').then((m) => ({ default: m.ToolkitsPage })));

export type { NavPage };

export interface ShopPreset {
  name: string;
  tagline: string;
  contact: string;
}

const PARTNER_STORAGE_KEY = 'bsk_partner_name';

function shouldOpenOwnerFromUrl(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#owner' || hash === '#owner-desk' || params.get('owner') === '1';
}

function getInitialPartnerName(): string {
  if (typeof window === 'undefined') return '';
  const params = new URLSearchParams(window.location.search);
  const urlPartner = (params.get('partner') || params.get('shop') || '').trim();
  if (urlPartner) {
    try {
      window.sessionStorage.setItem(PARTNER_STORAGE_KEY, urlPartner);
    } catch {
      // ignore storage errors
    }
    return urlPartner;
  }
  try {
    return window.sessionStorage.getItem(PARTNER_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function getPageFromPathname(pathname: string): NavPage {
  const normalized = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/login') return 'login';
  if (normalized === '/signup') return 'signup';
  if (normalized === '/portal') return 'portal';
  if (normalized === '/partners') return 'partners';
  if (normalized === '/toolkits') return 'toolkits';
  if (normalized === '/shops') return 'shops';
  if (normalized === '/contractors') return 'contractors';
  if (normalized === '/vendor') return 'vendor';
  if (normalized === '/trades') return 'trades';
  if (normalized === '/faq') return 'faq';
  return 'home';
}

function getPathForPage(page: NavPage): string {
  switch (page) {
    case 'login':
      return '/login';
    case 'signup':
      return '/signup';
    case 'portal':
      return '/portal';
    case 'partners':
      return '/partners';
    case 'toolkits':
      return '/toolkits';
    case 'shops':
      return '/shops';
    case 'contractors':
      return '/contractors';
    case 'vendor':
      return '/vendor';
    case 'trades':
      return '/trades';
    case 'faq':
      return '/faq';
    default:
      return '/';
  }
}

export default function App() {
  const {
    user,
    profile,
    authReady,
    profileLoading,
    isVendor,
    needsOnboarding,
    switchUserRole,
    sessionTimeoutNotice,
    clearSessionTimeoutNotice,
  } = useAuth();

  const [activePage, setActivePage] = useState<NavPage>(() =>
    typeof window !== 'undefined' ? getPageFromPathname(window.location.pathname) : 'home'
  );
  const [signupInitialRole, setSignupInitialRole] = useState<UserRole>('customer');
  const [selectedTradeId, setSelectedTradeId] = useState<TradeId>('roof');
  const [shopPreset, setShopPreset] = useState<ShopPreset | null>(null);
  const [partnerName, setPartnerName] = useState<string>(getInitialPartnerName);
  const [defaultWhiteLabel, setDefaultWhiteLabel] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('open') === 'whitelabel' || window.location.hash.toLowerCase() === '#whitelabel';
  });
  const [sampleModalOpen, setSampleModalOpen] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [ownerPortalOpen, setOwnerPortalOpen] = useState<boolean>(shouldOpenOwnerFromUrl);
  const [dispatchRefresh, setDispatchRefresh] = useState(0);
  const [paystackBannerMsg, setPaystackBannerMsg] = useState<string | null>(null);
  const [switchingRole, setSwitchingRole] = useState(false);
  const [currency, setCurrency] = useState<CurrencyCode>(getStoredCurrency);

  const handleCurrencyChange = (c: CurrencyCode) => {
    setCurrency(c);
    setStoredCurrency(c);
  };

  const handleSetPartnerName = useCallback((name: string | null) => {
    const clean = (name || '').trim();
    setPartnerName(clean);
    try {
      if (clean) {
        window.sessionStorage.setItem(PARTNER_STORAGE_KEY, clean);
      } else {
        window.sessionStorage.removeItem(PARTNER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Prefetch live Calc.gs unit rates in background on initial mount
  useEffect(() => {
    loadCachedLiveRates();
    void fetchLiveRatesFromAppsScript(5000);
  }, []);

  // Paystack redirect callback auto-verification
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const ref = (
      params.get('paystack_ref') ||
      params.get('reference') ||
      params.get('trxref') ||
      ''
    ).trim();
    const quoteId = (params.get('quote_id') || '').trim();
    if (!ref) return;

    let cancelled = false;
    verifyPaystackTransaction(ref, quoteId || undefined).then(async (res) => {
      if (cancelled) return;
      if (res.verified) {
        const targetQuoteId = res.quoteId || quoteId;
        if (targetQuoteId) {
          updateStoredQuote(targetQuoteId, {
            status: 'dispatched',
            manualHold: false,
            paymentRef: res.reference || ref,
            dispatchedAt: Date.now(),
          });
          try {
            await updateQuoteInFirestoreByAdmin(targetQuoteId, {
              status: 'dispatched',
              manualHold: false,
              dispatchedAt: 'server',
              paymentRef: res.reference || ref,
            });
          } catch {
            // Quote may belong to current user or guest
          }
          setDispatchRefresh((n) => n + 1);
        }
        setPaystackBannerMsg(
          `Paystack Payment Verified ✓ (${res.reference || ref})${
            targetQuoteId ? ` — Quote ${targetQuoteId} Unlocked!` : ' — Exports Unlocked!'
          }`
        );
      } else if (res.message || res.error) {
        setPaystackBannerMsg(res.message || res.error || null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      if (shouldOpenOwnerFromUrl()) {
        setOwnerPortalOpen(true);
      }
    };
    const onPopState = () => {
      const nextPage = getPageFromPathname(window.location.pathname);
      setActivePage(nextPage);
      if (window.location.hash) {
        const targetId = window.location.hash.slice(1);
        window.setTimeout(() => {
          const el = document.getElementById(targetId);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 50);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigateTo = useCallback((page: NavPage, anchorId?: string) => {
    if (page === 'shops' || page === 'vendor') {
      setSignupInitialRole('vendor');
    } else if (page === 'signup') {
      setSignupInitialRole('customer');
    }

    setActivePage(page);
    const targetPath = getPathForPage(page);
    const nextUrl = anchorId ? `${targetPath}#${anchorId}` : targetPath;
    if (window.location.pathname + window.location.hash !== nextUrl) {
      window.history.pushState({ page, anchorId }, '', nextUrl);
    }

    if (anchorId) {
      window.setTimeout(() => {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const selectedTradeName =
    TRADES.find((t) => t.id === selectedTradeId)?.name ?? 'Roofing';

  const handleLoadTradeInStudio = (id: TradeId) => {
    setSelectedTradeId(id);
    if (user && profile) {
      navigateTo('portal');
    } else {
      navigateTo('home', 'quote-studio');
    }
  };

  const handleApplyShopPreset = (name: string, tagline: string, contact: string) => {
    setShopPreset({ name, tagline, contact });
    if (user && profile) {
      navigateTo('portal');
    } else {
      navigateTo('home', 'quote-studio');
    }
  };

  const handleSwitchToVendorNow = async () => {
    setSwitchingRole(true);
    try {
      await switchUserRole('vendor');
    } finally {
      setSwitchingRole(false);
    }
  };

  const renderVendorGatedPage = (target: 'shops' | 'vendor') => {
    if (!authReady || profileLoading) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 text-white text-sm">
          Checking vendor access...
        </div>
      );
    }

    if (!user) {
      return (
        <LoginPage
          redirectNotice="Hardware Shops & Vendor Price Sync are reserved for Hardware Vendor accounts. Sign in with Google or switch your workspace role anytime."
          onNavigateHome={() => navigateTo('home')}
          onNavigateSignup={() => {
            setSignupInitialRole('vendor');
            navigateTo('signup');
          }}
          onNavigatePortal={() => navigateTo('portal')}
        />
      );
    }

    if (needsOnboarding || !profile) {
      return (
        <SignupPage
          initialRole="vendor"
          onNavigateHome={() => navigateTo('home')}
          onNavigateLogin={() => navigateTo('login')}
          onNavigatePortal={() => navigateTo(target)}
        />
      );
    }

    if (!isVendor) {
      return (
        <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-[#0B192C] text-[#D4AF37] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h1 className="text-xl font-bold text-slate-900">
                Switch to Hardware Vendor Mode
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed">
                Your signed-in Google account ({user.email}) can use Customer, Contractor, and
                Hardware Vendor tools anytime. Switch your workspace to{' '}
                <strong>Hardware Vendor</strong> to sync live yard rates or list your hardware yard.
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={switchingRole}
                onClick={handleSwitchToVendorNow}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                {switchingRole
                  ? 'Switching to Hardware Vendor...'
                  : 'Switch Workspace to Hardware Vendor Mode'}
              </button>
              <button
                type="button"
                onClick={() => navigateTo('portal')}
                className="w-full py-2.5 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Open My Workspace
              </button>
            </div>
          </div>
        </section>
      );
    }

    if (target === 'shops') {
      return (
        <ShopsPage
          onApplyShopPreset={handleApplyShopPreset}
          onNavigateHome={() => navigateTo('portal')}
          onNavigateVendor={() => navigateTo('vendor')}
        />
      );
    }

    return <VendorDashboard onNavigateStudio={() => navigateTo('portal')} />;
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-[#07101D] text-slate-900">
      {/* Sitewide Spanning Construction Crane Backdrop */}
      <div
        className="fixed inset-0 z-0 pointer-events-none no-print overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/aistudio/buildsmart-new-01-low-angle-crane_8185fcd1.jpg')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#07101D]/50 via-[#0B192C]/68 to-[#07101D]/85" />
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header
          activePage={activePage}
          onNavigate={navigateTo}
          currency={currency}
          onCurrencyChange={handleCurrencyChange}
        />

        {/* Inactivity Session Timeout Alert Banner */}
        {sessionTimeoutNotice && (
          <div className="bg-amber-600 border-b border-amber-400 text-white no-print">
            <div className="max-w-[1200px] mx-auto px-6 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold">
                <Lock className="w-4 h-4 shrink-0" />
                <span>{sessionTimeoutNotice}</span>
              </div>
              <button
                type="button"
                onClick={clearSessionTimeoutNotice}
                aria-label="Dismiss session timeout message"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Dynamic Co-Branded Partner Top Banner (?partner=... or ?shop=...) */}
        {partnerName && (
          <div className="bg-[#0B192C] border-b border-[#D4AF37]/70 text-white no-print">
            <div className="max-w-[1200px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold text-[#F3E5AB]">
                <Handshake className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>
                  Official Building Budget Desk ·{' '}
                  <strong className="text-white">{partnerName}</strong> × BuildSmart Kenya
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleSetPartnerName(null)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-slate-200 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        )}

        {/* Automatic Paystack Callback Verification Banner */}
        {paystackBannerMsg && (
          <div className="bg-emerald-700 border-b border-emerald-400 text-white no-print">
            <div className="max-w-[1200px] mx-auto px-6 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{paystackBannerMsg}</span>
              </div>
              <button
                type="button"
                onClick={() => setPaystackBannerMsg(null)}
                aria-label="Dismiss payment verification message"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <main className="flex-1">
          <Suspense fallback={null}>
          {activePage === 'login' ? (
            <LoginPage
              onNavigateHome={() => navigateTo('home')}
              onNavigateSignup={() => navigateTo('signup')}
              onNavigatePortal={() => navigateTo('portal')}
            />
          ) : activePage === 'signup' ? (
            <SignupPage
              initialRole={signupInitialRole}
              onNavigateHome={() => navigateTo('home')}
              onNavigateLogin={() => navigateTo('login')}
              onNavigatePortal={() => navigateTo('portal')}
            />
          ) : activePage === 'portal' ? (
            <WorkspacePortal
              selectedTradeId={selectedTradeId}
              onSelectTradeId={setSelectedTradeId}
              shopPreset={shopPreset}
              partnerName={partnerName}
              defaultWhiteLabel={defaultWhiteLabel}
              onApplyShopPreset={handleApplyShopPreset}
              onClearShopPreset={() => setShopPreset(null)}
              onOpenSampleModal={() => setSampleModalOpen(true)}
              onQuoteSubmitted={() => setDispatchRefresh((n) => n + 1)}
              dispatchRefreshSignal={dispatchRefresh}
              onNavigateLogin={() => navigateTo('login')}
              onNavigateSignup={() => navigateTo('signup')}
              onNavigateHome={() => navigateTo('home')}
              onNavigateShops={() => navigateTo('shops', 'partner-yard-form')}
            />
          ) : activePage === 'partners' ? (
            <PartnersPage
              onApplyPartnerDemo={(partner) => {
                handleSetPartnerName(partner);
                navigateTo('home', 'quote-studio');
              }}
              onNavigateStudio={() => {
                setDefaultWhiteLabel(false);
                navigateTo('home', 'quote-studio');
              }}
              onNavigateWhiteLabelStudio={() => {
                setDefaultWhiteLabel(true);
                navigateTo('home', 'quote-studio');
              }}
            />
          ) : activePage === 'toolkits' ? (
            <ToolkitsPage
              onNavigateStudio={() => navigateTo('home', 'quote-studio')}
            />
          ) : activePage === 'shops' ? (
            renderVendorGatedPage('shops')
          ) : activePage === 'vendor' ? (
            renderVendorGatedPage('vendor')
          ) : activePage === 'contractors' ? (
            <ContractorsPage
              partnerName={partnerName}
              onNavigateHome={() => navigateTo('home', 'quote-studio')}
              onNavigateShops={() => navigateTo('shops', 'partner-yard-form')}
            />
          ) : activePage === 'trades' ? (
            <div className="pt-14 pb-12 max-w-[1200px] mx-auto px-6">
              <TradesGrid onLoadTradeInStudio={handleLoadTradeInStudio} />
            </div>
          ) : activePage === 'faq' ? (
            <div className="pt-16">
              <WalkthroughAndFaq />
            </div>
          ) : (
            <>
              <HeroSection onOpenSampleModal={() => setSampleModalOpen(true)} />
              <TrustStrip />
              <RoleCardsSection
                onSelectRole={(role) => {
                  setSignupInitialRole(role);
                  navigateTo('signup');
                }}
              />
              <QuoteLogoStudio
                selectedTradeId={selectedTradeId}
                onSelectTradeId={setSelectedTradeId}
                shopPreset={shopPreset}
                partnerName={partnerName}
                defaultWhiteLabel={defaultWhiteLabel}
                onClearShopPreset={() => setShopPreset(null)}
                onOpenSampleModal={() => setSampleModalOpen(true)}
                onQuoteSubmitted={() => setDispatchRefresh((n) => n + 1)}
                dispatchRefreshSignal={dispatchRefresh}
                onNavigateVendor={() => navigateTo('vendor')}
                onNavigateShops={() => navigateTo('shops', 'partner-yard-form')}
              />
              <WalkthroughAndFaq />
            </>
          )}
          </Suspense>
        </main>
        <Footer
          onOpenOwnerPortal={() => setOwnerPortalOpen(true)}
          onNavigate={navigateTo}
        />
        <Suspense fallback={null}>
          {ownerPortalOpen && (
            <OwnerDispatchDesk
              open={ownerPortalOpen}
              onClose={() => setOwnerPortalOpen(false)}
              refreshSignal={dispatchRefresh}
              onQuotesChanged={() => setDispatchRefresh((n) => n + 1)}
            />
          )}
          {sampleModalOpen && (
            <SampleQuoteModal
              open={sampleModalOpen}
              onClose={() => setSampleModalOpen(false)}
              onRequestQuote={() => {
                setSampleModalOpen(false);
                handleLoadTradeInStudio('roof');
              }}
            />
          )}
          {advisorOpen && (
            <GeminiAdvisorChat
              open={advisorOpen}
              onOpenChange={setAdvisorOpen}
              activeTradeName={selectedTradeName}
            />
          )}
        </Suspense>
        <WhatsAppAdvisorChat onOpenAdvisor={() => setAdvisorOpen(true)} />
        <OfflineIndicator />
      </div>
    </div>
  );
}
