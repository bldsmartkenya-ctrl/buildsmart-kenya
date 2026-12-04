import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  CreditCard,
  Download,
  Globe2,
  HelpCircle,
  Lock,
  MessageSquare,
  Printer,
  RefreshCw,
  Scale,
  Send,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FinishTier,
  INTERIOR_TRADES,
  KENYA_REGIONS,
  MPESA_TIERS,
  PAYSTACK_URLS,
  STRUCTURAL_TRADES,
  TRADES,
  TRADE_TIER_DETAILS,
  TradeId,
  WHATSAPP_BASE_URL,
  buildPaystackUrl,
  getLivePriceFieldDefault,
} from '../data/trades';
import {
  BRAND_PALETTES,
  BrandPaletteId,
  EmblemStyle,
  LogoEmblem,
  renderBrandedQuoteToCanvas,
} from './LogoEmblem';
import type { StoredQuote } from '../types/quote';
import {
  loadStoredQuotes,
  saveStoredQuote,
  updateStoredQuote,
} from '../lib/quoteStorage';
import {
  subscribeToLiveVendorPrices,
  saveQuoteToFirestore,
  updateQuoteInFirestoreByAdmin,
  LiveVendorPrices,
  DEFAULT_VENDOR_PRICES,
} from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { downloadBrandedQuotePdf } from '../lib/brandedPdf';
import { DualBrandingFields } from './DualBrandingFields';
import { FullHouseLivePreviewState, FullHouseWizard } from './FullHouseWizard';
import {
  getPaystackConfig,
  initializePaystackTransaction,
  postAppsScriptLead,
  verifyPaystackTransaction,
} from '../lib/paystackClient';
import { useLiveCalcRates } from '../lib/liveRates';
import { sanitizeNotes, sanitizeRefOrUrl, sanitizeText } from '../lib/sanitize';
import { useQuoteValidityTimer } from '../lib/useQuoteValidityTimer';
import { QuoteValidityBanner } from './QuoteValidityBanner';
import { EtimsQrSeal } from './EtimsQrSeal';
import { ContractorEscrowModal } from './ContractorEscrowModal';

interface AutoTradeBrand {
  emblem: EmblemStyle;
  palette: BrandPaletteId;
  tagline: string;
}

const AUTO_TRADE_BRANDS: Record<TradeId, AutoTradeBrand> = {
  roof: {
    emblem: 'gable',
    palette: 'navy-gold',
    tagline: 'ROOFING · TRUSS TIMBER · MABATI',
  },
  foundation: {
    emblem: 'blueprint',
    palette: 'obsidian-terracotta',
    tagline: 'SUBSTRUCTURE · CEMENT · STEEL REBAR',
  },
  cabro: {
    emblem: 'chevron',
    palette: 'slate-copper',
    tagline: 'CABRO PAVING · QUARRY DUST · KERBS',
  },
  septic: {
    emblem: 'blueprint',
    palette: 'forest-brass',
    tagline: 'SANITATION · WATERPROOF MASONRY · PIPING',
  },
  paint: {
    emblem: 'monogram',
    palette: 'slate-copper',
    tagline: 'INTERIOR SILK · WEATHERGUARD · FINISHES',
  },
  openings: {
    emblem: 'chevron',
    palette: 'navy-gold',
    tagline: 'CASEMENT WINDOWS · SECURITY DOORS',
  },
  house: {
    emblem: 'gable',
    palette: 'navy-gold',
    tagline: 'FULL BUILD · MATERIALS & LABOUR SCHEDULE',
  },
  gypsum_ceiling: {
    emblem: 'blueprint',
    palette: 'navy-gold',
    tagline: 'GYPSUM CEILING · LED COVE · METAL STUD',
  },
  kitchen_cabinets: {
    emblem: 'monogram',
    palette: 'forest-brass',
    tagline: 'MODULAR KITCHEN · 18MM MDF · GRANITE',
  },
  bedroom_wardrobes: {
    emblem: 'chevron',
    palette: 'slate-copper',
    tagline: 'BUILT-IN WARDROBES · MIRROR DOORS · MDF',
  },
  tv_feature_wall: {
    emblem: 'gable',
    palette: 'obsidian-terracotta',
    tagline: 'FLUTED WALL · FLOATING CONSOLE · LED',
  },
  full_interior: {
    emblem: 'blueprint',
    palette: 'navy-gold',
    tagline: 'PORCELAIN TILES · GYPSUM · JOINERY · PAINT',
  },
};

const EMBLEM_CYCLE: EmblemStyle[] = ['gable', 'chevron', 'monogram', 'blueprint'];
const PALETTE_CYCLE: BrandPaletteId[] = [
  'navy-gold',
  'obsidian-terracotta',
  'forest-brass',
  'slate-copper',
];

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

interface QuoteLogoStudioProps {
  selectedTradeId: TradeId;
  onSelectTradeId: (id: TradeId) => void;
  shopPreset: { name: string; tagline: string; contact: string } | null;
  partnerName?: string;
  defaultWhiteLabel?: boolean;
  onClearShopPreset: () => void;
  onOpenSampleModal: () => void;
  onQuoteSubmitted: () => void;
  dispatchRefreshSignal?: number;
  onNavigateVendor?: () => void;
  onNavigateShops?: () => void;
}

