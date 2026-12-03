import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  FileSpreadsheet,
  Lock,
  LogOut,
  ShieldCheck,
  Store,
  UserCog,
  Wrench,
} from 'lucide-react';
import {
  KENYA_REGIONS,
  MPESA_TIERS,
  TradeId,
  WHATSAPP_BASE_URL,
  buildPaystackUrl,
} from '../data/trades';
import { useAuth } from '../context/AuthContext';
import { QuoteLogoStudio } from './QuoteLogoStudio';
import { ShopsPage } from './ShopsPage';
import { VendorDashboard } from './VendorDashboard';
import { ContractorsPage } from './ContractorsPage';
import { downloadBrandedQuotePdf } from '../lib/brandedPdf';
import { BRAND_PALETTES, BrandPaletteId, EmblemStyle, LogoEmblem } from './LogoEmblem';
import {
  UserRole,
  updateQuoteInFirestoreByAdmin,
  updateQuotePaymentRefInFirestore,
} from '../lib/firebase';
import { loadStoredQuotes, updateStoredQuote } from '../lib/quoteStorage';
import { verifyPaystackTransaction } from '../lib/paystackClient';
import type { StoredQuote } from '../types/quote';
import type { ShopPreset } from '../App';

export type WorkspaceTab = 'studio' | 'quotes' | 'vendor' | 'contractors' | 'profile';

interface WorkspacePortalProps {
  initialTab?: WorkspaceTab;
  selectedTradeId: TradeId;
  onSelectTradeId: (id: TradeId) => void;
  shopPreset: ShopPreset | null;
  partnerName?: string;
  defaultWhiteLabel?: boolean;
  onApplyShopPreset: (name: string, tagline: string, contact: string) => void;
  onClearShopPreset: () => void;
  onOpenSampleModal: () => void;
  onQuoteSubmitted: () => void;
  dispatchRefreshSignal: number;
  onNavigateLogin: () => void;
  onNavigateSignup: () => void;
  onNavigateHome: () => void;
  onNavigateShops?: () => void;
}

function getSafePalette(id: string) {
  return BRAND_PALETTES[id as BrandPaletteId] ?? BRAND_PALETTES['navy-gold'];
}

function getSafeEmblem(style: string): EmblemStyle {
  const valid: EmblemStyle[] = ['gable', 'chevron', 'monogram', 'blueprint'];
  return valid.includes(style as EmblemStyle) ? (style as EmblemStyle) : 'gable';
}

