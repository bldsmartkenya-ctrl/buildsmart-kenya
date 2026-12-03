import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Handshake,
  Landmark,
  MapPin,
  MessageSquare,
  Users,
} from 'lucide-react';
import {
  BUSINESS_EMAIL,
  KENYA_REGIONS,
  PAYSTACK_URLS,
  SITE_BASE_URL,
  TRADES,
  WHATSAPP_BASE_URL,
} from '../data/trades';
import {
  getPaystackConfig,
  initializePaystackTransaction,
  postAppsScriptLead,
} from '../lib/paystackClient';
import { saveQuoteToFirestore } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  BRAND_PALETTES,
  BrandPaletteId,
  EmblemStyle,
} from './LogoEmblem';
import {
  downloadBrandedQuotePdf,
  downloadExecutiveSummaryPdf,
} from '../lib/brandedPdf';
import { useLiveCalcRates } from '../lib/liveRates';

const STUDIO_SAMPLE_STORAGE_KEY = 'buildsmart_studio_sample_claimed_v1';

type SamplePresetId = 'full_house' | 'roof_120' | 'interior_120';

interface ClaimedSampleRecord {
  claimedAt: number;
  studioName: string;
  presetLabel: string;
  filename: string;
}

interface PartnersPageProps {
  onApplyPartnerDemo: (partner: string) => void;
  onNavigateStudio: () => void;
  onNavigateWhiteLabelStudio: () => void;
}

type PartnerRoleId = 'land' | 'sacco' | 'chama' | 'draughtsman';

const INSTITUTION_TYPES = [
  'Land & Real Estate Company',
  'SACCO / Microfinance Institution',
  'Investment Chama / Diaspora Group',
  'Architectural Draughtsman / Design Studio',
  'Hardware Yard / Timber Merchant',
] as const;

interface RoleTabConfig {
  id: PartnerRoleId;
  tabLabel: string;
  institutionType: (typeof INSTITUTION_TYPES)[number];
  audienceLabel: string;
  headline: string;
  plainSummary: string;
  samplePartnerName: string;
  clientBannerPreviewNote: string;
  outcomes: string[];
  icon: React.ComponentType<{ className?: string }>;
}

const ROLE_TABS: RoleTabConfig[] = [
  {
    id: 'land',
    tabLabel: 'Land Companies',
    institutionType: 'Land & Real Estate Company',
    audienceLabel: 'For Land Sellers, Real Estate Agents & Plot Developers',
    headline: 'Show plot buyers what it costs to build before they buy land',
    plainSummary:
      'Share one custom link on WhatsApp, flyers, or site visits. Buyers pick 2BR–4BR and their county to see realistic building costs right next to your brand name.',
    samplePartnerName: 'Prime Plots Kenya',
    clientBannerPreviewNote:
      'Plot buyers see your company name at the top of every budget preview and PDF.',
    outcomes: [
      'Helps undecided buyers calculate a 2BR, 3BR, or 4BR home in Ruiru, Kitengela, Nakuru, or Coast',
      'Breaks construction into 4 manageable M-Pesa stages so plots convert faster',
      'Every estimate they download keeps your land company name on top',
    ],
    icon: MapPin,
  },
  {
    id: 'sacco',
    tabLabel: 'SACCO & MFI',
    institutionType: 'SACCO / Microfinance Institution',
    audienceLabel: 'For SACCO Credit Officers & Housing Microfinance Teams',
    headline: 'Give loan applicants realistic construction budgets in 60 seconds',
    plainSummary:
      'Members check their required deposit and monthly loan repayment inside the built-in SACCO Loan Planner, then unlock verified KSh 1,000 schedules for credit vetting.',
    samplePartnerName: 'Demo SACCO',
    clientBannerPreviewNote:
      'Members see your SACCO name on the top bar plus monthly repayment estimates.',
    outcomes: [
      'Includes a 10%–30% deposit and 24–60 month reducing-balance loan repayment estimator',
      'Outputs standardized phase totals and bag-by-bag material lists for loan officers',
      'Reduces under-quoted construction loan requests before funds are disbursed',
    ],
    icon: Landmark,
  },
  {
    id: 'chama',
    tabLabel: 'Chama & Diaspora',
    institutionType: 'Investment Chama / Diaspora Group',
    audienceLabel: 'For Investment Chamas, Housing Co-ops & Family Joint Builds',
    headline: 'Split total building costs fairly across 2 to 50 members',
    plainSummary:
      'Members agree on one transparent build budget, see each person’s monthly share and 4-phase M-Pesa contribution, and avoid inflated fundi quotes.',
    samplePartnerName: 'Umoja Investment Chama',
    clientBannerPreviewNote:
      'Every chama member opens the same link and sees identical per-member totals.',
    outcomes: [
      'Automatically divides total construction cost across 2–50 contributing members',
      'Shows each member’s exact share for Foundation, Walling, Roofing, and Finishes',
      'Verified shopping lists ensure group M-Pesa money buys real hardware quantities',
    ],
    icon: Users,
  },
  {
    id: 'draughtsman',
    tabLabel: 'Draughtsmen & Studios',
    institutionType: 'Architectural Draughtsman / Design Studio',
    audienceLabel: 'For Architectural Draughtsmen, Technicians & Design Studios',
    headline: 'Deliver client-ready budget PDFs carrying only your studio name',
    plainSummary:
      'Upload or reference a client’s floor plan in White-Label Mode. We hide all BuildSmart branding and show only your studio name and phone number on the final PDF.',
    samplePartnerName: 'Kamau Design Studio',
    clientBannerPreviewNote:
      'White-Label Mode removes BuildSmart logos and displays only your Studio Name & Phone.',
    outcomes: [
      'Earn extra revenue per house plan without spending hours doing manual take-offs',
      'Zero BuildSmart branding or wholesale rates exposed to your client on white-label PDFs',
      'Choose single KSh 1,000 plans or save KSh 1,000 with the 5-Plan Studio Bundle (KSh 4,000)',
    ],
    icon: EyeOff,
  },
];