export const QuoteLogoStudio: React.FC<QuoteLogoStudioProps> = ({
  selectedTradeId,
  onSelectTradeId,
  shopPreset,
  partnerName = '',
  defaultWhiteLabel = false,
  onClearShopPreset,
  onOpenSampleModal,
  onQuoteSubmitted,
  dispatchRefreshSignal = 0,
  onNavigateVendor,
  onNavigateShops,
}) => {
  const { liveRates, isRatesSynced } = useLiveCalcRates();

  const trade = useMemo(
    () => TRADES.find((t) => t.id === selectedTradeId) ?? TRADES[0],
    [selectedTradeId]
  );

  const tradeTierDetail = useMemo(
    () => TRADE_TIER_DETAILS[trade.id] ?? TRADE_TIER_DETAILS.roof,
    [trade.id]
  );

  const activeCategory: 'structural' | 'interior' =
    trade.category === 'interior' ? 'interior' : 'structural';

  const visibleCategoryTrades = useMemo(
    () => (activeCategory === 'interior' ? INTERIOR_TRADES : STRUCTURAL_TRADES),
    [activeCategory]
  );

  const [measurementInput, setMeasurementInput] = useState<string>('');
  const [honeypot, setHoneypot] = useState('');
  const lastSubmitAtRef = useRef<number>(0);
  const [showLxWHelper, setShowLxWHelper] = useState(false);
  const [helperLength, setHelperLength] = useState('');
  const [helperWidth, setHelperWidth] = useState('');
  const [finishTier, setFinishTier] = useState<FinishTier | ''>('');
  const [showSpecGuideModal, setShowSpecGuideModal] = useState<boolean>(false);
  const [regionId, setRegionId] = useState<string>('');
  const [siteLocation, setSiteLocation] = useState<string>('');
  const [tradeSpecs, setTradeSpecs] = useState<Record<string, string>>({});
  const [localPrices, setLocalPrices] = useState<Record<string, string>>({});
  const [livePrices, setLivePrices] = useState<LiveVendorPrices>(DEFAULT_VENDOR_PRICES);
  const [showSpecs, setShowSpecs] = useState<boolean>(false);
  const [showLocalPrices, setShowLocalPrices] = useState<boolean>(false);
  const [projectNotes, setProjectNotes] = useState<string>('');

  // Dual Branding & White-Label Studio Mode
  const [brandInput, setBrandInput] = useState<string>('');
  const [selectedYardId, setSelectedYardId] = useState<string>('benchmark');
  const [whiteLabel, setWhiteLabel] = useState<boolean>(defaultWhiteLabel);
  const [studioName, setStudioName] = useState<string>('');
  const [studioPhone, setStudioPhone] = useState<string>('');
  const [floorPlanRef, setFloorPlanRef] = useState<string>('');

  // Live preview bridge for the 6-Step Full House Wizard
  const [fullHousePreview, setFullHousePreview] = useState<FullHouseLivePreviewState | null>(null);

  // Paystack automatic API verification state
  const [autoVerifyAvailable, setAutoVerifyAvailable] = useState<boolean>(false);
  const [paystackAuthUrl, setPaystackAuthUrl] = useState<string>('');
  const [activePaystackRef, setActivePaystackRef] = useState<string>('');
  const [awaitingPaystack, setAwaitingPaystack] = useState<boolean>(false);
  const [autoCheckingPaystack, setAutoCheckingPaystack] = useState<boolean>(false);
  const [paystackRefInput, setPaystackRefInput] = useState<string>('');
  const [verifyingPaystack, setVerifyingPaystack] = useState<boolean>(false);
  const [paystackVerifyMsg, setPaystackVerifyMsg] = useState<string>('');

  // Customer Request Details
  const [customerName, setCustomerName] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [formError, setFormError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);

  // Active Submitted Quote stored locally (100% standalone)
  const [submittedQuote, setSubmittedQuote] = useState<StoredQuote | null>(null);

  const [variationOffset, setVariationOffset] = useState<number>(0);
  const [previewTab, setPreviewTab] = useState<'document' | 'canvas'>('document');
  const [canvasMode, setCanvasMode] = useState<'letterhead' | 'logo-only' | 'banner'>(
    'letterhead'
  );
  const [copiedPitch, setCopiedPitch] = useState(false);
  const [highlightIntake, setHighlightIntake] = useState(false);
  const [escrowModalOpen, setEscrowModalOpen] = useState(false);
  const [selectedTierId, setSelectedTierId] = useState<string>('single');

  const selectedTier = useMemo(
    () => MPESA_TIERS.find((t) => t.id === selectedTierId) ?? MPESA_TIERS[0],
    [selectedTierId]
  );

  const activeTier = useMemo(() => {
    const id = submittedQuote?.packageId ?? selectedTierId;
    return MPESA_TIERS.find((t) => t.id === id) ?? selectedTier;
  }, [submittedQuote?.packageId, selectedTierId, selectedTier]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const specsDropdownRef = useRef<HTMLDivElement | null>(null);
  const intakeFormRef = useRef<HTMLFormElement | null>(null);
  const measureInputRef = useRef<HTMLInputElement | null>(null);

  const { user, profile, privateContact, userQuotes } = useAuth();

  const isExportUnlocked = Boolean(
    submittedQuote && submittedQuote.status === 'dispatched'
  );

  const quoteTimer = useQuoteValidityTimer(isExportUnlocked);

  const handleRefreshExpiredQuote = useCallback(async () => {
    setFormError('');
    setPaystackVerifyMsg('');
    await quoteTimer.refreshQuote();
  }, [quoteTimer.refreshQuote]);

  // Pre-fill contact & county fields from signed-in profile when empty
  useEffect(() => {
    if (!user) return;
    if (profile) {
      const preferredName = (profile.businessName || profile.displayName || '').trim();
      if (preferredName) {
        setCustomerName((prev) => prev || preferredName);
      }
      if (profile.county) {
        const matchedRegion = KENYA_REGIONS.find(
          (r) => r.name.toLowerCase() === profile.county.toLowerCase()
        );
        if (matchedRegion) {
          setRegionId((prev) => prev || matchedRegion.id);
        }
      }
    }
    const preferredEmail = (privateContact?.email || user.email || '').trim();
    if (preferredEmail) {
      setCustomerEmail((prev) => prev || preferredEmail);
    }
    const preferredPhone = (privateContact?.whatsappPhone || '').trim();
    if (preferredPhone) {
      setCustomerPhone((prev) => prev || preferredPhone);
    }
  }, [user, profile, privateContact]);

  // Sync submittedQuote release status from Owner Dispatch Desk / localStorage & Firestore
  useEffect(() => {
    if (!submittedQuote) return;
    const syncFromSources = () => {
      const remoteMatch = userQuotes.find((q) => q.id === submittedQuote.id);
      const localMatch = loadStoredQuotes().find((q) => q.id === submittedQuote.id);
      const latest = remoteMatch || localMatch;
      if (latest && latest.status !== submittedQuote.status) {
        setSubmittedQuote(latest);
      }
    };
    syncFromSources();
    window.addEventListener('storage', syncFromSources);
    const poll = window.setInterval(syncFromSources, 2000);
    return () => {
      window.removeEventListener('storage', syncFromSources);
      window.clearInterval(poll);
    };
  }, [submittedQuote?.id, submittedQuote?.status, dispatchRefreshSignal, userQuotes]);

  useEffect(() => {
    setVariationOffset(0);
    setTradeSpecs({});
    setLocalPrices({});
    setShowSpecs(false);
    setShowLocalPrices(false);
    setFormError('');
    setSelectedTierId(trade.id === 'house' ? 'fullhouse' : 'single');
  }, [trade.id]);

  useEffect(() => {
    getPaystackConfig().then((cfg) => setAutoVerifyAvailable(cfg.autoVerifyAvailable));
  }, []);

  useEffect(() => {
    if (defaultWhiteLabel) {
      setWhiteLabel(true);
    }
  }, [defaultWhiteLabel]);

  // Subscribe to live material prices from Firebase Firestore
  useEffect(() => {
    const unsubscribe = subscribeToLiveVendorPrices((prices) => {
      setLivePrices(prices);
    });
    return () => unsubscribe();
  }, []);

  // Close Specifications dropdown automatically when user clicks outside to continue filling other fields
  useEffect(() => {
    if (!showSpecs) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        specsDropdownRef.current &&
        !specsDropdownRef.current.contains(event.target as Node)
      ) {
        setShowSpecs(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showSpecs]);

  const region = useMemo(
    () => KENYA_REGIONS.find((r) => r.id === regionId) ?? null,
    [regionId]
  );

  const parsedMeasurement = useMemo(() => {
    if (measurementInput.trim() === '') return NaN;
    return Number(measurementInput);
  }, [measurementInput]);

  const hasValidMeasurement =
    Number.isFinite(parsedMeasurement) &&
    parsedMeasurement >= trade.minInput &&
    parsedMeasurement <= trade.maxInput;

  const hasProjectDetails =
    hasValidMeasurement && finishTier !== '' && region !== null;

  const autoBrand = AUTO_TRADE_BRANDS[trade.id];

  const cleanClientBrand = useMemo(() => {
    const explicit = brandInput.trim() || studioName.trim();
    if (explicit) return explicit;
    return customerName.split('—')[0].split('-')[0].trim();
  }, [brandInput, studioName, customerName]);

  // Automatically pick emblem & palette deterministically when client/company name is typed
  const emblemStyle: EmblemStyle = useMemo(() => {
    if (submittedQuote?.emblemStyle && EMBLEM_CYCLE.includes(submittedQuote.emblemStyle as EmblemStyle)) {
      return submittedQuote.emblemStyle as EmblemStyle;
    }
    const clientSeed = cleanClientBrand ? hashSeed(cleanClientBrand.toLowerCase()) : 0;
    const baseIdx = EMBLEM_CYCLE.indexOf(autoBrand.emblem);
    return EMBLEM_CYCLE[(baseIdx + clientSeed + variationOffset) % EMBLEM_CYCLE.length];
  }, [submittedQuote?.emblemStyle, cleanClientBrand, autoBrand.emblem, variationOffset]);

  const paletteId: BrandPaletteId = useMemo(() => {
    if (submittedQuote?.paletteId && PALETTE_CYCLE.includes(submittedQuote.paletteId as BrandPaletteId)) {
      return submittedQuote.paletteId as BrandPaletteId;
    }
    const clientSeed = cleanClientBrand ? hashSeed(cleanClientBrand.toUpperCase()) : 0;
    const baseIdx = PALETTE_CYCLE.indexOf(autoBrand.palette);
    return PALETTE_CYCLE[(baseIdx + clientSeed + variationOffset) % PALETTE_CYCLE.length];
  }, [submittedQuote?.paletteId, cleanClientBrand, autoBrand.palette, variationOffset]);

  const isWhiteLabelPreview =
    trade.id === 'house' && fullHousePreview
      ? fullHousePreview.whiteLabel
      : Boolean(submittedQuote?.whiteLabel ?? (whiteLabel && studioName.trim()));

  const effectiveStudioName =
    trade.id === 'house' && fullHousePreview
      ? fullHousePreview.studioName
      : studioName.trim() || submittedQuote?.studioName || '';

  const effectiveStudioPhone =
    trade.id === 'house' && fullHousePreview
      ? fullHousePreview.studioPhone
      : studioPhone.trim() || customerPhone.trim() || '';

  const effectiveBrandName = useMemo(() => {
    if (trade.id === 'house' && fullHousePreview?.brandLabel) {
      return fullHousePreview.brandLabel;
    }
    if (isWhiteLabelPreview && effectiveStudioName) {
      return effectiveStudioName;
    }
    if (shopPreset) return shopPreset.name;
    if (brandInput.trim()) return `${brandInput.trim()} · ${trade.name}`;
    if (partnerName) return `${partnerName} × BuildSmart · ${trade.name}`;
    if (cleanClientBrand) {
      return `${cleanClientBrand} · ${trade.name}`;
    }
    return `BuildSmart Kenya · ${trade.name}`;
  }, [
    trade.id,
    trade.name,
    fullHousePreview,
    isWhiteLabelPreview,
    effectiveStudioName,
    shopPreset,
    brandInput,
    partnerName,
    cleanClientBrand,
  ]);

  const effectiveTagline = useMemo(() => {
    if (shopPreset) return shopPreset.tagline;
    return autoBrand.tagline;
  }, [shopPreset, autoBrand.tagline]);

  const effectiveContact = useMemo(() => {
    if (isWhiteLabelPreview && effectiveStudioName) {
      return `${(siteLocation.trim() || region?.name.split(' (')[0] || 'KENYA').toUpperCase()}${
        effectiveStudioPhone ? ` · TEL: ${effectiveStudioPhone}` : ''
      }`;
    }
    if (shopPreset) return shopPreset.contact;
    const locationPart = siteLocation.trim()
      ? siteLocation.trim().toUpperCase()
      : region
      ? region.name.split(' (')[0].toUpperCase()
      : 'KENYA';
    return `${locationPart} · OFFICIAL ESTIMATE`;
  }, [isWhiteLabelPreview, effectiveStudioName, effectiveStudioPhone, shopPreset, siteLocation, region]);

  const safeMeasurement = hasValidMeasurement ? parsedMeasurement : 0;

  // Only inject Firestore livePrices when a vendor actively updated them away from DEFAULT_VENDOR_PRICES,
  // so built-in tier multipliers and Calc.gs liveRates are never accidentally flattened.
  const effectivePrices = useMemo(() => {
    const merged: Record<string, string> = {};
    if (livePrices.mabatiSqm !== DEFAULT_VENDOR_PRICES.mabatiSqm) {
      merged.sheetRate = String(livePrices.mabatiSqm);
    }
    if (livePrices.cementBag !== DEFAULT_VENDOR_PRICES.cementBag) {
      merged.cementPrice = String(livePrices.cementBag);
    }
    if (livePrices.sandTonne !== DEFAULT_VENDOR_PRICES.sandTonne) {
      merged.sandPrice = String(livePrices.sandTonne);
    }
    if (livePrices.ballastTonne !== DEFAULT_VENDOR_PRICES.ballastTonne) {
      merged.ballastPrice = String(livePrices.ballastTonne);
    }
    if (livePrices.steelRebarM !== DEFAULT_VENDOR_PRICES.steelRebarM) {
      merged.rebarAllowance = String(livePrices.steelRebarM);
      merged.rebarRate = String(Math.round(livePrices.steelRebarM * 25.7));
    }
    if (livePrices.cabroSqm !== DEFAULT_VENDOR_PRICES.cabroSqm) {
      merged.paverPrice = String(livePrices.cabroSqm);
    }

    for (const [k, v] of Object.entries(localPrices)) {
      if (v && v.trim() !== '') {
        merged[k] = v;
      }
    }
    return merged;
  }, [livePrices, localPrices]);

  const computedItems = useMemo(() => {
    if (!hasProjectDetails || !finishTier || !region) return [];
    return trade.buildItems(
      safeMeasurement,
      finishTier,
      region.factor,
      tradeSpecs,
      effectivePrices,
      liveRates
    );
  }, [hasProjectDetails, trade, safeMeasurement, finishTier, region, tradeSpecs, effectivePrices, liveRates]);

  const compiledSpecsSummary = useMemo(() => {
    const specParts = trade.specFields
      .filter((f) => Boolean(tradeSpecs[f.id]?.trim()))
      .map((f) => `${f.label}: ${tradeSpecs[f.id].trim()}`);
    const priceParts = trade.priceFields
      .filter((p) => Boolean(effectivePrices[p.id]?.trim()))
      .map((p) => `${p.label.replace(/^Price:\s*/, '')}: KSh ${effectivePrices[p.id].trim()}`);
    return [...specParts, ...priceParts].join(' · ');
  }, [trade.specFields, trade.priceFields, tradeSpecs, effectivePrices]);

  const computedMaterialsTotal = useMemo(
    () =>
      computedItems
        .filter((i) => i.category === 'materials')
        .reduce((sum, i) => sum + i.estimatedKsh, 0),
    [computedItems]
  );

  const computedLabourTotal = useMemo(
    () =>
      computedItems
        .filter((i) => i.category === 'labour')
        .reduce((sum, i) => sum + i.estimatedKsh, 0),
    [computedItems]
  );

  const computedGrandTotal = computedMaterialsTotal + computedLabourTotal;

  const isReleased = submittedQuote?.status === 'dispatched';
  const isFullHouseLive = trade.id === 'house' && Boolean(fullHousePreview);
  const showLiveTotals = isReleased || hasProjectDetails || isFullHouseLive;

  const activeItems =
    isReleased && submittedQuote
      ? submittedQuote.items
      : isFullHouseLive && fullHousePreview
      ? fullHousePreview.items
      : computedItems;
  const activeMaterialsTotal =
    isReleased && submittedQuote
      ? submittedQuote.materialsTotal
      : isFullHouseLive && fullHousePreview
      ? fullHousePreview.materialsTotal
      : computedMaterialsTotal;
  const activeLabourTotal =
    isReleased && submittedQuote
      ? submittedQuote.labourTotal
      : isFullHouseLive && fullHousePreview
      ? fullHousePreview.labourTotal
      : computedLabourTotal;
  const activeGrandTotal =
    isReleased && submittedQuote
      ? submittedQuote.grandTotal
      : isFullHouseLive && fullHousePreview
      ? fullHousePreview.grandTotal
      : computedGrandTotal;

  const activeQuoteNumber =
    submittedQuote?.quoteNumber ??
    (safeMeasurement > 0
      ? `BSK-2026-${trade.code}${String(safeMeasurement).padStart(3, '0')}`
      : isFullHouseLive && fullHousePreview
      ? `BSK-2026-FH${fullHousePreview.measurement}`
      : `BSK-2026-${trade.code}NEW`);

  const activeBrandName = submittedQuote?.brandName ?? effectiveBrandName;
  const activeTagline = submittedQuote?.tagline ?? effectiveTagline;
  const activeContact = submittedQuote?.contact ?? effectiveContact;
  const activeClientName =
    submittedQuote?.customerName ?? (customerName.trim() || 'Valued Client');

  const effectiveCheckoutPriceKsh = useMemo(() => {
    if (submittedQuote?.packagePriceKsh) return submittedQuote.packagePriceKsh;
    if (trade.id === 'house') return 1000;
    if (trade.category === 'interior' && trade.paystackPriceKsh) return trade.paystackPriceKsh;
    if (trade.id === 'paint' && activeTier.id === 'single' && trade.paystackPriceKsh) {
      return trade.paystackPriceKsh;
    }
    return activeTier.priceKsh;
  }, [submittedQuote?.packagePriceKsh, trade.id, trade.category, trade.paystackPriceKsh, activeTier.id, activeTier.priceKsh]);

  const effectiveBasePayUrl = useMemo(() => {
    if (trade.id === 'house') return PAYSTACK_URLS.tier1000;
    if (trade.category === 'interior' && trade.paystackUrl) return trade.paystackUrl;
    if (trade.id === 'paint' && activeTier.id === 'single' && trade.paystackUrl) {
      return trade.paystackUrl;
    }
    return activeTier.payUrl;
  }, [trade.id, trade.category, trade.paystackUrl, activeTier.id, activeTier.payUrl]);

  const effectivePaystackHref = useMemo(() => {
    if (paystackAuthUrl) return paystackAuthUrl;
    const email = submittedQuote?.customerEmail || customerEmail.trim();
    return buildPaystackUrl(effectiveBasePayUrl, email);
  }, [paystackAuthUrl, submittedQuote?.customerEmail, customerEmail, effectiveBasePayUrl]);

  const palette = BRAND_PALETTES[paletteId];

  useEffect(() => {
    if (!canvasRef.current) return;
    renderBrandedQuoteToCanvas(canvasRef.current, {
      brandName: activeBrandName,
      tagline: activeTagline,
      contact: activeContact,
      clientName: activeClientName,
      quoteNumber: activeQuoteNumber,
      tradeTitle: submittedQuote?.tradeName ?? trade.shortName,
      emblemStyle,
      palette,
      mode: canvasMode,
      items: activeItems,
      totalKsh: activeGrandTotal,
      hidePrices: !showLiveTotals,
    });
  }, [
    activeBrandName,
    activeTagline,
    activeContact,
    activeClientName,
    activeQuoteNumber,
    submittedQuote?.tradeName,
    trade.shortName,
    emblemStyle,
    palette,
    canvasMode,
    activeItems,
    activeGrandTotal,
    showLiveTotals,
    previewTab,
  ]);

  const handleSubmitQuoteRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Silent bot honeypot check
    if (honeypot.trim().length > 0) {
      return;
    }

    // Client-side rate limit (10-second cooldown)
    const nowMs = Date.now();
    if (nowMs - lastSubmitAtRef.current < 10_000) {
      setFormError('Please wait a few seconds before submitting another quote request.');
      return;
    }
    lastSubmitAtRef.current = nowMs;

    if (quoteTimer.isExpired) {
      setFormError(
        'This quote price and logo offer has expired. Please refresh the quote to lock the latest yard rates before submitting.'
      );
      return;
    }

    if (
      !Number.isFinite(parsedMeasurement) ||
      (trade.id !== 'openings' && parsedMeasurement <= 0)
    ) {
      setFormError(`Please enter your project size (${trade.inputLabel}).`);
      return;
    }

    if (parsedMeasurement < trade.minInput || parsedMeasurement > trade.maxInput) {
      setFormError(
        `Please enter a measurement between ${trade.minInput} and ${trade.maxInput} ${trade.unitLabel}.`
      );
      return;
    }

    if (!finishTier) {
      setFormError('Please choose either Standard or Premium material specification.');
      return;
    }

    if (!region) {
      setFormError('Please select your County / Delivery Zone.');
      return;
    }

    if (!siteLocation.trim()) {
      setFormError('Please enter your exact Town / Estate / Site Location.');
      return;
    }

    if (!customerName.trim() || !customerEmail.trim() || !customerPhone.trim()) {
      setFormError('Please enter your name, email address, and WhatsApp phone number.');
      return;
    }

    const fullProjectNotes = [compiledSpecsSummary, projectNotes.trim()]
      .filter(Boolean)
      .join(' | Notes: ');

    const quoteNumber = `BSK-${trade.code}${String(safeMeasurement).padStart(3, '0')}-${Date.now()
      .toString()
      .slice(-3)}`;

    const packagePriceKsh =
      trade.category === 'interior' && trade.paystackPriceKsh
        ? trade.paystackPriceKsh
        : selectedTier.priceKsh;
    const packageLabel =
      trade.category === 'interior'
        ? `${trade.name} Fit-Out Schedule`
        : selectedTier.label;

    const sanitizedCustomerName = sanitizeText(customerName, 120);
    const sanitizedCustomerEmail = sanitizeText(customerEmail, 120);
    const sanitizedCustomerPhone = sanitizeText(customerPhone, 40);
    const sanitizedSiteLocation = sanitizeText(siteLocation, 160);
    const sanitizedProjectNotes = sanitizeNotes(fullProjectNotes, 1500);
    const sanitizedBrandName = sanitizeText(effectiveBrandName, 120);
    const sanitizedTagline = sanitizeText(effectiveTagline, 160);
    const sanitizedContact = sanitizeText(effectiveContact, 80);
    const sanitizedStudioName = effectiveStudioName ? sanitizeText(effectiveStudioName, 120) : undefined;
    const sanitizedFloorPlanRef = floorPlanRef ? sanitizeRefOrUrl(floorPlanRef, 300) : undefined;

    setSubmitting(true);
    const nowTs = Date.now();
    const newQuote: StoredQuote = {
      id: `q_${nowTs}`,
      ownerUid: user?.uid,
      quoteNumber,
      createdAt: nowTs,
      releaseAt: nowTs,
      dispatchedAt: null,
      status: 'held',
      manualHold: true,
      customerName: sanitizedCustomerName,
      customerEmail: sanitizedCustomerEmail,
      customerPhone: sanitizedCustomerPhone,
      tradeId: trade.id,
      tradeName: trade.name,
      measurement: safeMeasurement,
      unitLabel: trade.unitLabel,
      finishTier,
      regionName: region.name,
      siteLocation: sanitizedSiteLocation,
      projectNotes: sanitizedProjectNotes,
      brandName: sanitizedBrandName,
      tagline: sanitizedTagline,
      contact: sanitizedContact,
      emblemStyle,
      paletteId,
      items: computedItems,
      materialsTotal: computedMaterialsTotal,
      labourTotal: computedLabourTotal,
      grandTotal: computedGrandTotal,
      packageId: trade.category === 'interior' ? `interior_${trade.id}` : selectedTier.id,
      packageLabel,
      packagePriceKsh,
      partner: partnerName || undefined,
      whiteLabel: isWhiteLabelPreview || undefined,
      studioName: isWhiteLabelPreview && sanitizedStudioName ? sanitizedStudioName : undefined,
      floorPlanRef: sanitizedFloorPlanRef || undefined,
    };

    // Persist locally and in Firestore (if signed in) until M-Pesa/Paystack & verification release
    saveStoredQuote(newQuote);
    if (user?.uid) {
      try {
        await saveQuoteToFirestore(newQuote, user.uid);
      } catch {
        // Keep local quote preview working if offline or unverified
      }
    }
    setSubmittedQuote(newQuote);
    setPaystackAuthUrl('');
    setActivePaystackRef('');
    setAwaitingPaystack(false);
    setAutoCheckingPaystack(false);
    setPaystackVerifyMsg('');
    setShowSpecs(false);
    setShowLocalPrices(false);
    setPreviewTab('document');
    onQuoteSubmitted();

    // Pre-initialize Paystack checkout if PAYSTACK_SECRET_KEY is configured
    if (autoVerifyAvailable && customerEmail.trim()) {
      const initRef = `${quoteNumber}-${nowTs.toString().slice(-4)}`;
      setActivePaystackRef(initRef);
      initializePaystackTransaction({
        email: customerEmail.trim(),
        amountKsh: packagePriceKsh,
        reference: initRef,
        quoteId: newQuote.id,
        label: packageLabel,
        fallbackPayUrl: effectiveBasePayUrl,
      }).then((initRes) => {
        if (!initRes.fallbackShop && initRes.authorizationUrl) {
          setPaystackAuthUrl(initRes.authorizationUrl);
          if (initRes.reference) setActivePaystackRef(initRes.reference);
        }
      });
    }

    await postAppsScriptLead({
      quoteNumber,
      name: newQuote.customerName,
      businessName: brandInput.trim() ? sanitizeText(brandInput, 120) : (sanitizedStudioName || newQuote.customerName),
      nameBusiness: newQuote.customerName,
      email: newQuote.customerEmail,
      whatsapp: newQuote.customerPhone,
      county: newQuote.regionName,
      trade: newQuote.tradeName,
      dimensions: `${newQuote.measurement} ${newQuote.unitLabel} (${newQuote.finishTier})`,
      total: `KES ${newQuote.grandTotal.toLocaleString()}`,
      packageTier: `${packageLabel} (KSh ${packagePriceKsh})`,
      siteLocation: newQuote.siteLocation,
      brandName: newQuote.brandName,
      partner: partnerName || '',
      whiteLabel: isWhiteLabelPreview,
      studioName: sanitizedStudioName,
      floorPlanRef: sanitizedFloorPlanRef || '',
    });

    setSubmitting(false);
  };

  const handleFillSampleDemo = () => {
    setFormError('');
    setSubmittedQuote(null);
    if (trade.id !== 'roof') {
      onSelectTradeId('roof');
    }
    window.setTimeout(() => {
      setMeasurementInput('120');
      setFinishTier('standard');
      setRegionId('kiambu');
      setSiteLocation('Ruiru / Kiambu Road');
      setCustomerName('Maranatha Hardware & Timber');
      setCustomerEmail('sales@maranathahardware.co.ke');
      setCustomerPhone('0712 345 678');
      setProjectNotes('28G Box Profile, 10% wastage allowance included');
      setPreviewTab('document');
    }, 30);
  };

  const handleDownloadPng = (modeOverride?: 'letterhead' | 'logo-only' | 'banner') => {
    if (!showLiveTotals || !isExportUnlocked) return;
    const offscreen = document.createElement('canvas');
    const targetMode = modeOverride ?? canvasMode;
    renderBrandedQuoteToCanvas(offscreen, {
      brandName: activeBrandName,
      tagline: activeTagline,
      contact: activeContact,
      clientName: activeClientName,
      quoteNumber: activeQuoteNumber,
      tradeTitle: submittedQuote?.tradeName ?? trade.shortName,
      emblemStyle,
      palette,
      mode: targetMode,
      items: activeItems,
      totalKsh: activeGrandTotal,
      hidePrices: false,
    });
    const slug = (activeBrandName || 'buildsmart-quote')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const link = document.createElement('a');
    link.download = `${slug}-${targetMode}-${activeQuoteNumber.toLowerCase()}.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
  };

  const handleDownloadBrandedPdf = () => {
    if (!isExportUnlocked) return;
    downloadBrandedQuotePdf({
      brandName: activeBrandName,
      tagline: activeTagline,
      contact: activeContact,
      clientName: activeClientName,
      customerEmail: submittedQuote?.customerEmail || customerEmail.trim() || undefined,
      customerPhone: submittedQuote?.customerPhone || customerPhone.trim() || undefined,
      quoteNumber: activeQuoteNumber,
      tradeTitle: submittedQuote?.tradeName ?? trade.name,
      measurementLabel:
        isReleased && submittedQuote
          ? `${submittedQuote.measurement} ${submittedQuote.unitLabel}`
          : hasValidMeasurement
          ? `${safeMeasurement} ${trade.unitLabel}`
          : 'Sample Estimate',
      finishTier: submittedQuote?.finishTier ?? finishTier,
      regionName:
        submittedQuote?.regionName?.split(' (')[0] ??
        region?.name?.split(' (')[0] ??
        'Kenya',
      siteLocation: submittedQuote?.siteLocation || siteLocation.trim() || undefined,
      projectNotes: submittedQuote?.projectNotes || compiledSpecsSummary || undefined,
      emblemStyle,
      palette,
      items: activeItems,
      materialsTotal: activeMaterialsTotal,
      labourTotal: activeLabourTotal,
      grandTotal: activeGrandTotal,
      partnerName: submittedQuote?.partner || partnerName || undefined,
      whiteLabel: Boolean(submittedQuote?.whiteLabel ?? isWhiteLabelPreview),
      studioName: submittedQuote?.studioName || effectiveStudioName || undefined,
      studioPhone: effectiveStudioPhone || undefined,
      etimsControlNumber: (submittedQuote as { etimsControlNumber?: string } | null)
        ?.etimsControlNumber,
    });
  };

  const handleSelectPackageTier = (tierId: string) => {
    setSelectedTierId(tierId);
    const chosen = MPESA_TIERS.find((t) => t.id === tierId);
    if (submittedQuote && chosen) {
      const updatedList = updateStoredQuote(submittedQuote.id, {
        packageId: chosen.id,
        packageLabel: chosen.label,
        packagePriceKsh: chosen.priceKsh,
      });
      const updated = updatedList.find((q) => q.id === submittedQuote.id);
      if (updated) setSubmittedQuote(updated);
      if (autoVerifyAvailable && submittedQuote.customerEmail) {
        const nextRef = `${submittedQuote.quoteNumber}-${Date.now().toString().slice(-4)}`;
        setActivePaystackRef(nextRef);
        setPaystackAuthUrl('');
        initializePaystackTransaction({
          email: submittedQuote.customerEmail,
          amountKsh: chosen.priceKsh,
          reference: nextRef,
          quoteId: submittedQuote.id,
          label: chosen.label,
          fallbackPayUrl: chosen.payUrl,
        }).then((initRes) => {
          if (!initRes.fallbackShop && initRes.authorizationUrl) {
            setPaystackAuthUrl(initRes.authorizationUrl);
            if (initRes.reference) setActivePaystackRef(initRes.reference);
          }
        });
      }
      onQuoteSubmitted();
    }
  };

  const shareQuoteWhatsappUrl = useMemo(() => {
    const summaryLines = activeItems
      .map(
        (item) =>
          `• ${item.description}: ${item.quantity} ${item.unit} — KES ${item.estimatedKsh.toLocaleString()}`
      )
      .join('\n');
    const footerLine = isWhiteLabelPreview
      ? `Prepared by ${effectiveStudioName || activeBrandName}${
          effectiveStudioPhone ? ` · ${effectiveStudioPhone}` : ''
        }`
      : 'Generated via BuildSmart Kenya';
    const text =
      `*${activeBrandName.toUpperCase()} — QUOTATION ${activeQuoteNumber}*\n` +
      `Prepared for: ${activeClientName}\n` +
      `Trade: ${submittedQuote?.tradeName ?? trade.name} (${safeMeasurement || 120} ${trade.unitLabel})\n` +
      `Location: ${submittedQuote?.siteLocation || siteLocation || region?.name || 'Kenya'}\n\n` +
      (summaryLines ? `*Itemized Schedule:*\n${summaryLines}\n\n` : '') +
      `Materials Subtotal: KES ${activeMaterialsTotal.toLocaleString()}\n` +
      `Labour Subtotal: KES ${activeLabourTotal.toLocaleString()}\n` +
      `*Estimated Grand Total: KES ${activeGrandTotal.toLocaleString()}*\n\n` +
      footerLine;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [
    activeItems,
    activeBrandName,
    activeQuoteNumber,
    activeClientName,
    submittedQuote?.tradeName,
    submittedQuote?.siteLocation,
    trade.name,
    trade.unitLabel,
    safeMeasurement,
    siteLocation,
    region?.name,
    activeMaterialsTotal,
    activeLabourTotal,
    activeGrandTotal,
    isWhiteLabelPreview,
    effectiveStudioName,
    effectiveStudioPhone,
  ]);

  const handleTogglePaymentReceived = async () => {
    if (!submittedQuote) return;
    const isCurrentlyReceived = submittedQuote.status === 'dispatched';
    const nextStatus = isCurrentlyReceived ? 'held' : 'dispatched';
    const now = Date.now();

    const patch: Partial<StoredQuote> = {
      status: nextStatus,
      dispatchedAt: nextStatus === 'dispatched' ? now : null,
      manualHold: nextStatus === 'held',
      paymentRef:
        nextStatus === 'dispatched'
          ? submittedQuote.paymentRef || 'Payment Confirmed Received'
          : '',
    };

    // 1. Update localStorage
    const updatedList = updateStoredQuote(submittedQuote.id, patch);
    const updated = updatedList.find((q) => q.id === submittedQuote.id);
    if (updated) {
      setSubmittedQuote(updated);
    }

    // 2. Update Firestore if accessible
    try {
      await updateQuoteInFirestoreByAdmin(submittedQuote.id, {
        status: nextStatus,
        dispatchedAt: nextStatus === 'dispatched' ? 'server' : null,
        manualHold: nextStatus === 'held',
      });
    } catch {
      // Local state is already updated and active
    }

    // 3. Notify parent/other components
    onQuoteSubmitted();
  };

  const unlockQuoteFromPaystack = useCallback(
    async (quoteId: string, verifiedRef: string, sourceLabel: string) => {
      const updatedList = updateStoredQuote(quoteId, {
        status: 'dispatched',
        dispatchedAt: Date.now(),
        manualHold: false,
        paymentRef: verifiedRef,
      });
      const updated = updatedList.find((q) => q.id === quoteId);
      if (updated) setSubmittedQuote(updated);
      setAwaitingPaystack(false);
      setAutoCheckingPaystack(false);
      try {
        await updateQuoteInFirestoreByAdmin(quoteId, {
          status: 'dispatched',
          dispatchedAt: 'server',
          manualHold: false,
          paymentRef: verifiedRef,
        });
      } catch {
        // local state updated
      }
      setPaystackVerifyMsg(
        `Confirmed by Paystack (${verifiedRef}) — ${sourceLabel} & Exports Unlocked!`
      );
      onQuoteSubmitted();
    },
    [onQuoteSubmitted]
  );

  // Background polling & tab-return auto-verification after user opens Paystack checkout
  useEffect(() => {
    if (
      !submittedQuote ||
      submittedQuote.status === 'dispatched' ||
      !awaitingPaystack ||
      !autoVerifyAvailable ||
      !activePaystackRef
    ) {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const maxAttempts = 75;

    const runCheck = async () => {
      if (cancelled || attempts >= maxAttempts) return;
      attempts += 1;
      setAutoCheckingPaystack(true);
      const res = await verifyPaystackTransaction(activePaystackRef, submittedQuote.id);
      if (cancelled) return;
      setAutoCheckingPaystack(false);
      if (res.verified) {
        await unlockQuoteFromPaystack(
          submittedQuote.id,
          res.reference || activePaystackRef,
          'Auto-Ticked Payment Received ✓'
        );
      }
    };

    const handleReturnToTab = () => {
      if (document.visibilityState === 'visible') {
        void runCheck();
      }
    };

    window.addEventListener('focus', handleReturnToTab);
    document.addEventListener('visibilitychange', handleReturnToTab);
    const intervalId = window.setInterval(() => {
      void runCheck();
    }, 4000);

    return () => {
      cancelled = true;
      window.removeEventListener('focus', handleReturnToTab);
      document.removeEventListener('visibilitychange', handleReturnToTab);
      window.clearInterval(intervalId);
    };
  }, [
    submittedQuote,
    awaitingPaystack,
    autoVerifyAvailable,
    activePaystackRef,
    unlockQuoteFromPaystack,
  ]);

  const handleStartPaystackCheckout = (e?: React.MouseEvent<HTMLAnchorElement>) => {
    if (quoteTimer.isExpired) {
      e?.preventDefault();
      setPaystackVerifyMsg(
        'This quote price and logo offer has expired. Please click Refresh Quote to lock the latest yard rates before paying.'
      );
      return;
    }
    if (!submittedQuote) return;
    setAwaitingPaystack(true);
    if (autoVerifyAvailable && !activePaystackRef && submittedQuote.customerEmail) {
      const ref = `${submittedQuote.quoteNumber}-${Date.now().toString().slice(-4)}`;
      setActivePaystackRef(ref);
      initializePaystackTransaction({
        email: submittedQuote.customerEmail,
        amountKsh: effectiveCheckoutPriceKsh,
        reference: ref,
        quoteId: submittedQuote.id,
        label: submittedQuote.packageLabel || activeTier.label,
        fallbackPayUrl: effectiveBasePayUrl,
      }).then((initRes) => {
        if (!initRes.fallbackShop && initRes.authorizationUrl) {
          setPaystackAuthUrl(initRes.authorizationUrl);
          if (initRes.reference) setActivePaystackRef(initRes.reference);
        }
      });
    }
  };

  const handleVerifyPaystackRef = async () => {
    if (!submittedQuote || !paystackRefInput.trim()) return;
    setVerifyingPaystack(true);
    setPaystackVerifyMsg('');
    const result = await verifyPaystackTransaction(paystackRefInput.trim(), submittedQuote.id);
    if (result.verified) {
      await unlockQuoteFromPaystack(
        submittedQuote.id,
        result.reference || paystackRefInput.trim(),
        'Auto-Ticked Payment Received ✓'
      );
    } else {
      setPaystackVerifyMsg(
        result.message ||
          result.error ||
          'Not verified automatically yet. Finish M-Pesa PIN prompt or use "Tick Payment Received" if already paid.'
      );
    }
    setVerifyingPaystack(false);
  };

  const handleCopyPitch = async () => {
    if (!showLiveTotals) return;
    const pitch = `*${activeBrandName.toUpperCase()} — OFFICIAL QUOTE ${activeQuoteNumber}*\nPrepared for: ${activeClientName}\nProject: ${submittedQuote?.tradeName ?? trade.name} (${submittedQuote?.measurement ?? safeMeasurement} ${trade.unitLabel})\nEstimated Total: *KES ${activeGrandTotal.toLocaleString()}*\n\nReply *CONFIRM* to lock today's hardware rates and schedule site delivery.`;
    try {
      await navigator.clipboard.writeText(pitch);
      setCopiedPitch(true);
      window.setTimeout(() => setCopiedPitch(false), 2400);
    } catch {
      setCopiedPitch(false);
    }
  };

  const handleJumpToIntakeForm = () => {
    setHighlightIntake(true);
    window.setTimeout(() => setHighlightIntake(false), 1800);
    intakeFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => {
      measureInputRef.current?.focus({ preventScroll: true });
    }, 350);
  };

  return (
    <section
      id="quote-studio"
      className="py-16 lg:py-20 bg-transparent border-b border-white/10 scroll-mt-24 print:p-0 print:m-0 print:border-0 print:bg-white"
    >
      <div className="max-w-[1200px] mx-auto px-6 print:max-w-full print:px-0">
        {/* Executive Diaspora & Verification Callout Bar */}
        <div className="mb-8 bg-[#0B192C]/90 backdrop-blur-md border border-[#D4AF37]/40 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xl no-print">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#D4AF37]/40 text-[#F3E5AB] flex items-center justify-center shrink-0 mt-0.5">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-bold text-white">
                Building in Kenya from abroad? Verify your fundi&apos;s quote before sending money.
              </p>
              <p className="text-xs sm:text-sm text-slate-300 mt-0.5 leading-relaxed">
                Get a 2-minute desk check of mabati, cement, timber, cabinetry, and steel
                quantities anchored to live Kenyan hardware yard rates.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleJumpToIntakeForm}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#0B192C] bg-[#D4AF37] hover:bg-[#F3E5AB] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            <span>Verify a Fundi Quote Below ↓</span>
          </button>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 no-print">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-2">
              <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB]">
                {partnerName
                  ? `Official Building Budget Desk · ${partnerName} × BuildSmart Kenya`
                  : 'Quote Studio · 12 Structural & Interior Trades'}
              </p>
              {isRatesSynced && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-emerald-950/75 border border-emerald-400/40 text-[11px] font-semibold text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>✓ Synced with 2026 Kiambu &amp; Nairobi Yard Rates</span>
                </span>
              )}
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Choose your construction trade &amp; build your branded quote.
            </h2>
            <p className="mt-3 text-base text-slate-200 leading-relaxed">
              Switch between Structural &amp; Exterior (7) or Interior &amp; Fit-Out (5) calculators.
              Your architectural logo and itemized KSh schedule calculate instantaneously.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleFillSampleDemo}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors whitespace-nowrap shadow-lg cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#F3E5AB]" />
              <span>Fill Sample 120 m² Quote</span>
            </button>
            <button
              type="button"
              onClick={onOpenSampleModal}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-white/10 border border-white/25 hover:bg-white/20 rounded-xl transition-colors whitespace-nowrap backdrop-blur-xs cursor-pointer"
            >
              View 120 m² Sample Schedule
            </button>
          </div>
        </div>

        {/* Mode Switcher: Structural & Exterior (7) vs Interior & Fit-Out (4) */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 no-print">
          <div
            role="tablist"
            aria-label="Construction vs Interior Mode"
            className="inline-flex items-center gap-1.5 p-1 bg-[#0B192C]/95 border border-white/20 rounded-xl shadow-lg"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'structural'}
              onClick={() => {
                if (activeCategory !== 'structural') {
                  setSubmittedQuote(null);
                  onSelectTradeId('roof');
                }
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                activeCategory === 'structural'
                  ? 'bg-[#D4AF37] text-[#0B192C] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Structural &amp; Exterior (7)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'interior'}
              onClick={() => {
                if (activeCategory !== 'interior') {
                  setSubmittedQuote(null);
                  onSelectTradeId('gypsum_ceiling');
                }
              }}
              className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors cursor-pointer ${
                activeCategory === 'interior'
                  ? 'bg-[#D4AF37] text-[#0B192C] shadow-xs'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              Interior &amp; Fit-Out (5)
            </button>
          </div>

          <p className="text-xs text-slate-300 font-medium hidden sm:block">
            {activeCategory === 'structural'
              ? 'Roofing, Foundation, Cabro, Septic, Painting, Openings & Full House'
              : 'Gypsum Ceiling, Kitchen, Wardrobes, TV Wall & Full Interior Fit-Out'}
          </p>
        </div>

        {/* Active Category Trade Tabs */}
        <div className="mb-8 no-print">
          <div
            role="tablist"
            aria-label="Trade Quote Forms"
            className={`grid gap-2.5 ${
              activeCategory === 'interior'
                ? 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5'
                : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-7'
            }`}
          >
            {visibleCategoryTrades.map((t) => {
              const active = t.id === trade.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setSubmittedQuote(null);
                    onSelectTradeId(t.id);
                  }}
                  className={`text-left px-3.5 py-3 rounded-xl border text-xs transition-all cursor-pointer ${
                    active
                      ? 'bg-[#B8470F] border-[#D4AF37] text-white shadow-lg'
                      : 'bg-white/95 backdrop-blur-sm border-white/25 text-slate-800 hover:bg-white hover:border-[#D4AF37]/60'
                  }`}
                >
                  <span
                    className={`block font-mono text-[11px] font-semibold ${
                      active ? 'text-[#F3E5AB]' : 'text-[#B8470F]'
                    }`}
                  >
                    Form {t.code}
                    {t.paystackPriceKsh ? ` · KSh ${t.paystackPriceKsh}` : ''}
                  </span>
                  <span className="block font-bold truncate mt-0.5">{t.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT PANEL: 6-STEP WIZARD FOR FULL HOUSE OR SINGLE-SCREEN FORM FOR ALL OTHER TRADES */}
          {trade.id === 'house' ? (
            <div className="lg:col-span-5 no-print scroll-mt-24">
              <FullHouseWizard
                partnerName={partnerName}
                shopPreset={shopPreset}
                emblemStyle={emblemStyle}
                palette={palette}
                paletteId={paletteId}
                submittedQuote={submittedQuote}
                onSubmittedQuoteChange={setSubmittedQuote}
                onQuoteSubmitted={onQuoteSubmitted}
                onNavigateShops={onNavigateShops}
                onLivePreviewUpdate={setFullHousePreview}
              />
            </div>
          ) : (
          <form
            id="quote-intake-form"
            ref={intakeFormRef}
            onSubmit={handleSubmitQuoteRequest}
            className={`lg:col-span-5 bg-white/95 backdrop-blur-md border rounded-2xl p-6 space-y-6 no-print scroll-mt-24 shadow-2xl transition-all duration-300 ${
              highlightIntake
                ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/60 ring-offset-2 ring-offset-[#0B192C]'
                : 'border-white/25'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    01. {trade.name} Specification &amp; Sizing
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">{trade.formTitle}</p>
                </div>
                <span className="text-[11px] font-mono font-semibold text-slate-500 shrink-0 mt-0.5">
                  {trade.specFields.length} specs · {trade.priceFields.length} rates
                </span>
              </div>

              <div className="mb-4 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-800">
                <div className="flex items-center gap-2 min-w-0">
                  {isRatesSynced ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-semibold text-emerald-900">
                        ✓ Synced with 2026 Kiambu &amp; Nairobi Yard Rates
                      </span>
                    </>
                  ) : (
                    <span className="font-semibold text-slate-800">
                      Kenya-Wide Benchmark Rates · 47 Counties
                    </span>
                  )}
                </div>
                {onNavigateVendor && (
                  <button
                    type="button"
                    onClick={onNavigateVendor}
                    className="text-[11px] font-semibold text-[#B8470F] underline hover:text-[#9C3B0B] whitespace-nowrap cursor-pointer"
                  >
                    Live Store Rates →
                  </button>
                )}
              </div>

              <div className="space-y-4">
                <input
                  type="text"
                  name="company_website_url"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  className="hidden"
                />

                {/* Quick House-Size Presets for area-based trades */}
                {trade.unitLabel === 'm²' && trade.maxInput >= 200 && (
                  <div className="space-y-1.5">
                    <span className="block text-[11px] font-semibold text-slate-600">
                      Quick House Size Presets (tap to fill):
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { label: '1-Bed (~45 m²)', val: 45 },
                        { label: '2-Bed (~85 m²)', val: 85 },
                        { label: '3-Bed (~120 m²)', val: 120 },
                        { label: '4-Bed (~200 m²)', val: 200 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => {
                            setSubmittedQuote(null);
                            setMeasurementInput(String(preset.val));
                          }}
                          className={`px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                            measurementInput === String(preset.val)
                              ? 'bg-[#0B192C] text-white border-[#0B192C]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Primary Measurement + Spec Level */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="studio-measure"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        {trade.inputLabel} *
                      </label>
                      {trade.unitLabel === 'm²' && (
                        <button
                          type="button"
                          onClick={() => setShowLxWHelper((v) => !v)}
                          className="text-[11px] font-semibold text-[#B8470F] hover:underline cursor-pointer"
                        >
                          {showLxWHelper ? 'Hide L × W' : "Don't know m²? L × W"}
                        </button>
                      )}
                    </div>
                    {showLxWHelper && trade.unitLabel === 'm²' && (
                      <div className="mb-2 p-2.5 rounded-lg bg-amber-50/80 border border-amber-200 grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                            Length (m)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={helperLength}
                            onChange={(e) => {
                              const l = e.target.value;
                              setHelperLength(l);
                              const area = Number(l) * Number(helperWidth);
                              if (Number.isFinite(area) && area > 0) {
                                setSubmittedQuote(null);
                                setMeasurementInput(String(Math.round(area * 10) / 10));
                              }
                            }}
                            placeholder="e.g. 12"
                            className="w-full h-8 px-2 rounded border border-amber-300 bg-white text-xs font-mono text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                            Width (m)
                          </label>
                          <input
                            type="number"
                            min="1"
                            step="any"
                            value={helperWidth}
                            onChange={(e) => {
                              const w = e.target.value;
                              setHelperWidth(w);
                              const area = Number(helperLength) * Number(w);
                              if (Number.isFinite(area) && area > 0) {
                                setSubmittedQuote(null);
                                setMeasurementInput(String(Math.round(area * 10) / 10));
                              }
                            }}
                            placeholder="e.g. 10"
                            className="w-full h-8 px-2 rounded border border-amber-300 bg-white text-xs font-mono text-slate-900"
                          />
                        </div>
                      </div>
                    )}
                    <input
                      ref={measureInputRef}
                      id="studio-measure"
                      type="number"
                      min={trade.minInput}
                      max={trade.maxInput}
                      step="any"
                      required
                      value={measurementInput}
                      onChange={(e) => {
                        setSubmittedQuote(null);
                        setMeasurementInput(e.target.value);
                      }}
                      placeholder={`e.g. ${trade.defaultInput}`}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      {trade.inputHelper} · Allowed: {trade.minInput}–{trade.maxInput} {trade.unitLabel}
                    </p>
                    {measurementInput.trim() !== '' &&
                      (Number(measurementInput) < trade.minInput ||
                        Number(measurementInput) > trade.maxInput) && (
                        <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2.5 py-1.5 mt-1.5">
                          Please enter a value between {trade.minInput} and {trade.maxInput}{' '}
                          {trade.unitLabel} (typical: {trade.defaultInput} {trade.unitLabel}).
                        </p>
                      )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="block text-xs font-semibold text-slate-700">
                        Material Spec Level *
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowSpecGuideModal(true)}
                        className="text-[11px] text-blue-600 hover:text-blue-800 font-medium inline-flex items-center gap-1 transition-colors group"
                        title="Compare Standard vs Premium specs for this trade"
                      >
                        <HelpCircle className="w-3.5 h-3.5 group-hover:scale-110 transition-transform text-blue-500" />
                        <span>What's this?</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg h-11">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedQuote(null);
                          setFinishTier('standard');
                        }}
                        className={`text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
                          finishTier === 'standard'
                            ? 'bg-white text-slate-900 shadow-xs ring-1 ring-slate-200'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span>Standard</span>
                        {finishTier === 'standard' && (
                          <Check className="w-3.5 h-3.5 text-blue-600" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmittedQuote(null);
                          setFinishTier('premium');
                        }}
                        className={`text-xs font-semibold rounded-md transition-all flex items-center justify-center gap-1.5 ${
                          finishTier === 'premium'
                            ? 'bg-white text-slate-900 shadow-xs ring-1 ring-amber-300'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        <span>Premium</span>
                        {finishTier === 'premium' && (
                          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        )}
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                      {finishTier === 'standard' ? (
                        <span className="text-slate-700">
                          <strong className="text-blue-700 font-semibold">Standard:</strong>{' '}
                          {tradeTierDetail.standard.tagline}
                        </span>
                      ) : finishTier === 'premium' ? (
                        <span className="text-slate-700">
                          <strong className="text-amber-700 font-semibold">Premium:</strong>{' '}
                          {tradeTierDetail.premium.tagline}
                        </span>
                      ) : (
                        <span>
                          Choose <strong>Standard</strong> (budget-friendly) or{' '}
                          <strong>Premium</strong> (heavy-duty / architectural).
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Active Material Spec Level Details Banner */}
                {finishTier && (
                  <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/90 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                        {finishTier === 'premium' ? (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <span>Active Spec: {tradeTierDetail.premium.title}</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            <span>Active Spec: {tradeTierDetail.standard.title}</span>
                          </>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSpecGuideModal(true)}
                        className="text-[11px] text-blue-600 hover:text-blue-800 hover:underline font-medium shrink-0"
                      >
                        Compare specs →
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      {finishTier === 'premium'
                        ? tradeTierDetail.premium.description
                        : tradeTierDetail.standard.description}
                      {' '}
                      <span className="text-slate-500 font-medium">
                        ({finishTier === 'premium' ? tradeTierDetail.premium.costImpact : tradeTierDetail.standard.costImpact})
                      </span>
                    </p>
                  </div>
                )}

                {/* Collapsible Dropdown for Trade Specifications & Local Hardware Prices */}
                <div ref={specsDropdownRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={showSpecs}
                    onClick={() => setShowSpecs((prev) => !prev)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg border text-left transition-colors ${
                      showSpecs
                        ? 'bg-[#0B192C] border-[#0B192C] text-white'
                        : 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wider truncate">
                        {trade.name} Specifications &amp; Local Rates
                      </p>
                      <p
                        className={`text-[11px] truncate mt-0.5 ${
                          showSpecs ? 'text-slate-300' : 'text-slate-500'
                        }`}
                      >
                        {(() => {
                          const customCount =
                            Object.values(tradeSpecs).filter((v) => v.trim() !== '').length +
                            Object.values(localPrices).filter((v) => v.trim() !== '').length;
                          if (customCount > 0) {
                            return `${customCount} custom ${
                              customCount === 1 ? 'value' : 'values'
                            } set · Click to ${showSpecs ? 'hide' : 'edit'}`;
                          }
                          return `Optional (${trade.specFields.length} specs, ${trade.priceFields.length} rates) · Click to customize`;
                        })()}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      <span>{showSpecs ? 'Close' : 'Customize'}</span>
                      {showSpecs ? (
                        <ChevronUp className="w-4 h-4 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" />
                      )}
                    </span>
                  </button>

                  {showSpecs && (
                    <div className="mt-2 bg-white border border-slate-300 rounded-xl shadow-lg overflow-hidden">
                      <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                        <p className="text-[11px] text-slate-600 leading-snug">
                          Leave any assumption blank to use the typical Kenya value shown.
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setShowSpecs(false);
                            setShowLocalPrices(false);
                          }}
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-md shrink-0"
                        >
                          Done
                        </button>
                      </div>

                      <div className="p-4 max-h-[380px] overflow-y-auto space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {trade.specFields.map((field) => (
                            <div
                              key={field.id}
                              className={
                                field.type === 'select' || field.label.length > 34
                                  ? 'sm:col-span-2'
                                  : ''
                              }
                            >
                              <label
                                htmlFor={`spec-${trade.id}-${field.id}`}
                                className="block text-xs font-semibold text-slate-700 mb-1"
                              >
                                {field.label}
                              </label>
                              {field.type === 'select' ? (
                                <select
                                  id={`spec-${trade.id}-${field.id}`}
                                  value={tradeSpecs[field.id] ?? ''}
                                  onChange={(e) => {
                                    setSubmittedQuote(null);
                                    setFormError('');
                                    setTradeSpecs((prev) => ({
                                      ...prev,
                                      [field.id]: e.target.value,
                                    }));
                                  }}
                                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                                >
                                  <option value="" disabled>
                                    {field.placeholder}
                                  </option>
                                  {(field.options ?? []).map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  id={`spec-${trade.id}-${field.id}`}
                                  type="number"
                                  step={field.step ?? 'any'}
                                  min={field.min}
                                  max={field.max}
                                  value={tradeSpecs[field.id] ?? ''}
                                  onChange={(e) => {
                                    setSubmittedQuote(null);
                                    setFormError('');
                                    setTradeSpecs((prev) => ({
                                      ...prev,
                                      [field.id]: e.target.value,
                                    }));
                                  }}
                                  placeholder={field.placeholder}
                                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#0B192C]"
                                />
                              )}
                              <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                                {field.helper}
                              </p>
                            </div>
                          ))}
                        </div>

                        {/* Nested Optional Local Hardware Prices (KSh) */}
                        <div className="pt-3 border-t border-slate-200">
                          <button
                            type="button"
                            onClick={() => setShowLocalPrices((prev) => !prev)}
                            className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-[#0B192C] hover:text-[#B8470F] py-1"
                          >
                            <span>
                              Your Local Prices (KSh) — Optional ({trade.priceFields.length}{' '}
                              editable rates)
                            </span>
                            {showLocalPrices ? (
                              <ChevronUp className="w-4 h-4 shrink-0" />
                            ) : (
                              <ChevronDown className="w-4 h-4 shrink-0" />
                            )}
                          </button>
                          {showLocalPrices && (
                            <div className="mt-3 space-y-3">
                              <p className="text-[11px] text-slate-500 leading-snug">
                                Enter prices you have been quoted in your area, or leave blank to
                                use our current Kenya baseline price.
                              </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {trade.priceFields.map((pf) => {
                                    const syncedDefault = getLivePriceFieldDefault(
                                      trade.id,
                                      pf.id,
                                      pf.defaultPrice,
                                      liveRates
                                    );
                                    return (
                                      <div key={pf.id} className="sm:col-span-2">
                                        <label
                                          htmlFor={`price-${trade.id}-${pf.id}`}
                                          className="block text-xs font-semibold text-slate-700 mb-1"
                                        >
                                          {pf.label}
                                        </label>
                                        <input
                                          id={`price-${trade.id}-${pf.id}`}
                                          type="number"
                                          min={0}
                                          step="any"
                                          value={localPrices[pf.id] ?? ''}
                                          onChange={(e) => {
                                            setSubmittedQuote(null);
                                            setLocalPrices((prev) => ({
                                              ...prev,
                                              [pf.id]: e.target.value,
                                            }));
                                          }}
                                          placeholder={`Current: ${syncedDefault.toLocaleString()} ${pf.unit} (leave blank to use ours)`}
                                          className="w-full h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#0B192C]"
                                        />
                                        <p className="text-[11px] text-slate-500 mt-0.5">
                                          {pf.helper}
                                        </p>
                                      </div>
                                    );
                                  })}
                                </div>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                        <button
                          type="button"
                          onClick={() => {
                            setShowSpecs(false);
                            setShowLocalPrices(false);
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Done Editing Specifications</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="studio-region"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      County / Delivery Zone
                    </label>
                    <select
                      id="studio-region"
                      required
                      value={regionId}
                      onChange={(e) => {
                        setSubmittedQuote(null);
                        setRegionId(e.target.value);
                      }}
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    >
                      <option value="" disabled>
                        Select county...
                      </option>
                      {KENYA_REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="studio-location"
                      className="block text-xs font-semibold text-slate-700 mb-1.5"
                    >
                      Town / Estate / Site Location
                    </label>
                    <input
                      id="studio-location"
                      type="text"
                      required
                      value={siteLocation}
                      onChange={(e) => {
                        setSubmittedQuote(null);
                        setSiteLocation(e.target.value);
                      }}
                      placeholder="e.g. Ruiru, Kamakis"
                      className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="studio-notes"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Additional Site Notes / Delivery Date (Optional)
                  </label>
                  <textarea
                    id="studio-notes"
                    rows={2}
                    value={projectNotes}
                    onChange={(e) => {
                      setSubmittedQuote(null);
                      setProjectNotes(e.target.value);
                    }}
                    placeholder="e.g. Preferred mabati colour, lorry access details, or target delivery date"
                    className="w-full px-3 py-2.5 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  02. Where Should We Send Your PDF?
                </h3>
                {shopPreset && (
                  <button
                    type="button"
                    onClick={onClearShopPreset}
                    className="text-xs font-semibold text-[#B8470F] hover:underline"
                  >
                    Use Auto-Brand
                  </button>
                )}
              </div>

              <div>
                <label
                  htmlFor="client-name"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Your Name or Business / Site Name
                </label>
                <input
                  id="client-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Maranatha Hardware or James Mwangi"
                  className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="client-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email Address
                  </label>
                  <input
                    id="client-email"
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="client-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    WhatsApp / Phone
                  </label>
                  <input
                    id="client-phone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0712 345 678"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              {/* Dual Branding & White-Label Studio Mode */}
              <DualBrandingFields
                brandInput={brandInput}
                onBrandInputChange={setBrandInput}
                selectedYardId={selectedYardId}
                onSelectYardId={setSelectedYardId}
                whiteLabel={whiteLabel}
                onWhiteLabelChange={setWhiteLabel}
                studioName={studioName}
                onStudioNameChange={setStudioName}
                studioPhone={studioPhone}
                onStudioPhoneChange={setStudioPhone}
                floorPlanRef={floorPlanRef}
                onFloorPlanRefChange={setFloorPlanRef}
                onNavigateShops={onNavigateShops}
              />

              {/* Package Tier Selector inside Submit Quote Request */}
              {trade.category === 'interior' && trade.paystackPriceKsh ? (
                <div className="bg-amber-50 border border-[#D4AF37] rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {trade.name} Verification &amp; MDF/Gypsum PDF
                    </span>
                    <span className="font-mono text-xs font-bold text-[#B8470F] tabular-nums">
                      KSh {trade.paystackPriceKsh.toLocaleString()}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    Includes exact board cut-list, hardware fittings count, LED profile lengths &amp; fundi carpentry labour schedule.
                  </p>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      Select Verification &amp; PDF Release Package *
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-[#B8470F] tabular-nums">
                      KSh {selectedTier.priceKsh.toLocaleString()}
                    </span>
                  </div>
                  <div
                    role="radiogroup"
                    aria-label="Verification and PDF Release Package"
                    className="grid grid-cols-1 sm:grid-cols-3 gap-2"
                  >
                    {MPESA_TIERS.map((t) => {
                      const active = selectedTier.id === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => handleSelectPackageTier(t.id)}
                          className={`flex flex-col items-start justify-between gap-1 px-3 py-2.5 rounded-lg text-left transition-all border cursor-pointer ${
                            active
                              ? 'bg-[#B8470F] border-[#B8470F] text-white shadow-sm'
                              : 'bg-white border-slate-300 text-slate-900 hover:border-slate-400 hover:bg-slate-50'
                          }`}
                        >
                          <span className="text-[11px] font-semibold leading-tight">
                            {t.label}
                          </span>
                          <span
                            className={`font-mono text-xs font-bold tabular-nums ${
                              active ? 'text-[#F3E5AB]' : 'text-[#0B192C]'
                            }`}
                          >
                            KSh {t.priceKsh.toLocaleString()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    <strong>{selectedTier.title}:</strong> {selectedTier.description}
                  </p>
                </div>
              )}

              {formError && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  {formError}
                </p>
              )}

              <QuoteValidityBanner
                formattedTime={quoteTimer.formattedTime}
                isExpired={quoteTimer.isExpired}
                isWarning={quoteTimer.isWarning}
                isRefreshing={quoteTimer.isRefreshing}
                isPaidUnlocked={isExportUnlocked}
                onRefresh={() => void handleRefreshExpiredQuote()}
                compact
              />

              <button
                type="submit"
                disabled={submitting || quoteTimer.isExpired}
                aria-disabled={submitting || quoteTimer.isExpired}
                className="w-full py-3.5 px-5 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors disabled:opacity-50 disabled:bg-slate-400 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'Submitting Quote Request...'
                    : `Submit Quote Request (${
                        trade.category === 'interior' && trade.paystackPriceKsh
                          ? `${trade.name} · KSh ${trade.paystackPriceKsh.toLocaleString()}`
                          : `${selectedTier.label} · KSh ${selectedTier.priceKsh.toLocaleString()}`
                      })`}
                </span>
              </button>

              {quoteTimer.isExpired && (
                <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                  Your current logo offer and quote price has expired. Click{' '}
                  <button
                    type="button"
                    onClick={() => void handleRefreshExpiredQuote()}
                    disabled={quoteTimer.isRefreshing}
                    className="font-bold underline hover:text-red-900 cursor-pointer"
                  >
                    Refresh Quote
                  </button>{' '}
                  above to re-sync live yard rates and re-enable submission without losing your measurements.
                </p>
              )}

              {submittedQuote && (
                <div className="bg-slate-50 border-2 border-[#D4AF37] rounded-xl p-4 space-y-3 mt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5 text-[#B8470F]" />
                      <span>
                        Step 1 — Pay for {submittedQuote.packageLabel || activeTier.label} (KSh{' '}
                        {effectiveCheckoutPriceKsh.toLocaleString()})
                      </span>
                    </p>
                    <span className="text-[11px] font-mono font-semibold text-slate-600">
                      Ref: {submittedQuote.quoteNumber}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2 bg-white border border-slate-200 rounded-lg p-3">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900">
                        Selected Package: {submittedQuote.packageLabel || activeTier.label} —{' '}
                        <span className="font-mono text-[#B8470F] tabular-nums">
                          KSh {effectiveCheckoutPriceKsh.toLocaleString()}
                        </span>
                      </p>
                      <p className="text-[11px] text-slate-600 mt-0.5">
                        Instant <strong>Paystack M-Pesa STK Push</strong> or Card checkout.
                      </p>
                    </div>
                    <a
                      href={quoteTimer.isExpired ? '#refresh-quote' : effectivePaystackHref}
                      target={quoteTimer.isExpired ? undefined : '_blank'}
                      rel={quoteTimer.isExpired ? undefined : 'noopener noreferrer'}
                      onClick={handleStartPaystackCheckout}
                      aria-disabled={quoteTimer.isExpired}
                      className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        quoteTimer.isExpired
                          ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                          : 'text-white bg-[#B8470F] hover:bg-[#9C3B0B]'
                      }`}
                    >
                      <span>
                        {quoteTimer.isExpired
                          ? 'Quote Expired — Refresh Quote to Pay'
                          : `Pay KSh ${effectiveCheckoutPriceKsh.toLocaleString()} on Paystack →`}
                      </span>
                    </a>
                    <a
                      href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                        `Hello BuildSmart Kenya, I want to pay/order via WhatsApp for Quote ${submittedQuote.quoteNumber} (${submittedQuote.tradeName} — KSh ${effectiveCheckoutPriceKsh.toLocaleString()}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Order on WhatsApp</span>
                    </a>
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-500 leading-relaxed">
                Your custom logo is automatically generated from your project. Complete Paystack M-Pesa/Card checkout or click <strong>Tick Payment Received</strong> to unlock your official PDF and logo exports immediately.
              </p>
            </div>
          </form>
          )}

          {/* RIGHT PANEL: LIVE BRANDED QUOTE PREVIEW & ACTIONS */}
          <div className="lg:col-span-7 space-y-5 print:col-span-12 pb-24">
            {submittedQuote && (
              <div
                className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print shadow-lg transition-all ${
                  isExportUnlocked
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : 'bg-amber-50/95 border-amber-200 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  {isExportUnlocked ? (
                    <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  ) : (
                    <Lock className="w-5 h-5 text-[#B8470F] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-bold">
                      {isExportUnlocked
                        ? `Quote ${submittedQuote.quoteNumber} Payment Received — Exports Unlocked!`
                        : `Quote ${submittedQuote.quoteNumber} Submitted — Awaiting Payment`}
                    </p>
                    <p className="text-xs mt-0.5 opacity-90 leading-relaxed">
                      {isExportUnlocked ? (
                        <>
                          Payment confirmed for <strong>{submittedQuote.customerName}</strong> (KES{' '}
                          {submittedQuote.grandTotal.toLocaleString()}). Clean Branded PDF,
                          Print sheet, and Logo PNG exports are unlocked below.
                        </>
                      ) : (
                        <>
                          Lead logged for <strong>{submittedQuote.customerName}</strong> (KES{' '}
                          {submittedQuote.grandTotal.toLocaleString()}). Complete Paystack M-Pesa STK or Card checkout, then click <strong>Tick Payment Received</strong> to unlock your clean exports.
                        </>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleTogglePaymentReceived}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition-all whitespace-nowrap shadow-sm cursor-pointer ${
                      isExportUnlocked
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white ring-2 ring-emerald-600/30'
                        : 'bg-[#B8470F] hover:bg-[#9C3B0B] text-white hover:shadow-md'
                    }`}
                    title={
                      isExportUnlocked
                        ? 'Payment marked as received. Click to untick / revert to pending.'
                        : 'Click to tick that payment has been received and unlock exports.'
                    }
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center transition-colors ${
                        isExportUnlocked
                          ? 'bg-white text-emerald-700'
                          : 'border-2 border-white'
                      }`}
                    >
                      {isExportUnlocked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                    <span>
                      {isExportUnlocked ? 'Payment Received ✓' : 'Tick Payment Received'}
                    </span>
                  </button>
                </div>
              </div>
            )}

                {/* Offer & Quote Price Validity Countdown */}
                <div className="no-print">
                  <QuoteValidityBanner
                    formattedTime={quoteTimer.formattedTime}
                    isExpired={quoteTimer.isExpired}
                    isWarning={quoteTimer.isWarning}
                    isRefreshing={quoteTimer.isRefreshing}
                    isPaidUnlocked={isExportUnlocked}
                    onRefresh={() => void handleRefreshExpiredQuote()}
                  />
                </div>

                {/* View Mode Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 no-print">
                  <div className="inline-flex flex-wrap sm:flex-nowrap max-w-full items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setPreviewTab('document')}
                      className={`px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        previewTab === 'document'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Branded Quote Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewTab('canvas')}
                      className={`px-2.5 sm:px-3.5 py-2 text-[11px] sm:text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                        previewTab === 'canvas'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Logo &amp; Mockup Image
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `BuildSmart Kenya Estimate {trade.shortName} · ${region?.name || 'Nairobi Metro'}:\nSize: ${measurementInput || trade.defaultInput} ${trade.unitLabel}\nEstimated Total: KSh ${activeGrandTotal.toLocaleString()}\nCalculate yours: https://buildsmartkenya254.netlify.app/`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <span>Share on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setVariationOffset((v) => v + 1)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Switch Logo Style</span>
                    </button>
                  </div>

                  {previewTab === 'canvas' && (
                    <div className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
                      <button
                        type="button"
                        onClick={() => setCanvasMode('letterhead')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                          canvasMode === 'letterhead'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Quote + Logo Sheet
                      </button>
                      <button
                        type="button"
                        onClick={() => setCanvasMode('logo-only')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                          canvasMode === 'logo-only'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Logo Mark
                      </button>
                      <button
                        type="button"
                        onClick={() => setCanvasMode('banner')}
                        className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                          canvasMode === 'banner'
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Header Banner
                      </button>
                    </div>
                  )}
                </div>

                {/* DOCUMENT VIEW */}
                {previewTab === 'document' ? (
                  <div
                    className={`bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xl ${
                      isExportUnlocked ? 'print-only-quote' : 'no-print'
                    }`}
                  >
                    {/* Branded Header with Auto-Generated Logo */}
                    <div
                      style={{
                        backgroundColor: palette.primary,
                        borderBottom: `4px solid ${palette.accent}`,
                      }}
                      className="p-5 sm:p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0 flex-1">
                        <LogoEmblem
                          name={activeBrandName}
                          style={emblemStyle}
                          palette={palette}
                          size={64}
                        />
                        <div className="min-w-0 flex-1">
                          <p
                            style={{ color: palette.accentLight }}
                            className="text-[11px] sm:text-xs font-semibold tracking-wider uppercase break-words"
                          >
                            {activeTagline}
                          </p>
                          <h3 className="text-lg sm:text-2xl font-bold text-white tracking-tight break-words leading-snug mt-0.5">
                            {activeBrandName.toUpperCase()}
                          </h3>
                          <p className="text-xs text-slate-300 mt-1 break-words">
                            {activeContact}
                          </p>
                        </div>
                      </div>
                      <div className="sm:text-right shrink-0">
                        <p
                          style={{ color: palette.accentLight }}
                          className="text-xs font-mono font-semibold"
                        >
                          {activeQuoteNumber}
                        </p>
                        <p className="text-xs text-slate-300 mt-0.5">
                          {isWhiteLabelPreview
                            ? 'White-Label Client Proposal'
                            : isReleased
                            ? 'Official Branded Quote'
                            : 'Live Branded Quote Preview'}
                        </p>
                      </div>
                    </div>

                    {/* Quote Metadata Strip */}
                    <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 space-y-1.5 text-xs text-slate-600">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="font-semibold text-slate-900">Prepared for:</span>{' '}
                          {activeClientName}
                          {(submittedQuote?.siteLocation || siteLocation.trim()) && (
                            <span className="text-slate-500">
                              {' '}
                              · {submittedQuote?.siteLocation || siteLocation.trim()}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span>{submittedQuote?.tradeName ?? trade.name}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {isReleased && submittedQuote
                              ? `${submittedQuote.measurement} ${submittedQuote.unitLabel}`
                              : isFullHouseLive && fullHousePreview
                              ? `${fullHousePreview.measurement} ${trade.unitLabel}`
                              : hasValidMeasurement
                              ? `${safeMeasurement} ${trade.unitLabel}`
                              : 'Size not entered'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="capitalize">
                            {isReleased && submittedQuote
                              ? `${submittedQuote.finishTier} spec`
                              : isFullHouseLive && fullHousePreview
                              ? fullHousePreview.finishTierLabel
                              : finishTier
                              ? `${finishTier} spec`
                              : 'Spec not selected'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            {isReleased && submittedQuote
                              ? submittedQuote.regionName.split(' (')[0]
                              : isFullHouseLive && fullHousePreview
                              ? fullHousePreview.regionName.split(' (')[0]
                              : region
                              ? region.name.split(' (')[0]
                              : 'County not selected'}
                          </span>
                        </div>
                      </div>
                      {(submittedQuote?.projectNotes ||
                        compiledSpecsSummary ||
                        (isFullHouseLive && fullHousePreview?.summaryPills.length)) && (
                        <p className="text-[11px] text-slate-500 pt-1 border-t border-slate-200/70">
                          <span className="font-semibold text-slate-700">Selected Specs:</span>{' '}
                          {submittedQuote?.projectNotes ||
                            (isFullHouseLive && fullHousePreview
                              ? fullHousePreview.summaryPills.join(' · ')
                              : compiledSpecsSummary)}
                        </p>
                      )}
                    </div>

                    {/* Line-item Schedule Table */}
                    <div className="overflow-x-auto">
                      {activeItems.length === 0 ? (
                        <div className="px-6 py-10 text-center space-y-2 bg-white">
                          <p className="text-sm font-semibold text-slate-800">
                            Complete the {trade.name} specifications, project size, material tier,
                            and county on the left to build your itemized schedule.
                          </p>
                          <p className="text-xs text-slate-500 max-w-md mx-auto">
                            Your custom architectural logo above updates automatically as you
                            choose your trade form and enter your business or client name.
                          </p>
                        </div>
                      ) : (
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 bg-white text-xs font-semibold text-slate-500 uppercase tracking-wider">
                              <th className="py-3 px-6">Item Description</th>
                              <th className="py-3 px-4 text-right">Qty</th>
                              <th className="py-3 px-6 text-right">Estimated KSh</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-sm">
                            {activeItems.map((item, idx) => (
                              <tr
                                key={idx}
                                className={
                                  item.category === 'labour' ? 'bg-amber-50/40' : 'bg-white'
                                }
                              >
                                <td className="py-3 px-6 text-slate-800 font-medium">
                                  {item.description}
                                </td>
                                <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600 whitespace-nowrap">
                                  {item.quantity} {item.unit}
                                </td>
                                <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                                  {showLiveTotals ? (
                                    <span className="text-slate-900">
                                      KES {item.estimatedKsh.toLocaleString()}
                                    </span>
                                  ) : (
                                    <span className="text-amber-700 text-xs">
                                      Enter project details
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>

                    {/* Subtotals & Grand Total */}
                    <div className="px-6 py-5 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-6 text-xs text-slate-300">
                        <div>
                          <span className="block text-slate-400">Materials Subtotal</span>
                          <span className="font-mono tabular-nums text-sm font-semibold text-white">
                            {showLiveTotals
                              ? `KES ${activeMaterialsTotal.toLocaleString()}`
                              : 'Pending dimensions'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-slate-400">Labour Subtotal</span>
                          <span className="font-mono tabular-nums text-sm font-semibold text-white">
                            {showLiveTotals
                              ? `KES ${activeLabourTotal.toLocaleString()}`
                              : 'Pending dimensions'}
                          </span>
                        </div>
                      </div>
                      <div className="sm:text-right">
                        <span className="block text-xs text-slate-400">
                          {showLiveTotals
                            ? 'Estimated Materials + Labour Total'
                            : 'Complete form on left for total'}
                        </span>
                        <span
                          style={{ color: palette.accentLight }}
                          className="font-mono tabular-nums text-xl sm:text-2xl font-bold"
                        >
                          {showLiveTotals
                            ? `KES ${activeGrandTotal.toLocaleString()}`
                            : 'Pending Request'}
                        </span>
                      </div>
                    </div>

                    {/* Official KRA eTIMS Fiscal Verification Seal */}
                    {showLiveTotals && (
                      <div className="px-5 py-4 bg-slate-50 border-t border-slate-200">
                        <EtimsQrSeal
                          quoteNumber={activeQuoteNumber}
                          grandTotal={activeGrandTotal}
                          customerName={activeClientName}
                          createdAt={submittedQuote?.createdAt}
                        />
                      </div>
                    )}

                    {/* Order Finalization Callout + Milestone Escrow Access */}
                    <div className="p-5 bg-amber-50/70 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
                      <div className="flex items-start gap-3">
                        <ShieldCheck className="w-5 h-5 text-[#B8470F] shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {showLiveTotals
                              ? 'Branded Quote & Logo Ready'
                              : 'Enter Project Dimensions to Calculate Totals'}
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            {showLiveTotals
                              ? 'Download or print your PDF below, review JBC milestone escrow terms, or share on WhatsApp.'
                              : 'Fill in size, spec level, and county on the left—or click "Fill Sample 120m² Quote" above.'}
                          </p>
                        </div>
                      </div>
                      {showLiveTotals && (
                        <button
                          type="button"
                          onClick={() => setEscrowModalOpen(true)}
                          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0B192C] hover:bg-slate-800 text-xs font-semibold text-[#F3E5AB] border border-[#D4AF37]/50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Scale className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Escrow &amp; Retention Terms</span>
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  /* CANVAS PREVIEW VIEW */
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col items-center no-print">
                    <canvas
                      ref={canvasRef}
                      className="max-w-full h-auto rounded-lg shadow-lg border border-slate-700"
                    />
                    <p className="mt-3 text-xs text-slate-400 text-center">
                      {showLiveTotals
                        ? 'High-resolution branded quote & logo sheet ready for PNG download.'
                        : 'Auto-generated logo & letterhead preview — complete dimensions on left for full figures.'}
                    </p>
                  </div>
                )}

                {/* Primary Quote Action Buttons & Export Gate Directly Below Branded Quote Preview */}
                {isExportUnlocked ? (
                  <div className="space-y-3 no-print">
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                      <button
                        type="button"
                        onClick={handleDownloadBrandedPdf}
                        className="sm:col-span-5 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl transition-colors shadow-xs cursor-pointer"
                      >
                        <Download className="w-4 h-4 text-[#D4AF37]" />
                        <span>Download Branded PDF</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewTab('document');
                          window.setTimeout(() => window.print(), 100);
                        }}
                        className="sm:col-span-2 flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-xl transition-colors shadow-xs cursor-pointer"
                        title="Print quote sheet"
                      >
                        <Printer className="w-4 h-4 text-slate-700" />
                        <span>Print</span>
                      </button>
                      <a
                        href={shareQuoteWhatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sm:col-span-5 flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors shadow-xs"
                      >
                        <MessageSquare className="w-4 h-4" />
                        <span>Share Quote on WhatsApp</span>
                      </a>
                    </div>

                    {showLiveTotals && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleDownloadPng('letterhead')}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Quote + Logo PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPng('logo-only')}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Logo Mark PNG</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopyPitch}
                          className="flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-lg transition-colors"
                        >
                          {copiedPitch ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              <span className="text-emerald-700">Copied Pitch</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy WhatsApp Pitch</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-white/95 backdrop-blur-md border-2 border-[#D4AF37]/80 rounded-2xl p-5 sm:p-6 space-y-5 shadow-xl no-print">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                          <Lock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="text-sm sm:text-base font-bold text-slate-900">
                            Unlock Branded PDF, Print &amp; Logo PNG Exports
                          </p>
                          <p className="text-xs text-slate-600 mt-0.5">
                            Live preview is free. Complete M-Pesa / Paystack confirmation &amp; Owner Dispatch Desk release to download clean unwatermarked files.
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-800 whitespace-nowrap shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Exports Locked</span>
                      </span>
                    </div>

                    {/* Locked Export Indicators */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        'Download Branded PDF',
                        'Print Official Sheet',
                        'Quote + Logo PNG',
                        'Logo Mark PNG',
                      ].map((label) => (
                        <div
                          key={label}
                          aria-disabled="true"
                          className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-400 cursor-not-allowed select-none"
                        >
                          <Lock className="w-3 h-3 shrink-0" />
                          <span className="truncate">{label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Step 1: Pay via Paystack or M-Pesa for Selected Package */}
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#B8470F]" />
                          <span>
                            Step 1 — Pay for {submittedQuote?.packageLabel || activeTier.label} (KSh{' '}
                            {effectiveCheckoutPriceKsh.toLocaleString()})
                          </span>
                        </p>
                        <span className="text-[11px] font-mono font-semibold text-slate-600">
                          Ref: {activeQuoteNumber}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-3">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900">
                            Selected Package: {submittedQuote?.packageLabel || activeTier.label} —{' '}
                            <span className="font-mono text-[#B8470F] tabular-nums">
                              KSh {effectiveCheckoutPriceKsh.toLocaleString()}
                            </span>
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">
                            Instant <strong>Paystack M-Pesa STK Push</strong> or Card checkout.
                          </p>
                        </div>
                        <div className="flex flex-col gap-1.5 shrink-0">
                          <a
                            href={quoteTimer.isExpired ? '#refresh-quote' : effectivePaystackHref}
                            target={quoteTimer.isExpired ? undefined : '_blank'}
                            rel={quoteTimer.isExpired ? undefined : 'noopener noreferrer'}
                            onClick={handleStartPaystackCheckout}
                            aria-disabled={quoteTimer.isExpired}
                            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                              quoteTimer.isExpired
                                ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                                : 'text-white bg-[#B8470F] hover:bg-[#9C3B0B]'
                            }`}
                          >
                            <span>
                              {quoteTimer.isExpired
                                ? 'Expired — Refresh Quote'
                                : `Pay KSh ${effectiveCheckoutPriceKsh.toLocaleString()} on Paystack →`}
                            </span>
                          </a>
                          <a
                            href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                              `Hello BuildSmart Kenya, I want to order via WhatsApp for Quote ${activeQuoteNumber} (KSh ${effectiveCheckoutPriceKsh.toLocaleString()}).`
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-4 py-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>Order on WhatsApp</span>
                          </a>
                        </div>
                      </div>

                      <div className="flex flex-col gap-3 pt-3 border-t border-slate-200">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-slate-900">
                              Step 2 — Verify Paystack Reference or Tick Payment Received
                            </p>
                            <p className="text-[11px] text-slate-600 mt-0.5">
                              {isExportUnlocked
                                ? 'Payment confirmed ✓ — Clean PDF, Print, and Logo PNG exports are unlocked below.'
                                : awaitingPaystack && autoVerifyAvailable
                                ? 'Checking Paystack automatically — returns auto-ticked as soon as M-Pesa / Card confirms.'
                                : autoVerifyAvailable
                                ? 'Paystack auto-ticks once payment confirms, or paste your reference / use manual tick below:'
                                : 'No need to send WhatsApp confirmation. Click below once payment is sent:'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={handleTogglePaymentReceived}
                            className={`inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap shadow-xs cursor-pointer shrink-0 ${
                              isExportUnlocked
                                ? 'bg-emerald-700 hover:bg-emerald-800 text-white ring-2 ring-emerald-500/30'
                                : 'bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                            <span>
                              {isExportUnlocked
                                ? 'Payment Received ✓'
                                : autoCheckingPaystack
                                ? 'Checking Paystack...'
                                : 'Tick Payment Received'}
                            </span>
                          </button>
                        </div>

                        {submittedQuote && !isExportUnlocked && (
                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={paystackRefInput}
                              onChange={(e) => setPaystackRefInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  void handleVerifyPaystackRef();
                                }
                              }}
                              placeholder="Optional: Paste Paystack Reference to auto-verify..."
                              className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-900 focus:outline-none focus:border-[#0B192C]"
                            />
                            <button
                              type="button"
                              disabled={verifyingPaystack || !paystackRefInput.trim()}
                              onClick={handleVerifyPaystackRef}
                              className="px-3.5 h-9 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 disabled:opacity-50 rounded-lg whitespace-nowrap cursor-pointer"
                            >
                              {verifyingPaystack ? 'Checking...' : 'Verify Paystack'}
                            </button>
                          </div>
                        )}
                        {paystackVerifyMsg && (
                          <p
                            className={`text-[11px] font-medium rounded-lg px-2.5 py-1.5 border ${
                              isExportUnlocked
                                ? 'text-emerald-900 bg-emerald-50 border-emerald-200'
                                : 'text-amber-800 bg-amber-50 border-amber-200'
                            }`}
                          >
                            {paystackVerifyMsg}
                          </p>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed">
                      Once you submit payment via M-Pesa or Paystack, Paystack auto-verifies or click <strong>Tick Payment Received</strong> to instantly unlock your clean unwatermarked Branded PDF, Print sheet, and Logo PNGs.
                    </p>
                  </div>
                )}
          </div>
        </div>
      </div>

      {/* Material Spec Level Guide Modal */}
      {showSpecGuideModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="spec-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setShowSpecGuideModal(false)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#0B192C] text-white flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 id="spec-modal-title" className="text-sm font-bold text-slate-900">
                    Material Spec Level: Standard vs. Premium
                  </h3>
                  <p className="text-xs text-slate-500">
                    Trade: {trade.name} ({trade.shortName})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSpecGuideModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 text-slate-700">
              <div className="bg-blue-50/70 border border-blue-200/60 rounded-xl p-3.5 text-xs text-blue-900 leading-relaxed">
                <strong className="font-semibold">Why Material Spec Level matters:</strong> In Kenyan construction, material grade directly dictates the lifespan, structural integrity, and hardware purchase budget. Standard provides reliable, code-compliant materials for everyday builds, while Premium specifies thicker gauges, higher cement ratios, and weather-proof treatments.
              </div>

              {/* Comparison Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Standard Card */}
                <div
                  className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                    finishTier === 'standard'
                      ? 'border-blue-500 bg-blue-50/30 ring-2 ring-blue-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-100 text-blue-800">
                        Standard Spec
                      </span>
                      {finishTier === 'standard' && (
                        <span className="text-[11px] font-semibold text-blue-700 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Selected
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {tradeTierDetail.standard.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">
                      {tradeTierDetail.standard.tagline}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {tradeTierDetail.standard.description}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                        Key Materials & Standards:
                      </p>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {tradeTierDetail.standard.materials.map((mat, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-blue-600 font-bold shrink-0">•</span>
                            <span>{mat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="text-[11px] text-slate-500 mb-2">
                      <strong>Cost Impact:</strong> {tradeTierDetail.standard.costImpact}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedQuote(null);
                        setFinishTier('standard');
                        setShowSpecGuideModal(false);
                      }}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                        finishTier === 'standard'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {finishTier === 'standard' ? 'Active Selection ✓' : 'Select Standard Spec'}
                    </button>
                  </div>
                </div>

                {/* Premium Card */}
                <div
                  className={`rounded-xl border p-4 flex flex-col justify-between transition-all ${
                    finishTier === 'premium'
                      ? 'border-amber-500 bg-amber-50/30 ring-2 ring-amber-500/20'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-amber-600" /> Premium Spec
                      </span>
                      {finishTier === 'premium' && (
                        <span className="text-[11px] font-semibold text-amber-700 flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" /> Selected
                        </span>
                      )}
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      {tradeTierDetail.premium.title}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5 font-medium">
                      {tradeTierDetail.premium.tagline}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {tradeTierDetail.premium.description}
                    </p>

                    <div className="mt-3 pt-3 border-t border-slate-100">
                      <p className="text-[11px] font-bold text-slate-700 mb-1.5 uppercase tracking-wide">
                        Key Materials & Standards:
                      </p>
                      <ul className="space-y-1 text-xs text-slate-600">
                        {tradeTierDetail.premium.materials.map((mat, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <span className="text-amber-600 font-bold shrink-0">•</span>
                            <span>{mat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <div className="text-[11px] text-slate-500 mb-2">
                      <strong>Cost Impact:</strong> {tradeTierDetail.premium.costImpact}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmittedQuote(null);
                        setFinishTier('premium');
                        setShowSpecGuideModal(false);
                      }}
                      className={`w-full py-2 px-3 rounded-lg text-xs font-semibold transition-colors ${
                        finishTier === 'premium'
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                      }`}
                    >
                      {finishTier === 'premium' ? 'Active Selection ★' : 'Select Premium Spec'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500">
              <span>
                Tip: You can customize individual material rates in the drawer below.
              </span>
              <button
                type="button"
                onClick={() => setShowSpecGuideModal(false)}
                className="px-3.5 py-1.5 rounded-lg bg-white border border-slate-300 font-medium text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contractor Milestone Escrow & 5% Retention Modal */}
      <ContractorEscrowModal
        open={escrowModalOpen}
        onClose={() => setEscrowModalOpen(false)}
        quote={
          submittedQuote ?? {
            id: 'preview-quote',
            quoteNumber: activeQuoteNumber,
            createdAt: Date.now(),
            releaseAt: Date.now(),
            dispatchedAt: null,
            status: 'held',
            manualHold: true,
            customerName: activeClientName,
            customerEmail: customerEmail.trim(),
            customerPhone: customerPhone.trim(),
            tradeId: trade.id,
            tradeName: trade.name,
            measurement: safeMeasurement,
            unitLabel: trade.unitLabel,
            finishTier: finishTier || 'standard',
            regionName: region?.name || 'Nairobi Metro',
            siteLocation: siteLocation.trim() || region?.name || 'Nairobi',
            projectNotes: projectNotes.trim(),
            brandName: activeBrandName,
            tagline: activeTagline,
            contact: activeContact,
            emblemStyle,
            paletteId,
            items: activeItems,
            materialsTotal: activeMaterialsTotal,
            labourTotal: activeLabourTotal,
            grandTotal: activeGrandTotal,
            packageId: activeTier.id,
            packageLabel: activeTier.label,
            packagePriceKsh: effectiveCheckoutPriceKsh,
          }
        }
      />
    </section>
  );
};
