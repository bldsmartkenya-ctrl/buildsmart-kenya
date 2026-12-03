import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Download,
  FileText,
  Landmark,
  Lock,
  MessageSquare,
  Printer,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  KENYA_REGIONS,
  PAYSTACK_URLS,
  QuoteLineItem,
  TRADES,
  WHATSAPP_BASE_URL,
  buildPaystackUrl,
} from '../data/trades';
import type { StoredQuote } from '../types/quote';
import { DualBrandingFields } from './DualBrandingFields';
import { BrandPalette, EmblemStyle } from './LogoEmblem';
import { downloadBrandedQuotePdf, downloadExecutiveSummaryPdf, PdfFinancingSummary } from '../lib/brandedPdf';
import { saveStoredQuote, updateStoredQuote } from '../lib/quoteStorage';
import { saveQuoteToFirestore, updateQuoteInFirestoreByAdmin } from '../lib/firebase';
import {
  initializePaystackTransaction,
  postAppsScriptLead,
  verifyPaystackTransaction,
} from '../lib/paystackClient';
import { useAuth } from '../context/AuthContext';
import { getLiveRate, useLiveCalcRates } from '../lib/liveRates';
import { useQuoteValidityTimer } from '../lib/useQuoteValidityTimer';
import { QuoteValidityBanner } from './QuoteValidityBanner';
import { sanitizeNotes, sanitizeRefOrUrl, sanitizeText } from '../lib/sanitize';

export interface FullHouseLivePreviewState {
  regionName: string;
  measurement: number;
  finishTierLabel: string;
  brandLabel: string;
  items: QuoteLineItem[];
  materialsTotal: number;
  labourTotal: number;
  utilitiesFeesTotal: number;
  grandTotal: number;
  summaryPills: string[];
  whiteLabel: boolean;
  studioName: string;
  studioPhone: string;
}

interface FullHouseWizardProps {
  partnerName?: string;
  shopPreset: { name: string; tagline: string; contact: string } | null;
  emblemStyle: EmblemStyle;
  palette: BrandPalette;
  paletteId: string;
  submittedQuote: StoredQuote | null;
  onSubmittedQuoteChange: (q: StoredQuote | null) => void;
  onQuoteSubmitted: () => void;
  onNavigateShops?: () => void;
  onLivePreviewUpdate: (state: FullHouseLivePreviewState) => void;
}

const BEDROOM_OPTIONS = [
  { id: '1br', label: '1 BR', defaultArea: 65 },
  { id: '2br', label: '2 BR', defaultArea: 100 },
  { id: '3br', label: '3 BR', defaultArea: 145 },
  { id: '4br', label: '4 BR', defaultArea: 195 },
  { id: '5br', label: '5+ BR', defaultArea: 260 },
] as const;

const FINISH_OPTIONS = [
  {
    id: 'economy',
    label: 'Economy',
    subtitle: 'Practical cement screed/ceramic & clean finishes',
    rateSqm: 38000,
    finishTier: 'standard' as const,
  },
  {
    id: 'standard',
    label: 'Standard',
    subtitle: 'Modern residential ceramic, MDF & stone walling',
    rateSqm: 48000,
    finishTier: 'standard' as const,
  },
  {
    id: 'executive',
    label: 'Executive',
    subtitle: 'Porcelain, granite counters, gypsum ceilings & luxury MEP',
    rateSqm: 62000,
    finishTier: 'premium' as const,
  },
] as const;

const ROOF_OPTIONS = [
  { id: 'box-mabati', label: 'Box-Profile Mabati 28G/30G', deltaPct: 0 },
  { id: 'versatile-mabati', label: 'Versatile / Roman Tile Mabati', deltaPct: 0.02 },
  { id: 'stone-decra', label: 'Stone-Coated Decra Tiles', deltaPct: 0.045 },
  { id: 'flat-concrete', label: 'Flat Reinforced Concrete Slab', deltaPct: 0.08 },
] as const;

const WALLING_OPTIONS = [
  { id: 'machine-stone', label: 'Machine-Cut Quarry Stone', deltaPct: 0 },
  { id: 'ndarugo-stone', label: 'Hand-Dressed Natural Stone', deltaPct: -0.02 },
  { id: 'hollow-block', label: 'Hollow Concrete Blocks', deltaPct: -0.03 },
  { id: 'hydraform', label: 'Hydraform Interlocking Blocks', deltaPct: -0.04 },
] as const;

const SOIL_OPTIONS = [
  { id: 'red', label: 'Normal Red Soil — Standard', cost: 0 },
  { id: 'black-cotton', label: 'Black Cotton / Deep Strip or Raft (+KSh 220,000)', cost: 220000 },
  { id: 'rocky', label: 'Rocky Ground (+KSh 150,000)', cost: 150000 },
] as const;

const WATER_TABLE_OPTIONS = [
  { id: 'standard', label: 'Standard', cost: 0 },
  { id: 'high', label: 'High Water Table / Dewatering (+KSh 95,000)', cost: 95000 },
] as const;

const SLOPE_OPTIONS = [
  { id: 'flat', label: 'Flat / Level Plot', cost: 0 },
  { id: 'sloped', label: 'Gentle / Moderate Slope — Stepped Footing (+KSh 110,000)', cost: 110000 },
] as const;

const WASTE_OPTIONS = [
  { id: 'none', label: 'Not included', cost: 0 },
  { id: 'septic', label: 'Septic Tank & Soak Pit — KSh 160,000', cost: 160000 },
  { id: 'biodigester', label: 'Biodigester System — KSh 210,000', cost: 210000 },
] as const;

const WATER_SOL_OPTIONS = [
  { id: 'none', label: 'Not included', cost: 0 },
  { id: 'tank', label: 'Piped + 5,000L Tank & Rainwater Gutters — KSh 150,000', cost: 150000 },
  { id: 'borehole', label: 'Full Borehole Setup — KSh 480,000', cost: 480000 },
] as const;

const POWER_OPTIONS = [
  { id: 'none', label: 'Not included', cost: 0 },
  { id: 'kplc', label: 'KPLC Meter & Connection — KSh 75,000', cost: 75000 },
  { id: 'solar-hybrid', label: 'Solar Hybrid + KPLC — KSh 320,000', cost: 320000 },
] as const;

const PERIMETER_OPTIONS = [
  { id: 'none', label: 'Not included', cost: 0 },
  { id: '50x100', label: '50×100ft Plot (~90m Masonry Wall + Sliding Gate) — KSh 680,000', cost: 680000 },
  { id: '100x100', label: '100×100ft Plot (~120m Masonry Wall + Sliding Gate) — KSh 920,000', cost: 920000 },
] as const;

function formatKsh(val: number): string {
  return `KSh ${Math.round(val).toLocaleString()}`;
}