export const PartnersPage: React.FC<PartnersPageProps> = ({
  onApplyPartnerDemo,
  onNavigateStudio,
  onNavigateWhiteLabelStudio,
}) => {
  const { user } = useAuth();
  const { liveRates } = useLiveCalcRates();

  const [activeRole, setActiveRole] = useState<PartnerRoleId>('land');
  const [orgName, setOrgName] = useState('');
  const [institutionType, setInstitutionType] = useState<string>(INSTITUTION_TYPES[0]);
  const [contactPerson, setContactPerson] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [submitting, setSubmitting] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Instant Free Studio Sample PDF Form State (1-per-browser guard)
  const [sampleFormOpen, setSampleFormOpen] = useState(false);
  const [sampleStudioName, setSampleStudioName] = useState('');
  const [sampleStudioContact, setSampleStudioContact] = useState('');
  const [sampleEmail, setSampleEmail] = useState('');
  const [sampleCountyId, setSampleCountyId] = useState('kiambu');
  const [samplePreset, setSamplePreset] = useState<SamplePresetId>('full_house');
  const [sampleEmblem, setSampleEmblem] = useState<EmblemStyle>('gable');
  const [samplePalette, setSamplePalette] = useState<BrandPaletteId>('navy-gold');
  const [sampleError, setSampleError] = useState('');
  const [generatingSample, setGeneratingSample] = useState(false);
  const [claimedSample, setClaimedSample] = useState<ClaimedSampleRecord | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(STUDIO_SAMPLE_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ClaimedSampleRecord) : null;
    } catch {
      return null;
    }
  });
  const [bundleLoading, setBundleLoading] = useState(false);
  const [autoVerifyAvailable, setAutoVerifyAvailable] = useState(false);

  useEffect(() => {
    getPaystackConfig().then((cfg) => setAutoVerifyAvailable(cfg.autoVerifyAvailable));
  }, []);

  const liveSlug = useMemo(
    () => orgName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, ''),
    [orgName]
  );

  const partnerWhatsappShareUrl = useMemo(() => {
    const org = orgName.trim() || 'Our Organization';
    const link = generatedLink || `${SITE_BASE_URL}/?partner=${encodeURIComponent(org)}`;
    const msg = `Hello! Calculate your exact Kenyan construction budget and generate verified BOQs instantly with ${org}'s official calculator here:\n\n${link}`;
    return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(msg)}`;
  }, [orgName, generatedLink]);

  const selectedTab = ROLE_TABS.find((t) => t.id === activeRole) ?? ROLE_TABS[0];
  const ActiveIcon = selectedTab.icon;

  const handleSelectRoleTab = (role: RoleTabConfig) => {
    setActiveRole(role.id);
    setInstitutionType(role.institutionType);
  };

  const handleSubmitPartner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgName.trim() || !contactPerson.trim() || !whatsapp.trim() || !email.trim()) return;

    setSubmitting(true);
    const partnerUrl = `${SITE_BASE_URL}/?partner=${encodeURIComponent(orgName.trim())}`;
    const refNumber = `BSK-PTR-${Date.now().toString().slice(-5)}`;

    try {
      await postAppsScriptLead({
        quoteNumber: refNumber,
        name: contactPerson.trim(),
        nameBusiness: orgName.trim(),
        businessName: orgName.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        county,
        trade: 'Institutional Partner',
        project: `${institutionType} - ${orgName.trim()}`,
        dimensions: institutionType,
        total: 'Partner Request',
        status: 'Partner Request',
        partner: orgName.trim(),
      });

      if (user?.uid) {
        try {
          await saveQuoteToFirestore(
            {
              id: `ptr_${Date.now()}`,
              ownerUid: user.uid,
              quoteNumber: refNumber,
              createdAt: Date.now(),
              releaseAt: Date.now(),
              dispatchedAt: null,
              status: 'held',
              manualHold: true,
              customerName: contactPerson.trim(),
              customerEmail: email.trim(),
              customerPhone: whatsapp.trim(),
              tradeId: 'house',
              tradeName: 'Institutional Partner',
              measurement: 1,
              unitLabel: 'desk',
              finishTier: 'standard',
              regionName: county,
              siteLocation: county,
              projectNotes: `${institutionType} - ${orgName.trim()}`,
              brandName: orgName.trim(),
              tagline: 'OFFICIAL PARTNER BUDGET DESK',
              contact: whatsapp.trim(),
              emblemStyle: 'gable',
              paletteId: 'navy-gold',
              items: [],
              materialsTotal: 0,
              labourTotal: 0,
              grandTotal: 0,
              partner: orgName.trim(),
            },
            user.uid
          );
        } catch {
          // Optional Firestore persistence when signed in
        }
      }

      setGeneratedLink(partnerUrl);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyPartnerLink = async () => {
    if (!generatedLink) return;
    try {
      await navigator.clipboard.writeText(generatedLink);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleGenerateFreeSamplePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    setSampleError('');
    if (claimedSample) return;

    const cleanStudio = sampleStudioName.trim();
    if (!cleanStudio) {
      setSampleError('Please enter your Studio or Practice Name to stamp the PDF.');
      return;
    }

    setGeneratingSample(true);
    try {
      const region = KENYA_REGIONS.find((r) => r.id === sampleCountyId) ?? KENYA_REGIONS[0];
      const shortCounty = region.name.split(' (')[0];
      const refNum = `SMP-${Date.now().toString().slice(-5)}`;
      const palette = BRAND_PALETTES[samplePalette];
      const cleanContact = sampleStudioContact.trim()
        ? sampleStudioContact.trim()
        : `${shortCounty.toUpperCase()} · ARCHITECTURAL STUDIO`;

      let presetLabel = '3BR Bungalow Executive Summary';
      let filename = '';

      if (samplePreset === 'full_house') {
        const baseMid = Math.round((130 * 44500 * region.factor) / 5000) * 5000;
        const low = Math.round((baseMid * 0.92) / 5000) * 5000;
        const high = Math.round((baseMid * 1.09) / 5000) * 5000;
        const materials = Math.round(baseMid * 0.64);
        const labour = Math.round(baseMid * 0.28);
        const utilities = baseMid - materials - labour;

        filename = downloadExecutiveSummaryPdf({
          brandName: cleanStudio,
          contact: cleanContact,
          clientName: 'Sample Client — Plot 42',
          customerEmail: sampleEmail.trim() || undefined,
          quoteNumber: refNum,
          county: shortCounty,
          houseSummary: '3 Bedroom Bungalow · 130 m² · Standard Spec · Machine-Cut Stone',
          budgetRangeText: `KES ${low.toLocaleString()} – ${high.toLocaleString()}`,
          costPerSqmRangeText: `KES ${Math.round(low / 130).toLocaleString()} – ${Math.round(
            high / 130
          ).toLocaleString()} / m²`,
          costSplit: [
            {
              label: 'Hardware Materials (~64%)',
              amountText: `KES ${materials.toLocaleString()}`,
            },
            {
              label: 'Skilled & Unskilled Labour (~28%)',
              amountText: `KES ${labour.toLocaleString()}`,
            },
            {
              label: 'Utilities, Statutory Approvals & Allowances (~8%)',
              amountText: `KES ${utilities.toLocaleString()}`,
            },
          ],
          milestones: [
            {
              phase: '1. Substructure & Ground Slab',
              pct: '25%',
              amountText: `KES ${Math.round(baseMid * 0.25).toLocaleString()}`,
            },
            {
              phase: '2. Walling, Ring Beam & Superstructure',
              pct: '27%',
              amountText: `KES ${Math.round(baseMid * 0.27).toLocaleString()}`,
            },
            {
              phase: '3. Roofing Trusses & Mabati Cover',
              pct: '18%',
              amountText: `KES ${Math.round(baseMid * 0.18).toLocaleString()}`,
            },
            {
              phase: '4. Windows, Doors, Plumbing & Finishes',
              pct: '30%',
              amountText: `KES ${Math.round(baseMid * 0.3).toLocaleString()}`,
            },
          ],
          emblemStyle: sampleEmblem,
          palette,
          whiteLabel: true,
          studioName: cleanStudio,
          studioPhone: sampleStudioContact.trim() || undefined,
          grandTotal: baseMid,
        });
      } else {
        const targetTradeId = samplePreset === 'roof_120' ? 'roof' : 'full_interior';
        presetLabel =
          samplePreset === 'roof_120'
            ? '120 m² Roofing Materials & Labour'
            : '120 m² Full Interior Fit-Out';
        const targetTrade = TRADES.find((t) => t.id === targetTradeId) ?? TRADES[0];
        const items = targetTrade.buildItems(120, 'standard', region.factor, {}, {}, liveRates);
        const materialsTotal = items
          .filter((i) => i.category === 'materials')
          .reduce((s, i) => s + i.estimatedKsh, 0);
        const labourTotal = items
          .filter((i) => i.category === 'labour')
          .reduce((s, i) => s + i.estimatedKsh, 0);
        const grandTotal = materialsTotal + labourTotal;

        filename = downloadBrandedQuotePdf({
          brandName: cleanStudio,
          tagline: 'ARCHITECTURAL CONSTRUCTION BUDGET',
          contact: cleanContact,
          clientName: 'Sample Client — Plot 42',
          customerEmail: sampleEmail.trim() || undefined,
          quoteNumber: refNum,
          tradeTitle: targetTrade.name,
          measurementLabel: '120 m²',
          finishTier: 'standard',
          regionName: shortCounty,
          siteLocation: shortCounty,
          projectNotes: 'White-label studio sample schedule anchored to current Kenyan yard rates.',
          emblemStyle: sampleEmblem,
          palette,
          items,
          materialsTotal,
          labourTotal,
          grandTotal,
          whiteLabel: true,
          studioName: cleanStudio,
          studioPhone: sampleStudioContact.trim() || undefined,
        });
      }

      const record: ClaimedSampleRecord = {
        claimedAt: Date.now(),
        studioName: cleanStudio,
        presetLabel,
        filename,
      };
      setClaimedSample(record);
      setSampleFormOpen(false);
      try {
        window.localStorage.setItem(STUDIO_SAMPLE_STORAGE_KEY, JSON.stringify(record));
      } catch {
        // Non-blocking if storage disabled
      }

      void postAppsScriptLead({
        quoteNumber: refNum,
        name: cleanStudio,
        nameBusiness: cleanStudio,
        businessName: cleanStudio,
        email: sampleEmail.trim(),
        whatsapp: sampleStudioContact.trim(),
        county: region.name,
        trade: `Free Studio Sample (${presetLabel})`,
        total: 'KSh 0 (Free Sample)',
        status: 'Studio Sample Downloaded',
        whiteLabel: true,
        studioName: cleanStudio,
      });
    } finally {
      setGeneratingSample(false);
    }
  };

  const bundleWhatsappUrl = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
    `Hello BuildSmart Kenya, I want to purchase the 5-Plan Studio White-Label Bundle (KSh 4,000) for ${
      (sampleStudioName || orgName).trim() || 'my design studio'
    }.`
  )}`;

  const handleOpenBundleCheckout = async () => {
    const cleanEmail = (sampleEmail || email || user?.email || '').trim();
    if (autoVerifyAvailable && cleanEmail) {
      setBundleLoading(true);
      const init = await initializePaystackTransaction({
        email: cleanEmail,
        amountKsh: 4000,
        reference: `BSK-BND5-${Date.now().toString().slice(-5)}`,
        label: '5-Plan Studio White-Label Bundle (KSh 4,000)',
        fallbackPayUrl: PAYSTACK_URLS.tier1000,
      });
      setBundleLoading(false);
      if (!init.fallbackShop && init.authorizationUrl) {
        window.location.assign(init.authorizationUrl);
        return;
      }
    }
    window.location.assign(bundleWhatsappUrl);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Navy & Gold Hero */}
      <div className="bg-[#0B192C]/90 backdrop-blur-md text-white pt-12 pb-14 border-b-2 border-[#D4AF37]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-5">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB] flex items-center gap-2">
            <Handshake className="w-4 h-4 text-[#D4AF37]" />
            <span>Partner Program · Land Companies · SACCOs · Chamas · Design Studios</span>
          </p>
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-white max-w-4xl leading-tight">
            Share a Kenyan Construction Budget Calculator Under Your Own Name
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Give your plot buyers, loan applicants, chama members, or plan clients an instant
            building budget link—with your organization name on the header and PDFs.
          </p>

          <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            <div>
              <a
                href="#partner-onboarding"
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-lg whitespace-nowrap"
              >
                <span>Get Your Free Partner Link ↓</span>
              </a>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                What happens next: Scrolls to a 1-minute form that creates your custom share link right away.
              </p>
            </div>

            <div>
              <button
                type="button"
                onClick={() => {
                  onApplyPartnerDemo(selectedTab.samplePartnerName);
                  onNavigateStudio();
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-[#0B192C] bg-[#F3E5AB] hover:bg-[#D4AF37] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <Eye className="w-4 h-4 shrink-0" />
                <span>Preview Partner View</span>
              </button>
              <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                What happens next: Opens Quote Studio with a sample partner banner so you can see what clients see.
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 py-12 space-y-12">
        {/* 3-Step Plain-English Guide */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-4">
            How It Works in 3 Simple Steps
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#0B192C]">01. Pick your partner role</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Choose whether you sell land, approve SACCO loans, manage a chama, or draw house plans.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#0B192C]">02. Create your free link</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter your organization name below to generate a custom BuildSmart link at zero setup cost.
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#0B192C]">03. Share with clients</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Send your link on WhatsApp or brochures. Every quote and PDF carries your partner name.
              </p>
            </div>
          </div>
        </section>

        {/* Interactive 4-Role Tabs */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#F3E5AB]">
                Choose Your Role
              </p>
              <h2 className="text-2xl font-bold text-white mt-0.5">
                See how BuildSmart works for your team
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Partner role selector"
              className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 p-1.5 bg-[#0B192C]/90 border border-white/15 rounded-xl"
            >
              {ROLE_TABS.map((tab) => {
                const isActive = tab.id === activeRole;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectRoleTab(tab)}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'bg-[#D4AF37] text-[#0B192C] shadow-xs'
                        : 'text-slate-200 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {tab.tabLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Focused Role Spotlight Panel */}
          <div
            role="tabpanel"
            className={`rounded-2xl p-6 sm:p-8 shadow-xl border ${
              selectedTab.id === 'draughtsman'
                ? 'bg-amber-50 border-2 border-[#D4AF37]'
                : 'bg-white border-slate-200'
            }`}
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left 7 Cols: Plain-English Role Summary */}
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                    <ActiveIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#B8470F]">
                      {selectedTab.audienceLabel}
                    </p>
                    <h3 className="text-xl sm:text-2xl font-bold text-slate-900 mt-0.5 leading-snug">
                      {selectedTab.headline}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {selectedTab.plainSummary}
                </p>

                <ul className="space-y-2.5 pt-2 border-t border-slate-200/80">
                  {selectedTab.outcomes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-800">
                      <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Right 5 Cols: Client View Mini-Preview + Role Actions */}
              <div className="lg:col-span-5 space-y-5">
                {/* Live Client View Preview Box */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    What Your Client Sees
                  </p>
                  <div className="bg-[#0B192C] text-white rounded-lg px-3.5 py-2.5 border border-[#D4AF37]/60">
                    {selectedTab.id === 'draughtsman' ? (
                      <p className="text-xs font-semibold text-[#F3E5AB]">
                        {(sampleStudioName.trim() || claimedSample?.studioName || selectedTab.samplePartnerName)} · Construction Budget Schedule
                      </p>
                    ) : (
                      <p className="text-xs font-semibold text-[#F3E5AB]">
                        Official Building Budget Desk · {selectedTab.samplePartnerName} × BuildSmart Kenya
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {selectedTab.clientBannerPreviewNote}
                  </p>
                </div>

                {/* Role-Specific Action Buttons with "What happens next" notes */}
                {selectedTab.id === 'draughtsman' ? (
                  <div className="space-y-3.5">
                    {claimedSample ? (
                      <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-4 space-y-2">
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                          <div className="text-xs text-emerald-950">
                            <p className="font-bold">
                              1 Free Studio Sample Claimed — {claimedSample.studioName}
                            </p>
                            <p className="text-[11px] text-emerald-800 mt-0.5">
                              Downloaded: {claimedSample.presetLabel} ({claimedSample.filename})
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] text-emerald-900 leading-relaxed">
                          Your free sample has been issued for this studio. Ready for client plans? Order the 5-Plan Studio Bundle or open White-Label Mode below.
                        </p>
                      </div>
                    ) : (
                      <div>
                        <button
                          type="button"
                          onClick={() => setSampleFormOpen((v) => !v)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors cursor-pointer"
                        >
                          <FileText className="w-4 h-4 shrink-0" />
                          <span>
                            {sampleFormOpen
                              ? 'Hide Free Sample PDF Form'
                              : 'Get 1 Free Sample PDF With Your Studio Name'}
                          </span>
                        </button>
                        <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                          What happens next: Opens a quick ready form below to generate and download 1 free sample PDF with your studio name right away.
                        </p>

                        {sampleFormOpen && (
                          <form
                            onSubmit={handleGenerateFreeSamplePdf}
                            className="mt-3 bg-white border border-emerald-200 rounded-xl p-4 space-y-3 shadow-xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-bold text-slate-900">
                                Instant Studio Sample Generator (1 Free PDF)
                              </p>
                              <span className="text-[11px] font-mono font-semibold text-emerald-800 tabular-nums">
                                KSh 0
                              </span>
                            </div>

                            <div>
                              <label
                                htmlFor="smp-studio-name"
                                className="block text-[11px] font-semibold text-slate-700 mb-1"
                              >
                                Studio / Practice Name *
                              </label>
                              <input
                                id="smp-studio-name"
                                type="text"
                                required
                                value={sampleStudioName}
                                onChange={(e) => setSampleStudioName(e.target.value)}
                                placeholder="e.g. Kamau Design Studio"
                                className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                              />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label
                                  htmlFor="smp-studio-contact"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  Studio Phone / Location (Optional)
                                </label>
                                <input
                                  id="smp-studio-contact"
                                  type="text"
                                  value={sampleStudioContact}
                                  onChange={(e) => setSampleStudioContact(e.target.value)}
                                  placeholder="e.g. 0712 345 678 · Westlands"
                                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                                />
                              </div>
                              <div>
                                <label
                                  htmlFor="smp-studio-email"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  Email (Optional)
                                </label>
                                <input
                                  id="smp-studio-email"
                                  type="email"
                                  value={sampleEmail}
                                  onChange={(e) => setSampleEmail(e.target.value)}
                                  placeholder="studio@example.co.ke"
                                  className="w-full h-10 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                                />
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div>
                                <label
                                  htmlFor="smp-preset"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  Sample Schedule Preset
                                </label>
                                <select
                                  id="smp-preset"
                                  value={samplePreset}
                                  onChange={(e) => setSamplePreset(e.target.value as SamplePresetId)}
                                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                                >
                                  <option value="full_house">3BR Bungalow Executive Summary</option>
                                  <option value="roof_120">120 m² Roofing Materials Schedule</option>
                                  <option value="interior_120">120 m² Full Interior Fit-Out</option>
                                </select>
                              </div>
                              <div>
                                <label
                                  htmlFor="smp-county"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  County Benchmark
                                </label>
                                <select
                                  id="smp-county"
                                  value={sampleCountyId}
                                  onChange={(e) => setSampleCountyId(e.target.value)}
                                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                                >
                                  {KENYA_REGIONS.map((r) => (
                                    <option key={r.id} value={r.id}>
                                      {r.name.split(' (')[0]}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label
                                  htmlFor="smp-emblem"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  Logo Emblem
                                </label>
                                <select
                                  id="smp-emblem"
                                  value={sampleEmblem}
                                  onChange={(e) => setSampleEmblem(e.target.value as EmblemStyle)}
                                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                                >
                                  <option value="gable">Architectural Gable</option>
                                  <option value="blueprint">Blueprint Grid</option>
                                  <option value="chevron">Structural Chevron</option>
                                  <option value="monogram">Studio Monogram</option>
                                </select>
                              </div>
                              <div>
                                <label
                                  htmlFor="smp-palette"
                                  className="block text-[11px] font-semibold text-slate-700 mb-1"
                                >
                                  Brand Palette
                                </label>
                                <select
                                  id="smp-palette"
                                  value={samplePalette}
                                  onChange={(e) => setSamplePalette(e.target.value as BrandPaletteId)}
                                  className="w-full h-10 px-2.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                                >
                                  <option value="navy-gold">Navy &amp; Gold</option>
                                  <option value="obsidian-terracotta">Obsidian &amp; Terracotta</option>
                                  <option value="forest-brass">Forest &amp; Brass</option>
                                  <option value="slate-copper">Slate &amp; Copper</option>
                                </select>
                              </div>
                            </div>

                            {sampleError && (
                              <p className="text-xs font-semibold text-red-700">{sampleError}</p>
                            )}

                            <button
                              type="submit"
                              disabled={generatingSample}
                              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                              <span>
                                {generatingSample
                                  ? 'Generating White-Label PDF...'
                                  : 'Download Free Studio Sample PDF'}
                              </span>
                            </button>
                          </form>
                        )}
                      </div>
                    )}

                    <div>
                      <button
                        type="button"
                        disabled={bundleLoading}
                        onClick={handleOpenBundleCheckout}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <span>
                          {bundleLoading
                            ? 'Opening Paystack Checkout...'
                            : 'Buy 5-Plan Studio Bundle — KSh 4,000 (Save KSh 1,000)'}
                        </span>
                      </button>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        What happens next: Opens Paystack M-Pesa STK / Card checkout or direct WhatsApp bundle activation for 5 wholesale white-label plans.
                      </p>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={onNavigateWhiteLabelStudio}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-bold text-[#0B192C] bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <FileUp className="w-4 h-4 text-[#B8470F] shrink-0" />
                        <span>Submit a Floor Plan Now</span>
                      </button>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        What happens next: Opens Quote Studio in White-Label Mode so you can attach a plan and hide BuildSmart branding.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          onApplyPartnerDemo(selectedTab.samplePartnerName);
                          onNavigateStudio();
                        }}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-[#0B192C] bg-[#F3E5AB] hover:bg-[#D4AF37] rounded-xl transition-colors cursor-pointer"
                      >
                        <Eye className="w-4 h-4 shrink-0" />
                        <span>Preview Partner View</span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        What happens next: Opens the live calculator wearing "{selectedTab.samplePartnerName}" so you can test the client flow.
                      </p>
                    </div>

                    <div>
                      <a
                        href="#partner-onboarding"
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors"
                      >
                        <span>Use This Role &amp; Get Free Link ↓</span>
                      </a>
                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                        What happens next: Scrolls to the form below with "{selectedTab.institutionType}" already picked for you.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Partner Onboarding Form */}
        <section
          id="partner-onboarding"
          className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xl scroll-mt-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-3">
              <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B8470F]">
                <Building2 className="w-4 h-4" />
                <span>Free Partner Link Generator</span>
              </p>
              <h2 className="text-2xl font-bold text-slate-900">
                Create your organization’s custom budget link
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Enter your details once to register your organization and generate your shareable
                partner link immediately.
              </p>
              <p className="text-xs text-slate-500">
                Support Desk:{' '}
                <a
                  href={WHATSAPP_BASE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#B8470F] hover:underline"
                >
                  Chat on WhatsApp
                </a>{' '}
                · <strong>{BUSINESS_EMAIL}</strong>
              </p>
            </div>

            <form onSubmit={handleSubmitPartner} className="lg:col-span-7 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ptr-org" className="block text-xs font-semibold text-slate-700 mb-1">
                    Organization / Studio Name *
                  </label>
                  <input
                    id="ptr-org"
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="e.g. Rift Valley SACCO or Kamau Design Studio"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                  {liveSlug && (
                    <p className="text-[11px] font-mono text-slate-500 mt-1">
                      URL Slug: ?partner=<span className="text-[#B8470F] font-bold">{liveSlug}</span>
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="ptr-type" className="block text-xs font-semibold text-slate-700 mb-1">
                    Institution Type *
                  </label>
                  <select
                    id="ptr-type"
                    value={institutionType}
                    onChange={(e) => setInstitutionType(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    {INSTITUTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Live Branded Header Preview Card */}
              <div className="bg-[#0B192C] text-white rounded-xl p-4 border border-[#D4AF37]/50 space-y-2 shadow-sm">
                <div className="flex items-center justify-between text-[11px] text-[#F3E5AB] font-semibold uppercase tracking-wider">
                  <span>Live Header Preview</span>
                  <span>Client Quote PDF Header</span>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <div className="w-10 h-10 rounded-lg bg-[#D4AF37] text-[#0B192C] font-bold flex items-center justify-center text-base shrink-0 shadow-sm">
                    {(orgName.trim() || 'BS').slice(0, 2).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-white truncate">
                      {orgName.trim() || 'Your Organization Name Here'}
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Official Construction Budget &amp; BOQ Generator · Powered by BuildSmart Kenya
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ptr-person" className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Person *
                  </label>
                  <input
                    id="ptr-person"
                    type="text"
                    required
                    value={contactPerson}
                    onChange={(e) => setContactPerson(e.target.value)}
                    placeholder="Full name"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="ptr-whatsapp" className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    id="ptr-whatsapp"
                    type="tel"
                    required
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ptr-email" className="block text-xs font-semibold text-slate-700 mb-1">
                    Work Email *
                  </label>
                  <input
                    id="ptr-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="desk@organization.co.ke"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label htmlFor="ptr-county" className="block text-xs font-semibold text-slate-700 mb-1">
                    Primary County
                  </label>
                  <select
                    id="ptr-county"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                  >
                    {KENYA_REGIONS.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 px-5 text-sm font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Creating Your Partner Link...' : 'Create Free Partner Link'}
                </button>
                <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">
                  What happens next: Immediately creates your copyable link below and sends your request to our partner desk.
                </p>
              </div>

              {generatedLink && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>Your Partner Link Is Ready to Share!</span>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      readOnly
                      value={generatedLink}
                      className="flex-1 h-9 px-3 rounded-lg border border-emerald-300 bg-white font-mono text-xs text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={handleCopyPartnerLink}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 h-9 text-xs font-semibold text-white bg-[#0B192C] rounded-lg cursor-pointer whitespace-nowrap"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedLink ? 'Copied!' : 'Copy Link'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <a
                      href={partnerWhatsappShareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors shadow-xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Share on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        onApplyPartnerDemo(orgName.trim());
                        onNavigateStudio();
                      }}
                      className="px-4 py-2.5 text-xs font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer"
                    >
                      Preview Partner View Now
                    </button>
                  </div>
                  <p className="text-[11px] text-emerald-900 leading-relaxed pt-1">
                    What happens next: Copy your link or share directly to WhatsApp groups and client chats instantly.
                  </p>
                </div>
              )}
            </form>
          </div>
        </section>
      </main>
    </div>
  );
};