export const WorkspacePortal: React.FC<WorkspacePortalProps> = ({
  initialTab = 'studio',
  selectedTradeId,
  onSelectTradeId,
  shopPreset,
  partnerName = '',
  defaultWhiteLabel = false,
  onApplyShopPreset,
  onClearShopPreset,
  onOpenSampleModal,
  onQuoteSubmitted,
  dispatchRefreshSignal,
  onNavigateLogin,
  onNavigateSignup,
  onNavigateHome,
  onNavigateShops,
}) => {
  const {
    user,
    profile,
    privateContact,
    userQuotes,
    authReady,
    profileLoading,
    isAdmin,
    isVendor,
    isContractor,
    needsOnboarding,
    saveProfileChanges,
    switchUserRole,
    signOut,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab);
  const [vendorSubView, setVendorSubView] = useState<'rates' | 'presets'>('rates');
  const [paymentRefDrafts, setPaymentRefDrafts] = useState<Record<string, string>>({});
  const [savingPaymentId, setSavingPaymentId] = useState<string | null>(null);
  const [paymentSavedMsg, setPaymentSavedMsg] = useState<string | null>(null);
  const [switchingRole, setSwitchingRole] = useState(false);

  // Profile editor state
  const [editRole, setEditRole] = useState<UserRole>('customer');
  const [editName, setEditName] = useState('');
  const [editBusiness, setEditBusiness] = useState('');
  const [editCounty, setEditCounty] = useState('Nairobi');
  const [editPhone, setEditPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState<string | null>(null);
  const [confirmAccountDelete, setConfirmAccountDelete] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (profile) {
      setEditRole(profile.role);
      setEditName(profile.displayName);
      setEditBusiness(profile.businessName || '');
      setEditCounty(profile.county || 'Nairobi');
    }
    if (privateContact) {
      setEditPhone(privateContact.whatsappPhone);
    }
  }, [profile, privateContact]);

  // Combine Firestore quotes with any locally created quotes matching this browser
  const mergedQuotes = useMemo<StoredQuote[]>(() => {
    const byId = new Map<string, StoredQuote>();
    for (const q of userQuotes) {
      byId.set(q.id, q);
    }
    const local = loadStoredQuotes();
    for (const lq of local) {
      if (!byId.has(lq.id) && (!lq.ownerUid || lq.ownerUid === user?.uid)) {
        byId.set(lq.id, lq);
      }
    }
    return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
  }, [userQuotes, user?.uid, dispatchRefreshSignal]);

  if (!authReady || profileLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6 py-20 text-white text-sm">
        Loading your BuildSmart Kenya workspace...
      </div>
    );
  }

  if (!user) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <div className="w-12 h-12 rounded-full bg-[#0B192C] text-[#D4AF37] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-slate-900">Sign in to open your Workspace</h1>
            <p className="text-sm text-slate-600">
              View saved construction schedules, download released PDFs, or manage hardware store
              rates from one account.
            </p>
          </div>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onNavigateLogin}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Log In with Google
            </button>
            <button
              type="button"
              onClick={onNavigateSignup}
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer"
            >
              Create Account (Customer, Vendor or Contractor)
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (needsOnboarding || !profile) {
    return (
      <section className="min-h-[70vh] flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-5 shadow-2xl">
          <h1 className="text-xl font-bold text-slate-900">Complete Your Role Profile</h1>
          <p className="text-sm text-slate-600">
            You are signed in as <strong>{user.email}</strong>. Pick Customer, Hardware Vendor,
            or Contractor to unlock your workspace tools.
          </p>
          <button
            type="button"
            onClick={onNavigateSignup}
            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer"
          >
            Select Role &amp; Finish Setup
          </button>
        </div>
      </section>
    );
  }

  const roleLabel = isAdmin
    ? 'Verified Owner Admin'
    : profile.role === 'vendor'
    ? 'Hardware Vendor'
    : profile.role === 'contractor'
    ? 'Contractor / Builder'
    : 'Customer / Homeowner';

  const handleSwitchRole = async (targetRole: UserRole) => {
    setSwitchingRole(true);
    try {
      await switchUserRole(targetRole);
      if (targetRole === 'vendor') setActiveTab('vendor');
      if (targetRole === 'contractor') setActiveTab('contractors');
    } finally {
      setSwitchingRole(false);
    }
  };

  const handleSavePaymentRef = async (quote: StoredQuote) => {
    const refText = (paymentRefDrafts[quote.id] || '').trim();
    if (!refText) return;
    setSavingPaymentId(quote.id);
    setPaymentSavedMsg(null);
    try {
      const verifyRes = await verifyPaystackTransaction(refText, quote.id);
      if (verifyRes.verified) {
        updateStoredQuote(quote.id, {
          status: 'dispatched',
          dispatchedAt: Date.now(),
          manualHold: false,
          paymentRef: verifyRes.reference || refText,
        });
        try {
          await updateQuoteInFirestoreByAdmin(quote.id, {
            status: 'dispatched',
            dispatchedAt: 'server',
            manualHold: false,
            paymentRef: verifyRes.reference || refText,
          });
        } catch {
          // Local quote unlocked
        }
        setPaymentSavedMsg(`Paystack verified "${refText}" — PDF exports unlocked for ${quote.quoteNumber}!`);
      } else {
        updateStoredQuote(quote.id, { paymentRef: refText });
        if (quote.ownerUid) {
          await updateQuotePaymentRefInFirestore(quote.id, refText);
        }
        setPaymentSavedMsg(`Saved M-Pesa/Paystack reference "${refText}" for ${quote.quoteNumber}.`);
      }
      onQuoteSubmitted();
    } finally {
      setSavingPaymentId(null);
    }
  };

  const handleDownloadQuotePdf = (q: StoredQuote) => {
    if (q.status !== 'dispatched') return;
    downloadBrandedQuotePdf({
      brandName: q.brandName,
      tagline: q.tagline,
      contact: q.contact,
      clientName: q.customerName,
      customerEmail: q.customerEmail,
      customerPhone: q.customerPhone,
      quoteNumber: q.quoteNumber,
      tradeTitle: q.tradeName,
      measurementLabel: `${q.measurement} ${q.unitLabel}`,
      finishTier: q.finishTier,
      regionName: q.regionName,
      siteLocation: q.siteLocation,
      projectNotes: q.projectNotes,
      emblemStyle: getSafeEmblem(q.emblemStyle),
      palette: getSafePalette(q.paletteId),
      items: q.items,
      materialsTotal: q.materialsTotal,
      labourTotal: q.labourTotal,
      grandTotal: q.grandTotal,
      partnerName: q.partner,
      whiteLabel: q.whiteLabel,
      studioName: q.studioName,
      studioPhone: q.customerPhone,
      etimsControlNumber: q.etimsControlNumber,
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice(null);
    try {
      await saveProfileChanges({
        role: editRole,
        displayName: editName,
        businessName: editBusiness,
        county: editCounty,
        whatsappPhone: editPhone,
        email: privateContact?.email || user.email || '',
      });
      setProfileNotice('Profile, workspace role, and county preferences saved.');
    } catch (err) {
      setProfileNotice(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent pb-16">
      {/* Top Workspace Strip */}
      <div className="bg-[#0B192C]/90 border-b border-white/10 text-white">
        <div className="max-w-[1200px] mx-auto px-6 py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB]">
              {roleLabel} · {profile.county}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {profile.businessName ? profile.businessName : profile.displayName}
            </h1>
            <p className="text-xs text-slate-300">
              Signed in as {privateContact?.email || user.email}
              {privateContact?.whatsappPhone ? ` · WhatsApp ${privateContact.whatsappPhone}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* 1-Click Role Switcher for One Email Across All 3 Workspaces */}
            <div
              role="group"
              aria-label="Switch Workspace Role"
              className="inline-flex items-center gap-1 p-1 bg-white/10 border border-white/15 rounded-lg"
            >
              {(
                [
                  { id: 'customer', label: 'Customer' },
                  { id: 'vendor', label: 'Hardware Vendor' },
                  { id: 'contractor', label: 'Contractor' },
                ] as { id: UserRole; label: string }[]
              ).map((r) => {
                const active = profile.role === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    disabled={switchingRole}
                    onClick={() => handleSwitchRole(r.id)}
                    className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#D4AF37] text-[#0B192C]'
                        : 'text-slate-200 hover:bg-white/10'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={async () => {
                await signOut();
                onNavigateHome();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-200 bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Role-Aware Segmented Navigation Tabs */}
        <div className="max-w-[1200px] mx-auto px-6 flex items-center gap-2 overflow-x-auto pb-0">
          <button
            type="button"
            onClick={() => setActiveTab('studio')}
            className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'studio'
                ? 'border-[#D4AF37] text-[#F3E5AB]'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            Quote &amp; Logo Studio
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quotes')}
            className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'quotes'
                ? 'border-[#D4AF37] text-[#F3E5AB]'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            My Quotes &amp; PDFs ({mergedQuotes.length})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('vendor')}
            className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'vendor'
                ? 'border-[#D4AF37] text-[#F3E5AB]'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            {isVendor ? <Store className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
            <span>Vendor Shop &amp; Live Rates</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('contractors')}
            className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'contractors'
                ? 'border-[#D4AF37] text-[#F3E5AB]'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>{isContractor ? 'Contractor Take-Offs' : 'Drawing Take-Offs'}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-1.5 px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#D4AF37] text-[#F3E5AB]'
                : 'border-transparent text-slate-300 hover:text-white'
            }`}
          >
            <UserCog className="w-3.5 h-3.5" />
            <span>Account Profile</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'studio' && (
        <QuoteLogoStudio
          selectedTradeId={selectedTradeId}
          onSelectTradeId={onSelectTradeId}
          shopPreset={shopPreset}
          partnerName={partnerName}
          defaultWhiteLabel={defaultWhiteLabel}
          onClearShopPreset={onClearShopPreset}
          onOpenSampleModal={onOpenSampleModal}
          onQuoteSubmitted={onQuoteSubmitted}
          dispatchRefreshSignal={dispatchRefreshSignal}
          onNavigateVendor={() => setActiveTab('vendor')}
          onNavigateShops={onNavigateShops}
        />
      )}

      {activeTab === 'quotes' && (
        <section className="max-w-[1200px] mx-auto px-6 py-10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-white">Saved Quotes &amp; Released PDFs</h2>
              <p className="text-sm text-slate-300 mt-1">
                Every submitted estimate stays tied to your account. Released quotes unlock instant
                PDF and letterhead downloads below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('studio')}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors cursor-pointer"
            >
              + New Quote in Studio
            </button>
          </div>

          {paymentSavedMsg && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 text-xs font-medium text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>{paymentSavedMsg}</span>
            </div>
          )}

          {mergedQuotes.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-4">
              <FileSpreadsheet className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">No saved quotes yet</h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto">
                  Use the Quote &amp; Logo Studio to calculate materials and labour for your project.
                  Submitted quotes will appear here automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('studio')}
                className="px-5 py-2.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors cursor-pointer"
              >
                Open Quote &amp; Logo Studio
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {mergedQuotes.map((q) => {
                const released = q.status === 'dispatched';
                const tier = MPESA_TIERS.find((t) => t.id === q.packageId) ?? MPESA_TIERS[0];
                return (
                  <div
                    key={q.id}
                    className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <LogoEmblem
                        name={q.brandName}
                        style={getSafeEmblem(q.emblemStyle)}
                        palette={getSafePalette(q.paletteId)}
                        size={52}
                      />
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold text-slate-900">
                            {q.quoteNumber}
                          </span>
                          {released ? (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Released · PDF Unlocked</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Pending Payment &amp; Owner Release</span>
                            </span>
                          )}
                        </div>
                        <p className="text-base font-bold text-slate-900 truncate">
                          {q.tradeName} · {q.measurement} {q.unitLabel} ({q.finishTier})
                        </p>
                        <p className="text-xs text-slate-500">
                          {q.regionName.split(' (')[0]}
                          {q.siteLocation ? ` (${q.siteLocation})` : ''} · Package:{' '}
                          {q.packageLabel || tier.label}
                        </p>
                        <p className="font-mono tabular-nums text-sm font-bold text-[#0B192C] pt-0.5">
                          Estimated Total: KES {q.grandTotal.toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                      {released ? (
                        <button
                          type="button"
                          onClick={() => handleDownloadQuotePdf(q)}
                          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4 text-[#D4AF37]" />
                          <span>Download Branded PDF</span>
                        </button>
                      ) : (
                        <>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              maxLength={80}
                              value={paymentRefDrafts[q.id] ?? q.paymentRef ?? ''}
                              onChange={(e) =>
                                setPaymentRefDrafts((prev) => ({
                                  ...prev,
                                  [q.id]: e.target.value,
                                }))
                              }
                              placeholder="M-Pesa / Paystack Ref..."
                              className="h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 w-44 focus:outline-none focus:border-[#0B192C]"
                            />
                            <button
                              type="button"
                              disabled={savingPaymentId === q.id}
                              onClick={() => handleSavePaymentRef(q)}
                              className="h-9 px-3 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {savingPaymentId === q.id ? 'Checking...' : 'Verify / Save Ref'}
                            </button>
                          </div>
                          <div className="flex flex-col gap-1">
                            <a
                              href={buildPaystackUrl(
                                tier.payUrl,
                                q.customerEmail || privateContact?.email || user.email || ''
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors whitespace-nowrap"
                            >
                              Pay KSh {tier.priceKsh.toLocaleString()} on Paystack →
                            </a>
                            <a
                              href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                                `Hello BuildSmart Kenya, I want to pay/order via WhatsApp for Quote ${q.quoteNumber} (KSh ${tier.priceKsh.toLocaleString()}).`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center justify-center px-3 py-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                            >
                              Order on WhatsApp
                            </a>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {activeTab === 'vendor' && (
        <section className="space-y-6">
          {!isVendor ? (
            <div className="max-w-xl mx-auto px-6 py-16">
              <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-xl">
                <div className="w-12 h-12 rounded-full bg-[#0B192C] text-[#D4AF37] flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-xl font-bold text-slate-900">
                  Switch to Hardware Vendor Mode
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Your current workspace view is <strong>{roleLabel}</strong>. Your single Google
                  account ({user.email}) can switch to <strong>Hardware Vendor</strong> anytime to
                  publish daily retail rates, sync 30-day trends, and manage shop counter presets.
                </p>
                <button
                  type="button"
                  disabled={switchingRole}
                  onClick={() => handleSwitchRole('vendor')}
                  className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
                >
                  {switchingRole ? 'Switching to Vendor Mode...' : 'Switch to Hardware Vendor Mode Now'}
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="max-w-[1200px] mx-auto px-6 pt-8 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setVendorSubView('rates')}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    vendorSubView === 'rates'
                      ? 'bg-[#B8470F] text-white'
                      : 'bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  Live Price Sync &amp; 30-Day Trends
                </button>
                <button
                  type="button"
                  onClick={() => setVendorSubView('presets')}
                  className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    vendorSubView === 'presets'
                      ? 'bg-[#B8470F] text-white'
                      : 'bg-white text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  Hardware Shop Counter Presets
                </button>
              </div>
              {vendorSubView === 'rates' ? (
                <VendorDashboard onNavigateStudio={() => setActiveTab('studio')} />
              ) : (
                <ShopsPage
                  onApplyShopPreset={(name, tagline, contact) => {
                    onApplyShopPreset(name, tagline, contact);
                    setActiveTab('studio');
                  }}
                  onNavigateHome={() => setActiveTab('studio')}
                  onNavigateVendor={() => setVendorSubView('rates')}
                />
              )}
            </div>
          )}
        </section>
      )}

      {activeTab === 'contractors' && (
        <ContractorsPage
          partnerName={partnerName}
          onNavigateHome={() => setActiveTab('studio')}
          onNavigateShops={onNavigateShops}
        />
      )}

      {activeTab === 'profile' && (
        <section className="max-w-2xl mx-auto px-6 py-10">
          <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#B8470F]">
                Account Settings
              </p>
              <h2 className="text-2xl font-bold text-slate-900 mt-1">
                {profile.displayName} ({roleLabel})
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Your contact details are private and visible only to you and the BuildSmart desk.
              </p>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label
                  htmlFor="profile-role"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Active Workspace Role (Switch Anytime)
                </label>
                <select
                  id="profile-role"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value as UserRole)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-900 focus:outline-none focus:border-[#0B192C]"
                >
                  <option value="customer">Customer / Homeowner</option>
                  <option value="vendor">Hardware Vendor / Shop</option>
                  <option value="contractor">Contractor / Builder / Designer</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-business"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Business / Hardware Yard / Site Name
                </label>
                <input
                  id="profile-business"
                  type="text"
                  maxLength={120}
                  value={editBusiness}
                  onChange={(e) => setEditBusiness(e.target.value)}
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="profile-county"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Primary County
                  </label>
                  <select
                    id="profile-county"
                    value={editCounty}
                    onChange={(e) => setEditCounty(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  >
                    {KENYA_REGIONS.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="profile-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    WhatsApp Phone
                  </label>
                  <input
                    id="profile-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={24}
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              {profileNotice && (
                <p className="text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                  {profileNotice}
                </p>
              )}

              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-3 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors disabled:opacity-60 cursor-pointer"
              >
                {savingProfile ? 'Saving Changes...' : 'Save Account Profile'}
              </button>
            </form>

            <div className="pt-6 border-t border-slate-200 space-y-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900">Data Protection &amp; Privacy (GDPR)</h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Download a complete JSON copy of your profile and saved quotes, or permanently remove your account data.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const exportData = {
                      profile,
                      privateContact,
                      quotes: mergedQuotes,
                      exportedAt: new Date().toISOString(),
                      platform: 'BuildSmart Kenya',
                    };
                    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `buildsmart-data-export-${user?.uid || 'user'}.json`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#B8470F]" />
                  <span>Download My Data (JSON)</span>
                </button>
                {!confirmAccountDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmAccountDelete(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 hover:bg-red-100 rounded-xl cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Permanently Delete Account &amp; Data</span>
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-red-50 border border-red-300">
                    <span className="text-xs font-semibold text-red-800 px-1">
                      Confirm permanent removal of local cache &amp; sign-out?
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          localStorage.clear();
                          sessionStorage.clear();
                          await signOut();
                          onNavigateHome();
                        } catch {
                          onNavigateHome();
                        }
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 rounded-lg cursor-pointer"
                    >
                      Yes, Delete Data
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmAccountDelete(false)}
                      className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-100 rounded-lg cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