export const FullHouseWizard: React.FC<FullHouseWizardProps> = ({
  partnerName,
  shopPreset,
  emblemStyle,
  palette,
  paletteId,
  submittedQuote,
  onSubmittedQuoteChange,
  onQuoteSubmitted,
  onNavigateShops,
  onLivePreviewUpdate,
}) => {
  const { user, profile, privateContact } = useAuth();
  const { liveRates, isRatesSynced } = useLiveCalcRates();

  // Wizard Navigation
  const [step, setStep] = useState<number>(1);

  // Step 1
  const [regionId, setRegionId] = useState<string>('kiambu');
  const [bedroomsId, setBedroomsId] = useState<string>('3br');
  const [floorArea, setFloorArea] = useState<number>(145);
  const [houseType, setHouseType] = useState<'Bungalow' | 'Maisonette' | 'Flat-Roof'>('Bungalow');

  // Step 2
  const [finishId, setFinishId] = useState<string>('standard');
  const [wallingId, setWallingId] = useState<string>('machine-stone');
  const [roofId, setRoofId] = useState<string>('box-mabati');
  const [interiorFitoutMode, setInteriorFitoutMode] = useState<'shell' | 'turnkey'>('shell');

  // Step 3
  const [soilId, setSoilId] = useState<string>('red');
  const [waterTableId, setWaterTableId] = useState<string>('standard');
  const [slopeId, setSlopeId] = useState<string>('flat');

  // Step 4 (Default Not included)
  const [includeSurvey, setIncludeSurvey] = useState<boolean>(false);
  const [includeApprovals, setIncludeApprovals] = useState<boolean>(false);
  const [includeNca, setIncludeNca] = useState<boolean>(false);
  const [includeConsultancy, setIncludeConsultancy] = useState<boolean>(false);

  // Step 5 (Default Not included)
  const [wasteId, setWasteId] = useState<string>('none');
  const [waterSolId, setWaterSolId] = useState<string>('none');
  const [powerId, setPowerId] = useState<string>('none');
  const [perimeterId, setPerimeterId] = useState<string>('none');

  // Step 6 Financing Planner (Collapsed by default)
  const [financingOpen, setFinancingOpen] = useState<boolean>(false);
  const [financingTab, setFinancingTab] = useState<'sacco' | 'chama'>('sacco');
  const [depositPct, setDepositPct] = useState<number>(20);
  const [loanMonths, setLoanMonths] = useState<number>(48);
  const [annualRatePct, setAnnualRatePct] = useState<number>(13);
  const [chamaMembers, setChamaMembers] = useState<number>(10);
  const [chamaMonths, setChamaMonths] = useState<number>(12);

  // Step 6 Lead Capture & Branding
  const [leadName, setLeadName] = useState<string>('');
  const [leadWhatsapp, setLeadWhatsapp] = useState<string>('');
  const [leadEmail, setLeadEmail] = useState<string>('');
  const [brandInput, setBrandInput] = useState<string>('');
  const [selectedYardId, setSelectedYardId] = useState<string>('benchmark');
  const [whiteLabel, setWhiteLabel] = useState<boolean>(false);
  const [studioName, setStudioName] = useState<string>('');
  const [studioPhone, setStudioPhone] = useState<string>('');
  const [floorPlanRef, setFloorPlanRef] = useState<string>('');

  const [leadError, setLeadError] = useState<string>('');
  const [freeReportBanner, setFreeReportBanner] = useState<string | null>(null);
  const [submittingLead, setSubmittingLead] = useState<boolean>(false);
  const [paystackInitUrl, setPaystackInitUrl] = useState<string>('');
  const [activePaystackRef, setActivePaystackRef] = useState<string>('');
  const [awaitingPaystack, setAwaitingPaystack] = useState<boolean>(false);
  const [autoCheckingPaystack, setAutoCheckingPaystack] = useState<boolean>(false);
  const [paystackRefInput, setPaystackRefInput] = useState<string>('');
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);
  const [verifyingPay, setVerifyingPay] = useState<boolean>(false);

  const isPaidUnlocked = Boolean(submittedQuote && submittedQuote.status === 'dispatched');
  const quoteTimer = useQuoteValidityTimer(isPaidUnlocked);

  const handleRefreshFullHouseQuote = async () => {
    setLeadError('');
    setVerifyMsg(null);
    await quoteTimer.refreshQuote();
  };

  useEffect(() => {
    if (profile) {
      setLeadName((prev) => prev || profile.displayName || '');
      if (profile.businessName && !brandInput) {
        setBrandInput(profile.businessName);
      }
      if (profile.county) {
        const matched = KENYA_REGIONS.find(
          (r) => r.name.toLowerCase() === profile.county.toLowerCase()
        );
        if (matched) setRegionId(matched.id);
      }
    }
    if (privateContact?.email || user?.email) {
      setLeadEmail((prev) => prev || privateContact?.email || user?.email || '');
    }
    if (privateContact?.whatsappPhone) {
      setLeadWhatsapp((prev) => prev || privateContact.whatsappPhone);
    }
  }, [profile, privateContact, user]);

  const region = useMemo(
    () => KENYA_REGIONS.find((r) => r.id === regionId) ?? KENYA_REGIONS[29],
    [regionId]
  );

  const dynamicFinishOptions = useMemo(
    () =>
      FINISH_OPTIONS.map((opt) => ({
        ...opt,
        rateSqm: getLiveRate(
          liveRates,
          ['full_house', 'house'],
          [`r_${opt.id}`, `${opt.id}Rate`],
          opt.rateSqm
        ),
      })),
    [liveRates]
  );

  const dynamicSoilOptions = useMemo(
    () =>
      SOIL_OPTIONS.map((opt) => {
        if (opt.id === 'black-cotton') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_soil_black', 'blackCottonCost'], opt.cost);
          return { ...opt, cost, label: `Black Cotton / Deep Trench (+${formatKsh(cost)})` };
        }
        if (opt.id === 'rocky') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_soil_rocky', 'rockySoilCost'], opt.cost);
          return { ...opt, cost, label: `Rocky Ground (+${formatKsh(cost)})` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicWaterTableOptions = useMemo(
    () =>
      WATER_TABLE_OPTIONS.map((opt) => {
        if (opt.id === 'high') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_water_high', 'highWaterTableCost'], opt.cost);
          return { ...opt, cost, label: `High Water Table / Dewatering (+${formatKsh(cost)})` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicWasteOptions = useMemo(
    () =>
      WASTE_OPTIONS.map((opt) => {
        if (opt.id === 'septic') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_waste_septic', 'septicAllowance'], opt.cost);
          return { ...opt, cost, label: `Septic Tank & Soak Pit — ${formatKsh(cost)}` };
        }
        if (opt.id === 'biodigester') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_waste_biodigester', 'biodigesterAllowance'], opt.cost);
          return { ...opt, cost, label: `Biodigester System — ${formatKsh(cost)}` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicSlopeOptions = useMemo(
    () =>
      SLOPE_OPTIONS.map((opt) => {
        if (opt.id === 'sloped') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_slope', 'slopedPlotCost'], opt.cost);
          return { ...opt, cost, label: `Gentle / Moderate Slope — Stepped Footing (+${formatKsh(cost)})` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicWaterSolOptions = useMemo(
    () =>
      WATER_SOL_OPTIONS.map((opt) => {
        if (opt.id === 'tank') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_water_tank', 'waterTankAllowance'], opt.cost);
          return { ...opt, cost, label: `Piped + 5,000L Tank & Gutters — ${formatKsh(cost)}` };
        }
        if (opt.id === 'borehole') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_water_borehole', 'boreholeAllowance'], opt.cost);
          return { ...opt, cost, label: `Full Borehole Setup — ${formatKsh(cost)}` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicPowerOptions = useMemo(
    () =>
      POWER_OPTIONS.map((opt) => {
        if (opt.id === 'kplc') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_power_kplc', 'kplcAllowance'], opt.cost);
          return { ...opt, cost, label: `KPLC Meter & Connection — ${formatKsh(cost)}` };
        }
        if (opt.id === 'solar-hybrid') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_power_solar', 'solarAllowance'], opt.cost);
          return { ...opt, cost, label: `Solar Hybrid + KPLC — ${formatKsh(cost)}` };
        }
        return opt;
      }),
    [liveRates]
  );

  const dynamicPerimeterOptions = useMemo(
    () =>
      PERIMETER_OPTIONS.map((opt) => {
        if (opt.id === '50x100') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_wall_50x100', 'perimeter50x100Cost'], opt.cost);
          return { ...opt, cost, label: `50×100ft Plot (~90m Masonry Wall + Sliding Gate) — ${formatKsh(cost)}` };
        }
        if (opt.id === '100x100') {
          const cost = getLiveRate(liveRates, ['full_house', 'house'], ['r_wall_100x100', 'perimeter100x100Cost'], opt.cost);
          return { ...opt, cost, label: `100×100ft Plot (~120m Masonry Wall + Sliding Gate) — ${formatKsh(cost)}` };
        }
        return opt;
      }),
    [liveRates]
  );

  const surveyCost = useMemo(
    () => getLiveRate(liveRates, ['full_house', 'house'], ['r_survey', 'surveyCost'], 45000),
    [liveRates]
  );
  const approvalsCost = useMemo(
    () => getLiveRate(liveRates, ['full_house', 'house'], ['r_approvals', 'approvalsCost'], 120000),
    [liveRates]
  );
  const ncaCost = useMemo(
    () => getLiveRate(liveRates, ['full_house', 'house'], ['r_nca', 'ncaCost'], 35000),
    [liveRates]
  );
  const consultancyCost = useMemo(
    () => getLiveRate(liveRates, ['full_house', 'house'], ['r_consultancy', 'consultancyCost'], 165000),
    [liveRates]
  );

  const finishOpt = useMemo(
    () => dynamicFinishOptions.find((f) => f.id === finishId) ?? dynamicFinishOptions[1],
    [dynamicFinishOptions, finishId]
  );
  const wallingOpt = useMemo(
    () => WALLING_OPTIONS.find((w) => w.id === wallingId) ?? WALLING_OPTIONS[0],
    [wallingId]
  );
  const roofOpt = useMemo(
    () => ROOF_OPTIONS.find((r) => r.id === roofId) ?? ROOF_OPTIONS[0],
    [roofId]
  );
  const soilOpt = useMemo(
    () => dynamicSoilOptions.find((s) => s.id === soilId) ?? dynamicSoilOptions[0],
    [dynamicSoilOptions, soilId]
  );
  const waterTableOpt = useMemo(
    () => dynamicWaterTableOptions.find((w) => w.id === waterTableId) ?? dynamicWaterTableOptions[0],
    [dynamicWaterTableOptions, waterTableId]
  );
  const slopeOpt = useMemo(
    () => dynamicSlopeOptions.find((s) => s.id === slopeId) ?? dynamicSlopeOptions[0],
    [dynamicSlopeOptions, slopeId]
  );
  const wasteOpt = useMemo(
    () => dynamicWasteOptions.find((w) => w.id === wasteId) ?? dynamicWasteOptions[0],
    [dynamicWasteOptions, wasteId]
  );
  const waterSolOpt = useMemo(
    () => dynamicWaterSolOptions.find((w) => w.id === waterSolId) ?? dynamicWaterSolOptions[0],
    [dynamicWaterSolOptions, waterSolId]
  );
  const powerOpt = useMemo(
    () => dynamicPowerOptions.find((p) => p.id === powerId) ?? dynamicPowerOptions[0],
    [dynamicPowerOptions, powerId]
  );
  const perimeterOpt = useMemo(
    () => dynamicPerimeterOptions.find((p) => p.id === perimeterId) ?? dynamicPerimeterOptions[0],
    [dynamicPerimeterOptions, perimeterId]
  );

  const safeArea = Math.max(30, Math.min(3000, Number(floorArea) || 145));

  const turnkeyRateSqm = useMemo(() => {
    const baseTurnkey = getLiveRate(liveRates, ['full_house', 'house'], ['r_turnkey_interior', 'turnkeyInteriorRate'], 12500);
    if (finishId === 'economy') return Math.round(baseTurnkey * 0.76);
    if (finishId === 'executive') return Math.round(baseTurnkey * 1.32);
    return baseTurnkey;
  }, [liveRates, finishId]);

  const turnkeyInteriorCost = useMemo(
    () => (interiorFitoutMode === 'turnkey' ? Math.round((safeArea * turnkeyRateSqm) / 500) * 500 : 0),
    [interiorFitoutMode, safeArea, turnkeyRateSqm]
  );

  // Core calculation
  const calc = useMemo(() => {
    const houseFactor = houseType === 'Flat-Roof' ? 1.12 : houseType === 'Maisonette' ? 1.07 : 1.0;
    const baseRate =
      finishOpt.rateSqm * region.factor * houseFactor * (1 + roofOpt.deltaPct) * (1 + wallingOpt.deltaPct);
    const coreBuild = Math.round((safeArea * baseRate) / 1000) * 1000;

    // 62% Physical Materials, 38% Fundi & Skilled Labour
    const materialsTotal = Math.round((coreBuild * 0.62) / 500) * 500;
    const labourTotal = Math.round((coreBuild * 0.38) / 500) * 500;

    const sitePrepCost = soilOpt.cost + waterTableOpt.cost + slopeOpt.cost;
    const statutoryCost =
      (includeSurvey ? surveyCost : 0) +
      (includeApprovals ? approvalsCost : 0) +
      (includeNca ? ncaCost : 0) +
      (includeConsultancy ? consultancyCost : 0);
    const utilitiesCost = wasteOpt.cost + waterSolOpt.cost + powerOpt.cost + perimeterOpt.cost;
    const utilitiesFeesTotal = sitePrepCost + statutoryCost + utilitiesCost + turnkeyInteriorCost;

    const grandMid = materialsTotal + labourTotal + utilitiesFeesTotal;
    const lowBudget = Math.round((grandMid * 0.92) / 10000) * 10000;
    const highBudget = Math.round((grandMid * 1.08) / 10000) * 10000;

    const lowSqm = Math.round(lowBudget / safeArea);
    const highSqm = Math.round(highBudget / safeArea);

    const phases = [
      {
        name: 'Phase 1: Foundation & Ground Slab',
        pctNum: 22,
        pct: '22%',
        amount: Math.round(grandMid * 0.22),
      },
      {
        name: 'Phase 2: Walling & Concrete Frame',
        pctNum: 24,
        pct: '24%',
        amount: Math.round(grandMid * 0.24),
      },
      {
        name: 'Phase 3: Roofing, Windows & Security Doors',
        pctNum: 24,
        pct: '24%',
        amount: Math.round(grandMid * 0.24),
      },
      {
        name: 'Phase 4: Plaster, Tiles, Interior Fit-Out & Site Utilities',
        pctNum: 30,
        pct: '30%',
        amount: grandMid - Math.round(grandMid * 0.22) - Math.round(grandMid * 0.24) - Math.round(grandMid * 0.24),
      },
    ];

    const items: QuoteLineItem[] = [
      {
        description: `Phase 1: Foundation & Ground Slab (${houseType}, ${soilOpt.label.split(' — ')[0]})`,
        quantity: `${safeArea}`,
        unit: 'm²',
        estimatedKsh: Math.round(coreBuild * 0.22),
        category: 'materials',
      },
      {
        description: `Phase 2: Structural Frame & ${wallingOpt.label} Walling`,
        quantity: `${safeArea}`,
        unit: 'm²',
        estimatedKsh: Math.round(coreBuild * 0.24),
        category: 'materials',
      },
      {
        description: `Phase 3: Roofing (${roofOpt.label}), Windows & Security Doors`,
        quantity: `${safeArea}`,
        unit: 'm²',
        estimatedKsh: Math.round(coreBuild * 0.24),
        category: 'materials',
      },
      {
        description: `Phase 4: Plaster, Tiling, Paint & Finishes (${finishOpt.label})`,
        quantity: `${safeArea}`,
        unit: 'm²',
        estimatedKsh: Math.round(coreBuild * 0.3),
        category: 'labour',
      },
    ];

    if (turnkeyInteriorCost > 0) {
      items.push({
        description: 'Turnkey Interior Fit-Out Package (Gypsum + LED, Porcelain, Kitchen, Wardrobes & TV Wall)',
        quantity: `${safeArea}`,
        unit: 'm²',
        estimatedKsh: turnkeyInteriorCost,
        category: 'materials',
      });
    }
    if (sitePrepCost > 0) {
      items.push({
        description: `Site & Soil Prep (${soilOpt.label.split(' (')[0]}${waterTableOpt.cost > 0 ? ' + Dewatering' : ''}${slopeOpt.cost > 0 ? ' + Stepped Footing' : ''})`,
        quantity: '1',
        unit: 'lot',
        estimatedKsh: sitePrepCost,
        category: 'labour',
      });
    }
    if (statutoryCost > 0) {
      const parts = [
        includeSurvey ? 'Survey' : '',
        includeApprovals ? 'County Approvals' : '',
        includeNca ? 'NCA' : '',
        includeConsultancy ? 'Architect/QS/NEMA' : '',
      ].filter(Boolean);
      items.push({
        description: `Statutory Approvals & Professional Fees (${parts.join(' + ')})`,
        quantity: '1',
        unit: 'lot',
        estimatedKsh: statutoryCost,
        category: 'labour',
      });
    }
    if (utilitiesCost > 0) {
      const uParts = [
        wasteOpt.cost > 0 ? wasteOpt.label.split(' — ')[0] : '',
        waterSolOpt.cost > 0 ? waterSolOpt.label.split(' — ')[0] : '',
        powerOpt.cost > 0 ? powerOpt.label.split(' — ')[0] : '',
        perimeterOpt.cost > 0 ? perimeterOpt.label.split(' — ')[0] : '',
      ].filter(Boolean);
      items.push({
        description: `External Works & Utilities (${uParts.join(' · ')})`,
        quantity: '1',
        unit: 'lot',
        estimatedKsh: utilitiesCost,
        category: 'materials',
      });
    }

    const totalSafe = Math.max(1, grandMid);
    const matPct = Math.round((materialsTotal / totalSafe) * 100);
    const labPct = Math.round((labourTotal / totalSafe) * 100);
    const utilPct = Math.max(0, 100 - matPct - labPct);

    return {
      materialsTotal,
      labourTotal,
      utilitiesFeesTotal,
      grandMid,
      lowBudget,
      highBudget,
      lowSqm,
      highSqm,
      phases,
      items,
      matPct,
      labPct,
      utilPct,
    };
  }, [
    region.factor,
    houseType,
    finishOpt,
    wallingOpt,
    roofOpt,
    turnkeyInteriorCost,
    soilOpt,
    waterTableOpt,
    slopeOpt,
    includeSurvey,
    includeApprovals,
    includeNca,
    includeConsultancy,
    surveyCost,
    approvalsCost,
    ncaCost,
    consultancyCost,
    wasteOpt,
    waterSolOpt,
    powerOpt,
    perimeterOpt,
    safeArea,
  ]);

  // Financing calculations
  const financingCalc = useMemo(() => {
    const mid = calc.grandMid;
    const depositAmount = Math.round(mid * (depositPct / 100));
    const principal = Math.max(0, mid - depositAmount);
    const r = Math.max(0, annualRatePct) / 100 / 12;
    const n = Math.max(1, loanMonths);
    const monthlyPayment =
      r === 0
        ? Math.round(principal / n)
        : Math.round((principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1));

    const members = Math.max(2, Math.min(50, chamaMembers));
    const cMonths = Math.max(1, chamaMonths);
    const perMemberTotal = Math.round(mid / members);
    const perMemberMonthly = Math.round(perMemberTotal / cMonths);

    return {
      depositAmount,
      principal,
      monthlyPayment,
      perMemberTotal,
      perMemberMonthly,
      members,
      cMonths,
    };
  }, [calc.grandMid, depositPct, annualRatePct, loanMonths, chamaMembers, chamaMonths]);

  const activeFinancingSummary: PdfFinancingSummary | undefined = useMemo(() => {
    if (!financingOpen) return undefined;
    if (financingTab === 'sacco') {
      return {
        title: `SACCO / Bank Loan Estimate (${depositPct}% Deposit · ${loanMonths} Months @ ${annualRatePct}% p.a.)`,
        rows: [
          { label: `Required Deposit (${depositPct}%)`, value: formatKsh(financingCalc.depositAmount) },
          { label: 'SACCO / Bank Loan Principal', value: formatKsh(financingCalc.principal) },
          { label: `Estimated Monthly Repayment (${loanMonths} mos)`, value: `${formatKsh(financingCalc.monthlyPayment)} / mo` },
        ],
        note: `Indicative repayment at ${annualRatePct}% p.a. reducing balance. Unlock the KSh 1,000 Verified Schedule for formal SACCO loan vetting.`,
      };
    }
    return {
      title: `Investment Chama Split (${financingCalc.members} Members · ${financingCalc.cMonths}-Month Build)`,
      rows: [
        { label: `Total Budget Per Member (${financingCalc.members} members)`, value: formatKsh(financingCalc.perMemberTotal) },
        { label: `Monthly Contribution Per Member (${financingCalc.cMonths} mos)`, value: `${formatKsh(financingCalc.perMemberMonthly)} / mo` },
        ...calc.phases.map((p) => ({
          label: `${p.name} (${p.pct}) per member`,
          value: formatKsh(Math.round(p.amount / financingCalc.members)),
        })),
      ],
      note: 'Calculated on project midpoint across equal member contributions.',
    };
  }, [financingOpen, financingTab, depositPct, loanMonths, annualRatePct, financingCalc, calc.phases]);

  const financingShortString = useMemo(() => {
    if (!financingOpen) return '';
    if (financingTab === 'sacco') {
      return `SACCO Loan (${depositPct}% deposit, ${loanMonths} mos @ ${annualRatePct}%): ${formatKsh(financingCalc.monthlyPayment)}/mo`;
    }
    return `Chama Split (${financingCalc.members} members, ${financingCalc.cMonths} mos): ${formatKsh(financingCalc.perMemberMonthly)}/mo/member`;
  }, [financingOpen, financingTab, depositPct, loanMonths, annualRatePct, financingCalc]);

  const effectiveBrandLabel = useMemo(() => {
    if (whiteLabel && studioName.trim()) return studioName.trim();
    if (brandInput.trim()) return brandInput.trim();
    if (shopPreset?.name) return shopPreset.name;
    if (partnerName) return `${partnerName} × BuildSmart Kenya`;
    return 'BuildSmart Kenya · Full House Construction';
  }, [whiteLabel, studioName, brandInput, shopPreset, partnerName]);

  const summaryPills = useMemo(() => {
    const brLabel = BEDROOM_OPTIONS.find((b) => b.id === bedroomsId)?.label ?? '3 BR';
    return [
      region.name,
      `${brLabel} ${houseType} (${safeArea} m²)`,
      `${finishOpt.label} · ${wallingOpt.label} · ${roofOpt.label}`,
      interiorFitoutMode === 'turnkey' ? 'Turnkey Interior Fit-Out' : 'Builder Shell Finishes',
      soilOpt.id === 'red' ? 'Normal Red Soil' : soilOpt.label.split(' (')[0],
      includeSurvey || includeApprovals || includeNca || includeConsultancy
        ? 'Approvals / Fees Included'
        : 'No Approvals Selected',
      wasteOpt.cost + waterSolOpt.cost + powerOpt.cost + perimeterOpt.cost > 0
        ? 'Utilities / Perimeter Included'
        : 'No Utilities Selected',
    ];
  }, [
    region.name,
    bedroomsId,
    houseType,
    safeArea,
    finishOpt.label,
    wallingOpt.label,
    roofOpt.label,
    interiorFitoutMode,
    soilOpt.id,
    soilOpt.label,
    includeSurvey,
    includeApprovals,
    includeNca,
    includeConsultancy,
    wasteOpt.cost,
    waterSolOpt.cost,
    powerOpt.cost,
    perimeterOpt.cost,
  ]);

  // Sync live updates up to QuoteLogoStudio's Dark Branded Quote Preview
  useEffect(() => {
    onLivePreviewUpdate({
      regionName: region.name,
      measurement: safeArea,
      finishTierLabel: finishOpt.label,
      brandLabel: effectiveBrandLabel,
      items: calc.items,
      materialsTotal: calc.materialsTotal,
      labourTotal: calc.labourTotal,
      utilitiesFeesTotal: calc.utilitiesFeesTotal,
      grandTotal: calc.grandMid,
      summaryPills,
      whiteLabel,
      studioName,
      studioPhone,
    });
  }, [
    region.name,
    safeArea,
    finishOpt.label,
    effectiveBrandLabel,
    calc,
    summaryPills,
    whiteLabel,
    studioName,
    studioPhone,
    onLivePreviewUpdate,
  ]);

  const buildAndPersistLead = async (): Promise<StoredQuote | null> => {
    setLeadError('');
    if (!leadName.trim() || !leadWhatsapp.trim() || !leadEmail.trim()) {
      setLeadError('Please enter your Full Name, WhatsApp Number, and Email Address to continue.');
      return null;
    }
    if (whiteLabel && (!studioName.trim() || !studioPhone.trim())) {
      setLeadError('White-Label Mode requires your Studio / Practice Name and Studio Phone Number.');
      return null;
    }

    const houseTrade = TRADES.find((t) => t.id === 'house')!;
    const quoteNumber = `BSK-07${String(safeArea).padStart(3, '0')}-${Date.now().toString().slice(-3)}`;
    const nowTs = Date.now();

    const sanitizedLeadName = sanitizeText(leadName, 120);
    const sanitizedLeadEmail = sanitizeText(leadEmail, 120);
    const sanitizedLeadWhatsapp = sanitizeText(leadWhatsapp, 40);
    const sanitizedStudioName = studioName ? sanitizeText(studioName, 120) : '';
    const sanitizedStudioPhone = studioPhone ? sanitizeText(studioPhone, 40) : '';
    const sanitizedBrandInput = brandInput ? sanitizeText(brandInput, 120) : '';
    const sanitizedFloorPlanRef = floorPlanRef ? sanitizeRefOrUrl(floorPlanRef, 300) : '';

    const rawBrand = whiteLabel
      ? sanitizedStudioName
      : sanitizedBrandInput || partnerName || shopPreset?.name || `BuildSmart Kenya · ${sanitizedLeadName}`;
    const resolvedBrand = sanitizeText(rawBrand, 120);

    const rawNotes = `${summaryPills.join(' · ')}${financingShortString ? ` | ${financingShortString}` : ''}`;
    const sanitizedProjectNotes = sanitizeNotes(rawNotes, 1500);

    const newQuote: StoredQuote = {
      id: `q_${nowTs}`,
      ownerUid: user?.uid,
      quoteNumber,
      createdAt: nowTs,
      releaseAt: nowTs,
      dispatchedAt: null,
      status: 'held',
      manualHold: true,
      customerName: sanitizedLeadName,
      customerEmail: sanitizedLeadEmail,
      customerPhone: sanitizedLeadWhatsapp,
      tradeId: houseTrade.id,
      tradeName: `${houseTrade.name} (${BEDROOM_OPTIONS.find((b) => b.id === bedroomsId)?.label ?? ''} ${houseType})`,
      measurement: safeArea,
      unitLabel: 'm²',
      finishTier: finishOpt.finishTier,
      regionName: region.name,
      siteLocation: `${region.name} (${houseType})`,
      projectNotes: sanitizedProjectNotes,
      brandName: resolvedBrand,
      tagline: whiteLabel ? 'ARCHITECTURAL CONSTRUCTION BUDGET' : 'FULL BUILD · MATERIALS & LABOUR SCHEDULE',
      contact: whiteLabel
        ? `TEL: ${sanitizedStudioPhone}`
        : `${region.name.toUpperCase()} · OFFICIAL BUDGET`,
      emblemStyle,
      paletteId,
      items: calc.items,
      materialsTotal: calc.materialsTotal,
      labourTotal: calc.labourTotal + calc.utilitiesFeesTotal,
      grandTotal: calc.grandMid,
      packageId: 'fullhouse',
      packageLabel: 'Full House Budget (Start to Finish)',
      packagePriceKsh: 1000,
      partner: partnerName || undefined,
      whiteLabel,
      studioName: whiteLabel && sanitizedStudioName ? sanitizedStudioName : undefined,
      floorPlanRef: sanitizedFloorPlanRef || undefined,
      financingMode: financingOpen ? financingTab : undefined,
      financingSummary: financingShortString || undefined,
    };

    saveStoredQuote(newQuote);
    if (user?.uid) {
      try {
        await saveQuoteToFirestore(newQuote, user.uid);
      } catch {
        // Offline / local fallback already saved
      }
    }
    onSubmittedQuoteChange(newQuote);
    onQuoteSubmitted();

    // Post to Google Apps Script /exec
    await postAppsScriptLead({
      quoteNumber,
      name: newQuote.customerName,
      nameBusiness: newQuote.customerName,
      businessName: sanitizedBrandInput || sanitizedStudioName || '',
      email: newQuote.customerEmail,
      whatsapp: newQuote.customerPhone,
      county: newQuote.regionName,
      trade: newQuote.tradeName,
      dimensions: `${safeArea} m² (${finishOpt.label} · ${houseType})`,
      total: `KES ${calc.lowBudget.toLocaleString()} - KES ${calc.highBudget.toLocaleString()}`,
      packageTier: 'Full House Wizard (KSh 1,000 Schedule Option)',
      brandName: resolvedBrand,
      partner: partnerName || '',
      whiteLabel,
      studioName: sanitizedStudioName,
      floorPlanRef: sanitizedFloorPlanRef,
      financingMode: financingOpen ? financingTab : 'none',
      financingSummary: financingShortString,
    });

    return newQuote;
  };

  const handleFreeSummaryAction = async () => {
    if (quoteTimer.isExpired) {
      setLeadError(
        'This quote price and logo offer has expired. Please click Refresh Quote below to lock the latest yard rates.'
      );
      return;
    }
    setSubmittingLead(true);
    setFreeReportBanner(null);
    try {
      const saved = await buildAndPersistLead();
      if (!saved) return;

      downloadExecutiveSummaryPdf({
        brandName: saved.brandName,
        contact: saved.contact,
        clientName: saved.customerName,
        customerEmail: saved.customerEmail,
        customerPhone: saved.customerPhone,
        quoteNumber: saved.quoteNumber,
        county: region.name,
        houseSummary: `${BEDROOM_OPTIONS.find((b) => b.id === bedroomsId)?.label ?? ''} ${houseType} (${safeArea} m², ${finishOpt.label})`,
        budgetRangeText: `${formatKsh(calc.lowBudget)} – ${formatKsh(calc.highBudget)}`,
        costPerSqmRangeText: `${formatKsh(calc.lowSqm)} – ${formatKsh(calc.highSqm)} / m²`,
        costSplit: [
          { label: '1. Physical Building Materials', amountText: formatKsh(calc.materialsTotal) },
          { label: '2. Fundi & Skilled Labour', amountText: formatKsh(calc.labourTotal) },
          {
            label: '3. Site Prep, Approvals, Perimeter & Turnkey Interior',
            amountText: calc.utilitiesFeesTotal > 0 ? formatKsh(calc.utilitiesFeesTotal) : 'KSh 0 — Not selected',
          },
        ],
        milestones: calc.phases.map((p) => ({
          phase: p.name,
          pct: p.pct,
          amountText: formatKsh(p.amount),
        })),
        emblemStyle,
        palette,
        partnerName,
        whiteLabel,
        studioName: studioName.trim() || undefined,
        studioPhone: studioPhone.trim() || undefined,
        grandTotal: calc.grandMid,
        financingSummary: activeFinancingSummary,
      });

      setFreeReportBanner(
        `Summary report logged & downloaded for ${saved.customerName} (${saved.quoteNumber}). Check your browser downloads or print anytime.`
      );
    } finally {
      setSubmittingLead(false);
    }
  };

  const unlockFullHouseFromPaystack = async (
    quoteId: string,
    verifiedRef: string
  ) => {
    const updatedList = updateStoredQuote(quoteId, {
      status: 'dispatched',
      dispatchedAt: Date.now(),
      manualHold: false,
      paymentRef: verifiedRef,
    });
    const updated = updatedList.find((q) => q.id === quoteId);
    if (updated) onSubmittedQuoteChange(updated);
    setAwaitingPaystack(false);
    setAutoCheckingPaystack(false);
    if (user?.uid) {
      try {
        await updateQuoteInFirestoreByAdmin(quoteId, {
          status: 'dispatched',
          dispatchedAt: 'server',
          manualHold: false,
          paymentRef: verifiedRef,
        });
      } catch {
        // ignored
      }
    }
    onQuoteSubmitted();
    setVerifyMsg(
      `Confirmed by Paystack (${verifiedRef}). Auto-Ticked Payment Received ✓ — Official Shopping List PDF Unlocked!`
    );
  };

  useEffect(() => {
    if (
      !submittedQuote ||
      submittedQuote.status === 'dispatched' ||
      !awaitingPaystack ||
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
        await unlockFullHouseFromPaystack(
          submittedQuote.id,
          res.reference || activePaystackRef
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
  }, [submittedQuote, awaitingPaystack, activePaystackRef]);

  const handlePay1000Click = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (quoteTimer.isExpired) {
      e.preventDefault();
      setLeadError(
        'This quote price and logo offer has expired. Please click Refresh Quote below to lock the latest yard rates before paying.'
      );
      return;
    }
    const email = leadEmail.trim();
    if (!leadName.trim() || !leadWhatsapp.trim() || !email) {
      e.preventDefault();
      setLeadError('Please enter your Full Name, WhatsApp Number, and Email Address above before paying.');
      return;
    }

    let targetQuote = submittedQuote;
    if (!targetQuote) {
      targetQuote = await buildAndPersistLead();
    }

    setAwaitingPaystack(true);

    if (paystackInitUrl && activePaystackRef) {
      return;
    }

    const ref =
      activePaystackRef ||
      `${targetQuote?.quoteNumber || 'BSK-FULL'}-${Date.now().toString().slice(-4)}`;
    setActivePaystackRef(ref);

    const init = await initializePaystackTransaction({
      email,
      amountKsh: 1000,
      reference: ref,
      quoteId: targetQuote?.id,
      label: 'Full House Shopping List & Labour Schedule',
      fallbackPayUrl: PAYSTACK_URLS.tier1000,
    });
    if (!init.fallbackShop && init.authorizationUrl) {
      setPaystackInitUrl(init.authorizationUrl);
      if (init.reference) setActivePaystackRef(init.reference);
    }
  };

  const handleVerifyPaystackRef = async () => {
    if (!paystackRefInput.trim()) {
      setVerifyMsg('Enter your Paystack or M-Pesa confirmation reference above.');
      return;
    }
    setVerifyingPay(true);
    setVerifyMsg(null);
    try {
      const res = await verifyPaystackTransaction(paystackRefInput.trim(), submittedQuote?.id);
      if (res.verified) {
        if (submittedQuote) {
          await unlockFullHouseFromPaystack(
            submittedQuote.id,
            res.reference || paystackRefInput.trim()
          );
        } else {
          setVerifyMsg(
            `Confirmed by Paystack (${res.reference || paystackRefInput.trim()}). Payment Received ✓`
          );
        }
      } else {
        setVerifyMsg(
          res.message ||
            res.error ||
            'Not verified automatically yet. Finish M-Pesa PIN prompt or use Tick Payment Received if already paid.'
        );
      }
    } finally {
      setVerifyingPay(false);
    }
  };

  const handleTickPaymentReceived = async () => {
    let target = submittedQuote;
    if (!target) {
      target = await buildAndPersistLead();
      if (!target) return;
    }
    const nextStatus = target.status === 'dispatched' ? 'held' : 'dispatched';
    const updatedList = updateStoredQuote(target.id, {
      status: nextStatus,
      dispatchedAt: nextStatus === 'dispatched' ? Date.now() : null,
      manualHold: nextStatus === 'held',
      paymentRef: nextStatus === 'dispatched' ? target.paymentRef || 'Payment Confirmed Received' : '',
    });
    const updated = updatedList.find((q) => q.id === target!.id);
    if (updated) onSubmittedQuoteChange(updated);
    try {
      await updateQuoteInFirestoreByAdmin(target.id, {
        status: nextStatus,
        dispatchedAt: nextStatus === 'dispatched' ? 'server' : null,
        manualHold: nextStatus === 'held',
      });
    } catch {
      // handled locally
    }
    onQuoteSubmitted();
  };

  const isUnlocked = Boolean(submittedQuote && submittedQuote.status === 'dispatched');
  const pay1000Href = paystackInitUrl || buildPaystackUrl(PAYSTACK_URLS.tier1000, leadEmail);
  const whatsappFullHouseHref = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
    `Hello BuildSmart Kenya, I want the Full House Budget & Shopping List (KSh 1,000) for my ${
      BEDROOM_OPTIONS.find((b) => b.id === bedroomsId)?.label ?? '3 BR'
    } ${houseType} (${safeArea} m²) in ${region.name}. Estimated range: ${formatKsh(
      calc.lowBudget
    )} - ${formatKsh(calc.highBudget)}.`
  )}`;

  const stepTitles = [
    'County & Home Size',
    'Finish Standard & Roof',
    'Plot & Soil Conditions',
    'Approvals & Survey',
    'Off-Grid & Utilities',
    'Your Report & Deliverables',
  ];

  return (
    <div className="bg-white/95 backdrop-blur-md border border-white/25 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5 no-print">
      {/* Progress Header */}
      <div className="space-y-3 border-b border-slate-200 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#B8470F]">
              Step {step} of 6 · Full House Wizard
            </span>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              {stepTitles[step - 1]}
            </h3>
          </div>
          <span className="text-xs font-mono tabular-nums font-bold px-2.5 py-1 rounded-lg bg-[#0B192C] text-[#F3E5AB]">
            Midpoint: {formatKsh(calc.grandMid)}
          </span>
        </div>

        {/* 6 Step Bar */}
        <div className="grid grid-cols-6 gap-1.5">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setStep(idx)}
              className={`h-2 rounded-full transition-colors cursor-pointer ${
                idx === step
                  ? 'bg-[#B8470F]'
                  : idx < step
                  ? 'bg-[#D4AF37]'
                  : 'bg-slate-200 hover:bg-slate-300'
              }`}
              aria-label={`Jump to step ${idx}`}
            />
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5">
          {isRatesSynced ? (
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>✓ Synced with 2026 Kiambu &amp; Nairobi Yard Rates</span>
            </span>
          ) : (
            <span className="font-medium text-slate-600">
              Kenya-Wide Benchmark Rates · 47 Counties
            </span>
          )}
        </div>
      </div>

      {/* STEP 1 */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label htmlFor="fh-county" className="block text-xs font-semibold text-slate-700 mb-1.5">
              County / Build Location (All 47 Counties)
            </label>
            <select
              id="fh-county"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
            >
              {KENYA_REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Bedrooms</span>
            <div className="grid grid-cols-5 gap-1.5">
              {BEDROOM_OPTIONS.map((b) => {
                const active = bedroomsId === b.id;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setBedroomsId(b.id);
                      setFloorArea(b.defaultArea);
                    }}
                    className={`py-2.5 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B192C] border-[#D4AF37] text-[#F3E5AB]'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {b.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="fh-area" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Total Floor Area (m²)
              </label>
              <input
                id="fh-area"
                type="number"
                min={30}
                max={3000}
                value={floorArea}
                onChange={(e) => setFloorArea(Number(e.target.value))}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">House Typology</span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg h-11">
                {(['Bungalow', 'Maisonette', 'Flat-Roof'] as const).map((ht) => (
                  <button
                    key={ht}
                    type="button"
                    onClick={() => setHouseType(ht)}
                    className={`text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      houseType === ht
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {ht}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">
              Finish Standard
            </span>
            <div className="grid grid-cols-1 gap-2.5">
              {dynamicFinishOptions.map((opt) => {
                const active = finishId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFinishId(opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#0B192C] border-[#D4AF37] text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold">{opt.label}</span>
                      <span
                        className={`font-mono text-xs font-semibold ${
                          active ? 'text-[#F3E5AB]' : 'text-[#B8470F]'
                        }`}
                      >
                        ~{formatKsh(opt.rateSqm)}/m²
                      </span>
                    </div>
                    <p className={`text-xs mt-1 ${active ? 'text-slate-300' : 'text-slate-600'}`}>
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Walling Masonry Type</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {WALLING_OPTIONS.map((w) => {
                const active = wallingId === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWallingId(w.id)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B192C] border-[#D4AF37] text-[#F3E5AB]'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Roof System</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {ROOF_OPTIONS.map((r) => {
                const active = roofId === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoofId(r.id)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B8470F] border-[#B8470F] text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <span className="block text-xs font-bold text-slate-900">
              Interior Fit-Out Scope
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setInteriorFitoutMode('shell')}
                className={`px-3 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                  interiorFitoutMode === 'shell'
                    ? 'bg-[#0B192C] border-[#0B192C] text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                Builder Standard Finishes (Baseline)
              </button>
              <button
                type="button"
                onClick={() => setInteriorFitoutMode('turnkey')}
                className={`px-3 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                  interiorFitoutMode === 'turnkey'
                    ? 'bg-[#B8470F] border-[#B8470F] text-white'
                    : 'bg-white border-slate-300 text-slate-700'
                }`}
              >
                + Full Turnkey Interior Fit-Out (+{formatKsh(safeArea * turnkeyRateSqm)})
              </button>
            </div>
            <p className="text-[11px] text-slate-500">
              Turnkey option upgrades to full gypsum + LED cove ceilings, porcelain tiling, modular kitchen, built-in wardrobes &amp; TV feature wall (~{formatKsh(turnkeyRateSqm)}/m²).
            </p>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {step === 3 && (
        <div className="space-y-4">
          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Soil Type</span>
            <div className="grid grid-cols-1 gap-2">
              {dynamicSoilOptions.map((s) => {
                const active = soilId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSoilId(s.id)}
                    className={`px-4 py-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                      active
                        ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <span>{s.label}</span>
                    {active && <Check className="w-4 h-4 text-[#D4AF37]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Water Table</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dynamicWaterTableOptions.map((w) => {
                const active = waterTableId === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWaterTableId(w.id)}
                    className={`px-3.5 py-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#B8470F] border-[#B8470F] text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {w.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-1.5">Plot Topography / Slope</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {dynamicSlopeOptions.map((s) => {
                const active = slopeId === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSlopeId(s.id)}
                    className={`px-3.5 py-3 rounded-xl border text-left text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                        : 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {step === 4 && (
        <div className="space-y-3">
          <p className="text-xs text-slate-600">
            Select any statutory approvals or professional fees you want budgeted. By default all are set
            to <strong>Not included</strong> so your budget reflects core construction costs first.
          </p>

          {[
            {
              label: 'Boundary Survey & Beacon Re-Establishment',
              checked: includeSurvey,
              toggle: setIncludeSurvey,
              yesLabel: `Include survey cost — ${formatKsh(surveyCost)}`,
            },
            {
              label: 'County Government Architectural & Structural Approvals',
              checked: includeApprovals,
              toggle: setIncludeApprovals,
              yesLabel: `Include county approval fees — ${formatKsh(approvalsCost)}`,
            },
            {
              label: 'NCA Project Registration & Compliance',
              checked: includeNca,
              toggle: setIncludeNca,
              yesLabel: `Include NCA compliance — ${formatKsh(ncaCost)}`,
            },
            {
              label: 'Architect, Structural Engineer, QS & NEMA Consultancy',
              checked: includeConsultancy,
              toggle: setIncludeConsultancy,
              yesLabel: `Include consultancy & NEMA — ${formatKsh(consultancyCost)}`,
            },
          ].map((item) => (
            <div key={item.label} className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
              <span className="block text-xs font-bold text-slate-900">{item.label}</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => item.toggle(false)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    !item.checked
                      ? 'bg-[#0B192C] border-[#0B192C] text-white'
                      : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  Not included
                </button>
                <button
                  type="button"
                  onClick={() => item.toggle(true)}
                  className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    item.checked
                      ? 'bg-[#B8470F] border-[#B8470F] text-white'
                      : 'bg-white border-slate-300 text-slate-700'
                  }`}
                >
                  {item.yesLabel}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* STEP 5 */}
      {step === 5 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Optional site utilities, off-grid provisions &amp; perimeter fencing (all default to <strong>Not included</strong>):
          </p>

          <div>
            <span className="block text-xs font-bold text-slate-800 mb-1.5">Waste Management</span>
            <div className="grid grid-cols-1 gap-2">
              {dynamicWasteOptions.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setWasteId(o.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    wasteId === o.id
                      ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-800 mb-1.5">Water Solution</span>
            <div className="grid grid-cols-1 gap-2">
              {dynamicWaterSolOptions.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setWaterSolId(o.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    waterSolId === o.id
                      ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-800 mb-1.5">Power Supply</span>
            <div className="grid grid-cols-1 gap-2">
              {dynamicPowerOptions.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPowerId(o.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    powerId === o.id
                      ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-xs font-bold text-slate-800 mb-1.5">Perimeter Stone Wall &amp; Steel Gate</span>
            <div className="grid grid-cols-1 gap-2">
              {dynamicPerimeterOptions.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => setPerimeterId(o.id)}
                  className={`px-3.5 py-2.5 rounded-lg border text-xs font-semibold text-left cursor-pointer ${
                    perimeterId === o.id
                      ? 'bg-[#0B192C] border-[#D4AF37] text-white'
                      : 'bg-white border-slate-300 text-slate-800'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 6: YOUR REPORT & DELIVERABLES */}
      {step === 6 && (
        <div className="space-y-5">
          {/* Executive Budget Header Card */}
          <div className="bg-[#0B192C] text-white rounded-xl p-4 sm:p-5 border-b-4 border-[#D4AF37] space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3E5AB]">
                  TOTAL ESTIMATED PROJECT BUDGET
                </p>
                <p className="text-xl sm:text-2xl font-mono tabular-nums font-bold text-white mt-0.5">
                  {formatKsh(calc.lowBudget)} – {formatKsh(calc.highBudget)}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[11px] text-slate-300 uppercase font-semibold">Cost per m²</p>
                <p className="text-xs sm:text-sm font-mono tabular-nums font-bold text-[#F3E5AB]">
                  {formatKsh(calc.lowSqm)} – {formatKsh(calc.highSqm)}/m²
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {summaryPills.map((pill) => (
                <span
                  key={pill}
                  className="px-2 py-0.5 rounded bg-white/10 text-[11px] text-slate-200 font-medium"
                >
                  {pill}
                </span>
              ))}
            </div>
          </div>

          {/* 3-Part Cost Split */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              3-Part Cost Split
            </p>
            <div className="w-full h-3 rounded-full overflow-hidden flex bg-slate-200">
              <div style={{ width: `${calc.matPct}%` }} className="bg-[#0B192C]" title="Materials" />
              <div style={{ width: `${calc.labPct}%` }} className="bg-[#B8470F]" title="Labour" />
              {calc.utilPct > 0 && (
                <div style={{ width: `${calc.utilPct}%` }} className="bg-[#D4AF37]" title="Site/Utilities" />
              )}
            </div>
            <div className="space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#0B192C]" />
                  <span>1. Physical Building Materials</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatKsh(calc.materialsTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#B8470F]" />
                  <span>2. Fundi &amp; Skilled Labour</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatKsh(calc.labourTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-2.5 h-2.5 rounded-xs bg-[#D4AF37]" />
                  <span>3. Site Prep, Approvals, Perimeter &amp; Turnkey Interior</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {calc.utilitiesFeesTotal > 0 ? formatKsh(calc.utilitiesFeesTotal) : 'KSh 0 — Not selected'}
                </span>
              </div>
            </div>
          </div>

          {/* 4-Phase Build & M-Pesa Milestone Schedule */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-900">
              4-Phase Build &amp; M-Pesa Milestone Schedule
            </p>
            <div className="divide-y divide-slate-100">
              {calc.phases.map((phase) => (
                <div key={phase.name} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800 block">{phase.name}</span>
                    <span className="text-[11px] text-slate-500">{phase.pct} of project budget</span>
                  </div>
                  <span className="font-mono tabular-nums font-bold text-[#0B192C] shrink-0">
                    {formatKsh(phase.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Collapsible SACCO Loan & Investment Chama Financing Planner */}
          <div className="border border-slate-300 rounded-xl overflow-hidden bg-slate-50">
            <button
              type="button"
              onClick={() => setFinancingOpen((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left text-xs font-bold text-[#0B192C] bg-amber-50 hover:bg-amber-100/70 transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Landmark className="w-4 h-4 text-[#B8470F] shrink-0" />
                <span>Planning via a SACCO Loan or Investment Chama? View Monthly &amp; Per-Member Breakdown</span>
              </span>
              {financingOpen ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>

            {financingOpen && (
              <div className="p-4 space-y-4 bg-white border-t border-slate-200">
                <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setFinancingTab('sacco')}
                    className={`py-2 text-xs font-bold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      financingTab === 'sacco'
                        ? 'bg-[#0B192C] text-white'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Landmark className="w-3.5 h-3.5" />
                    <span>SACCO / Bank Loan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinancingTab('chama')}
                    className={`py-2 text-xs font-bold rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      financingTab === 'chama'
                        ? 'bg-[#0B192C] text-white'
                        : 'text-slate-700 hover:text-slate-900'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Investment Chama Split</span>
                  </button>
                </div>

                {financingTab === 'sacco' ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Deposit (%)
                        </span>
                        <div className="grid grid-cols-3 gap-1">
                          {[10, 20, 30].map((pct) => (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setDepositPct(pct)}
                              className={`py-1.5 text-xs font-bold rounded border cursor-pointer ${
                                depositPct === pct
                                  ? 'bg-[#B8470F] border-[#B8470F] text-white'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              {pct}%
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Repayment (Mos)
                        </span>
                        <div className="grid grid-cols-4 gap-1">
                          {[24, 36, 48, 60].map((mos) => (
                            <button
                              key={mos}
                              type="button"
                              onClick={() => setLoanMonths(mos)}
                              className={`py-1.5 text-xs font-bold rounded border cursor-pointer ${
                                loanMonths === mos
                                  ? 'bg-[#B8470F] border-[#B8470F] text-white'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              {mos}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <label
                          htmlFor="sacco-rate"
                          className="block text-[11px] font-semibold text-slate-600 mb-1"
                        >
                          Annual Rate (%)
                        </label>
                        <input
                          id="sacco-rate"
                          type="number"
                          step="0.5"
                          min={0}
                          max={40}
                          value={annualRatePct}
                          onChange={(e) => setAnnualRatePct(Number(e.target.value))}
                          className="w-full h-8 px-2.5 rounded border border-slate-300 font-mono text-xs text-slate-900"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-500">Deposit</span>
                        <span className="font-mono font-bold text-slate-900">
                          {formatKsh(financingCalc.depositAmount)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Loan Amount</span>
                        <span className="font-mono font-bold text-slate-900">
                          {formatKsh(financingCalc.principal)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Monthly Payment</span>
                        <span className="font-mono font-bold text-[#B8470F]">
                          {formatKsh(financingCalc.monthlyPayment)}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-snug">
                      Indicative repayment at {annualRatePct}% p.a. reducing balance. Unlock the KSh 1,000 Verified Schedule for formal SACCO loan vetting.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="chama-members"
                          className="block text-[11px] font-semibold text-slate-600 mb-1"
                        >
                          Chama Members (2–50)
                        </label>
                        <input
                          id="chama-members"
                          type="number"
                          min={2}
                          max={50}
                          value={chamaMembers}
                          onChange={(e) => setChamaMembers(Number(e.target.value))}
                          className="w-full h-9 px-3 rounded border border-slate-300 font-mono text-xs text-slate-900"
                        />
                      </div>
                      <div>
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Build Duration (Months)
                        </span>
                        <div className="grid grid-cols-4 gap-1">
                          {[6, 12, 18, 24].map((m) => (
                            <button
                              key={m}
                              type="button"
                              onClick={() => setChamaMonths(m)}
                              className={`py-2 text-xs font-bold rounded border cursor-pointer ${
                                chamaMonths === m
                                  ? 'bg-[#B8470F] border-[#B8470F] text-white'
                                  : 'bg-white border-slate-300 text-slate-700'
                              }`}
                            >
                              {m}m
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-500">Total Budget Per Member</span>
                        <span className="font-mono font-bold text-slate-900">
                          {formatKsh(financingCalc.perMemberTotal)}
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500">Monthly Savings Per Member</span>
                        <span className="font-mono font-bold text-[#B8470F]">
                          {formatKsh(financingCalc.perMemberMonthly)}
                        </span>
                      </div>
                    </div>

                    <div className="divide-y divide-slate-100 text-[11px] bg-slate-50 border border-slate-200 rounded-lg px-3">
                      {calc.phases.map((p) => (
                        <div key={p.name} className="py-1.5 flex items-center justify-between gap-2">
                          <span className="text-slate-700">
                            {p.name} ({p.pct}) / member
                          </span>
                          <span className="font-mono font-bold text-slate-900">
                            {formatKsh(Math.round(p.amount / financingCalc.members))}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Lead Capture Bar */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <h4 className="text-sm font-bold text-slate-900">
              Where Should We Send Your Report?
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="fh-name" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  id="fh-name"
                  type="text"
                  required
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  placeholder="James Mwangi"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="fh-whatsapp" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  WhatsApp Number *
                </label>
                <input
                  id="fh-whatsapp"
                  type="tel"
                  required
                  value={leadWhatsapp}
                  onChange={(e) => setLeadWhatsapp(e.target.value)}
                  placeholder="0712 345 678"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                />
              </div>
              <div>
                <label htmlFor="fh-email" className="block text-[11px] font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  id="fh-email"
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900"
                />
              </div>
            </div>

            <DualBrandingFields
              brandInput={brandInput}
              onBrandInputChange={setBrandInput}
              selectedYardId={selectedYardId}
              onSelectYardId={setSelectedYardId}
              onNavigateShops={onNavigateShops}
              whiteLabel={whiteLabel}
              onWhiteLabelChange={setWhiteLabel}
              studioName={studioName}
              onStudioNameChange={setStudioName}
              studioPhone={studioPhone}
              onStudioPhoneChange={setStudioPhone}
              floorPlanRef={floorPlanRef}
              onFloorPlanRefChange={setFloorPlanRef}
              idPrefix="fh-brand"
            />

            {leadError && (
              <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                {leadError}
              </p>
            )}
            {freeReportBanner && (
              <div className="flex items-start gap-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{freeReportBanner}</span>
              </div>
            )}
          </div>

          {/* Offer & Quote Price Validity Countdown */}
          <QuoteValidityBanner
            formattedTime={quoteTimer.formattedTime}
            isExpired={quoteTimer.isExpired}
            isWarning={quoteTimer.isWarning}
            isRefreshing={quoteTimer.isRefreshing}
            isPaidUnlocked={isUnlocked}
            onRefresh={() => void handleRefreshFullHouseQuote()}
          />

          {/* Dual Deliverables Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Free Card */}
            <div className="bg-white border border-slate-300 rounded-xl p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-1.5">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Free — KSh 0
                </span>
                <h5 className="text-base font-bold text-slate-900">Free Executive Summary Report</h5>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Clean 1-page PDF budget range, 3-part cost split, 4-phase milestones
                  {financingOpen ? ' & financing planner summary' : ''}.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={submittingLead || quoteTimer.isExpired}
                  onClick={handleFreeSummaryAction}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileText className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>
                    {quoteTimer.isExpired
                      ? 'Expired — Refresh Quote'
                      : submittingLead
                      ? 'Generating...'
                      : 'Email & Print Free Summary Report'}
                  </span>
                </button>
              </div>
            </div>

            {/* Featured Gold Card — KSh 1,000 */}
            <div className="bg-amber-50/70 border-2 border-[#D4AF37] rounded-xl p-4 flex flex-col justify-between space-y-3 shadow-sm">
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#B8470F]">
                  Recommended · KSh 1,000
                </span>
                <h5 className="text-base font-bold text-slate-900">
                  Unlock Exact Hardware Shopping List &amp; Labour Schedule (KSh 1,000)
                </h5>
                <ul className="space-y-1 text-xs text-slate-700">
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>Exact bags of cement, steel rebar lengths, mabati sheets &amp; stone counts</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>Phase-by-phase hardware &amp; fundi labour schedule</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>Clean branded PDF &amp; logo pack ready for hardware comparison</span>
                  </li>
                  <li className="flex items-start gap-1.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                    <span>SACCO loan &amp; chama budget verification attachment</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <a
                  href={quoteTimer.isExpired ? '#refresh-quote' : pay1000Href}
                  target={quoteTimer.isExpired ? undefined : '_blank'}
                  rel={quoteTimer.isExpired ? undefined : 'noopener noreferrer'}
                  onClick={handlePay1000Click}
                  aria-disabled={quoteTimer.isExpired}
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-bold rounded-lg transition-colors ${
                    quoteTimer.isExpired
                      ? 'bg-slate-300 text-slate-600 cursor-not-allowed'
                      : 'text-white bg-[#B8470F] hover:bg-[#9C3B0B]'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>
                    {quoteTimer.isExpired
                      ? 'Quote Expired — Refresh Quote to Pay'
                      : 'Pay KSh 1,000 via M-Pesa / Card (Paystack)'}
                  </span>
                </a>
                <a
                  href={whatsappFullHouseHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] font-semibold text-emerald-800 bg-white border border-emerald-300 hover:bg-emerald-50 rounded-lg transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>

          {/* Paystack Auto-Verification & Payment Received Tick Bar */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs">
                <p className="font-bold text-slate-900">
                  {isUnlocked
                    ? 'Payment Received ✓ — Official Shopping List PDF Unlocked!'
                    : 'Paid via Paystack or M-Pesa? Auto-verify or confirm below:'}
                </p>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {isUnlocked
                    ? 'Payment confirmed — Official Shopping List PDF and itemized breakdown are unlocked.'
                    : awaitingPaystack && activePaystackRef
                    ? 'Checking Paystack automatically — auto-ticks Payment Received as soon as M-Pesa / Card confirms.'
                    : 'When Paystack verification completes, your quote ticks automatically and unlocks exports.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleTickPaymentReceived}
                className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                  isUnlocked
                    ? 'bg-emerald-700 text-white ring-2 ring-emerald-500/30'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                }`}
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>
                  {isUnlocked
                    ? 'Payment Received ✓'
                    : autoCheckingPaystack
                    ? 'Checking Paystack...'
                    : 'Tick Payment Received'}
                </span>
              </button>
            </div>

            {!isUnlocked && (
              <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-200">
                <input
                  type="text"
                  value={paystackRefInput}
                  onChange={(e) => setPaystackRefInput(e.target.value)}
                  placeholder="Optional: Paste Paystack Reference to auto-verify"
                  className="flex-1 h-9 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                />
                <button
                  type="button"
                  disabled={verifyingPay}
                  onClick={handleVerifyPaystackRef}
                  className="h-9 px-3.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {verifyingPay ? 'Verifying...' : 'Verify Paystack Payment'}
                </button>
              </div>
            )}

            {verifyMsg && (
              <p className="text-xs font-medium text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-2">
                {verifyMsg}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Back / Next Footer Controls */}
      <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-200">
        <button
          type="button"
          disabled={step === 1}
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
        </button>

        {step < 6 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.min(6, s + 1))}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors cursor-pointer"
          >
            <span>Next Step ({step + 1} of 6)</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" />
            <span>Step 6 of 6 Complete</span>
          </span>
        )}
      </div>
    </div>
  );
};
