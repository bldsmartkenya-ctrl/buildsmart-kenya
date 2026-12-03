import { getLiveRate, LiveRatesMap } from '../lib/liveRates';
import { BRAND_CONFIG } from '../config/brand';
import { KENYA_REGIONS } from './counties';

export { KENYA_REGIONS };

export type StructuralTradeId =
  | 'roof'
  | 'foundation'
  | 'cabro'
  | 'septic'
  | 'paint'
  | 'openings'
  | 'house';

export type InteriorTradeId =
  | 'gypsum_ceiling'
  | 'kitchen_cabinets'
  | 'bedroom_wardrobes'
  | 'tv_feature_wall'
  | 'full_interior';

export type TradeId = StructuralTradeId | InteriorTradeId;

export const APPS_SCRIPT_WEBHOOK_URL = BRAND_CONFIG.appsScriptWebhookUrl;

export const BUSINESS_EMAIL = BRAND_CONFIG.supportEmail;
export const WHATSAPP_BASE_URL = BRAND_CONFIG.whatsappBaseUrl;
export const SITE_BASE_URL = BRAND_CONFIG.siteUrl;

export const PAYSTACK_URLS = BRAND_CONFIG.paystackLinks;

export function buildPaystackUrl(baseUrl: string, email?: string): string {
  const cleanEmail = (email || '').trim();
  if (!cleanEmail) return baseUrl;
  const sep = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${sep}email=${encodeURIComponent(cleanEmail)}`;
}

export const PARTNER_YARD_OPTIONS = [
  {
    id: 'benchmark',
    label: 'Kiambu & Nairobi Benchmark Rates (Custom / Own Name)',
    fillName: '',
  },
  {
    id: 'maranatha',
    label: 'Maranatha Hardware — Kiambu / Gatundu',
    fillName: 'Maranatha Hardware — Kiambu / Gatundu',
  },
  {
    id: 'list-yard',
    label: 'List My Hardware Yard on BuildSmart →',
    fillName: '',
  },
] as const;

export interface DigitalToolkitProduct {
  id: string;
  title: string;
  bestFor: string;
  format: string;
  priceKsh: number;
  featured?: boolean;
  badge?: string;
  bullets: string[];
  buttonLabel: string;
  payUrl: string;
}

export const DIGITAL_TOOLKITS: DigitalToolkitProduct[] = [
  {
    id: 'budget-tracker-2026',
    title: '2026 Kenyan Home Builder Budget & M-Pesa Tracker',
    bestFor: 'Best for Homeowners & Diaspora Builders',
    format: 'Excel + Google Sheets',
    priceKsh: 1500,
    featured: true,
    badge: 'Best-Seller',
    bullets: [
      'Auto-calculates cement, Y10/Y12 steel, stones, sand & mabati for 2BR–4BR houses',
      'Built-in 4-Phase M-Pesa Milestone & Receipt Tracker (stops fundi overcharging)',
      'Instant download immediately after M-Pesa or Card payment',
    ],
    buttonLabel: 'Buy & Download Now — KSh 1,500',
    payUrl: PAYSTACK_URLS.tier1000,
  },
  {
    id: 'six-in-one-trades',
    title: '6-in-1 Trade Material Calculator Spreadsheet',
    bestFor: 'Best for Contractors, Foremen & Hardware Shops',
    format: 'Excel Workbook (6 Tabs)',
    priceKsh: 950,
    bullets: [
      'Dedicated tabs for Roofing, Foundation, Cabro, Septic Tank, Perimeter Wall & Painting',
      'Editable local hardware unit rates (Nairobi, Kiambu, Thika, Nakuru & 47 counties)',
      'Reuse offline on phone or laptop across unlimited client sites',
    ],
    buttonLabel: 'Buy & Download Now — KSh 950',
    payUrl: PAYSTACK_URLS.tier750,
  },
  {
    id: 'fundi-contract-pack',
    title: 'Kenyan Fundi Contract & Site Inspection Pack',
    bestFor: 'Best for Protecting Deposits & Checking Deliveries',
    format: 'PDF + Editable Word',
    priceKsh: 750,
    bullets: [
      'Milestone-based Fundi Labour Agreement template (protects your deposit)',
      'On-site Hardware Delivery Checklist (verify Gauge 30 mabati, D12 steel & cement)',
      'Step-by-step plot-to-move-in inspection checklist',
    ],
    buttonLabel: 'Buy & Download Now — KSh 750',
    payUrl: PAYSTACK_URLS.tier750,
  },
  {
    id: 'complete-master-bundle',
    title: 'Complete Kenyan Builder Master Bundle (All 3 Toolkits)',
    bestFor: 'Best Value · Full Build Control',
    format: 'Excel + Google Sheets + Word + PDF (ZIP)',
    priceKsh: 2500,
    badge: 'Save KSh 700',
    bullets: [
      'Includes the 2026 Home Builder Budget Tracker + 6-in-1 Trade Sheet + Fundi Contract Pack',
      'Lifetime access & 2026 Kenyan rate benchmarks',
      'Instant ZIP download via Paystack M-Pesa / Card',
    ],
    buttonLabel: 'Get Complete Bundle — KSh 2,500',
    payUrl: PAYSTACK_URLS.tier1000,
  },
];

export type FinishTier = 'standard' | 'premium';

export interface TradeTierOption {
  title: string;
  tagline: string;
  description: string;
  materials: string[];
  costImpact: string;
}

export interface TradeTierDetail {
  tradeId: TradeId;
  label: string;
  standard: TradeTierOption;
  premium: TradeTierOption;
}

export const TRADE_TIER_DETAILS: Record<TradeId, TradeTierDetail> = {
  roof: {
    tradeId: 'roof',
    label: 'Roofing Grade',
    standard: {
      title: 'Standard Residential (Gauge 30 / 28)',
      tagline: 'Cost-conscious residential roofing',
      description: 'Standard corrugated or ordinary profile mabati with standard sawn cypress truss timber.',
      materials: [
        'Gauge 30 / 28 corrugated or standard box profile mabati',
        'Standard sawn cypress truss & batten timber (4×2, 3×2)',
        'Standard galvanized roofing nails & standard ridging',
      ],
      costImpact: 'Baseline pricing (approx. KSh 635/m² sheet rate)',
    },
    premium: {
      title: 'Heavy-Duty & Architectural (Gauge 28 Box / Tile)',
      tagline: 'Maximum lifespan, storm resistance & curb appeal',
      description: 'Heavy-gauge box profile, matte tile, or stone-coated shingles with pressure-treated timber & rubber seal screws.',
      materials: [
        'Gauge 28 heavy-duty box profile, matte tile, or stone-coated metal shingles',
        'Pressure-treated termite-resistant timber framing',
        'Heavy self-tapping hex screws with EPDM rubber water seals',
        'Matching heavy ridge caps, valleys & leak-proof flashing',
      ],
      costImpact: '+22% material rate (approx. KSh 775/m² sheet rate)',
    },
  },
  foundation: {
    tradeId: 'foundation',
    label: 'Substructure & Concrete Grade',
    standard: {
      title: 'Standard Residential Footing (32.5N)',
      tagline: 'Complies with standard domestic structural codes',
      description: 'Standard 32.5N Portland cement with clean river sand, ballast, and standard rebar stirrups.',
      materials: [
        'Grade 32.5N Portland cement',
        'Standard clean river sand & ballast (1:2:4 mix)',
        'Standard rebar stirrups and D10/D8 links',
        '500-gauge Damp Proof Membrane (DPM)',
      ],
      costImpact: 'Baseline structural rate',
    },
    premium: {
      title: 'High-Tensile Structural Concrete (42.5N)',
      tagline: 'Higher load bearing, moisture resistance & multi-storey strength',
      description: '42.5N rapid-hardening cement with D12/D16 high-tensile rebar and waterproofing admixture.',
      materials: [
        'Grade 42.5N rapid-strength structural cement (+15% cement volume)',
        'D12 / D16 high-tensile structural rebar cage',
        'Integral waterproofing chemical additive in footing concrete',
        '1000-gauge heavy-duty puncture-resistant DPM',
      ],
      costImpact: '+15% reinforcement allowance and higher cement content',
    },
  },
  cabro: {
    tradeId: 'cabro',
    label: 'Paving Load Rating',
    standard: {
      title: '60mm Domestic Paving (Driveways & Walkways)',
      tagline: 'Residential driveways, saloon cars & SUVs',
      description: 'Medium-duty 60mm interlocking concrete pavers on a compacted 150mm quarry sub-base layer.',
      materials: [
        '60mm medium-duty interlocking cabro blocks (35 N/mm² strength)',
        '150mm compacted quarry murram / sub-base layer',
        '30mm bedding sand & joint dust',
      ],
      costImpact: 'Baseline: approx. KSh 950/m² paver rate',
    },
    premium: {
      title: '80mm Heavy-Duty Commercial Paving',
      tagline: 'Heavy axle loads: lorries, delivery trucks & high traffic',
      description: 'Heavy 80mm commercial interlocking pavers engineered to withstand delivery trucks and high axle weight without cracking.',
      materials: [
        '80mm heavy-duty interlocking cabro blocks (49 N/mm² crushing strength)',
        'Heavy compacted ballast sub-base',
        'Reinforced precast road kerbs and heavy edge restraints',
      ],
      costImpact: '+24% paver rate: approx. KSh 1,180/m² paver rate',
    },
  },
  septic: {
    tradeId: 'septic',
    label: 'Tank Durability & Spec',
    standard: {
      title: 'Standard Stone Masonry Septic Chamber',
      tagline: 'Economical traditional stone-walled septic tank',
      description: 'Machine-cut stone block walling with internal waterproofing render mortar and reinforced concrete cover slab.',
      materials: [
        'Machine-cut stone block walling with waterproofing render mortar',
        '150mm reinforced concrete cover slab with D10 mesh',
        'Standard 4-inch PVC inlet/outlet drainage pipes and inspection ports',
      ],
      costImpact: 'Baseline masonry & concrete rates',
    },
    premium: {
      title: 'Reinforced Concrete Bio-Chamber System',
      tagline: 'Impervious cast-in-place chamber with heavy reinforcement',
      description: 'Solid cast reinforced concrete walls and base slab for maximum water-tightness, zero ground seepage, and heavy bio-digestion.',
      materials: [
        'Cast reinforced concrete walls and base slab (+12% cement volume)',
        'Heavy-duty D12 steel reinforcement cage throughout',
        'Double-layer waterproofing additive & chemical coating',
        'Heavy cast iron / lockable manhole covers and bio-enzyme bedding',
      ],
      costImpact: '+12% reinforcement & waterproofing grade',
    },
  },
  paint: {
    tradeId: 'paint',
    label: 'Paint Quality & Washability',
    standard: {
      title: 'Standard Vinyl Matt / Covermatt Emulsion',
      tagline: 'Clean, smooth matte finish for rentals & low-traffic areas',
      description: 'Standard vinyl emulsion or covermatt paint with routine filling and sanding.',
      materials: [
        'Standard interior vinyl emulsion / covermatt paint',
        'Standard exterior vinyl coat',
        'Standard gypsum wall filler and basic sanding',
      ],
      costImpact: 'Baseline: approx. KSh 1,900 per 4L pack',
    },
    premium: {
      title: 'Luxury Washable Silk & Silicone Weatherguard',
      tagline: 'Scrub-resistant silk interior & heavy exterior weatherproofing',
      description: 'Washable luxury silk vinyl for interior living spaces plus exterior Weatherguard textured silicone waterproofing.',
      materials: [
        'Luxury high-washability silk vinyl emulsion (interior)',
        'Weatherguard textured silicone exterior waterproofing paint',
        'Deep alkali-resistant exterior masonry primer undercoat',
        'Fine multi-stage skimming and crack-bridging prep',
      ],
      costImpact: '+28% paint rate (approx. KSh 2,430 per 4L pack) & +15% prep labour',
    },
  },
  openings: {
    tradeId: 'openings',
    label: 'Joinery & Security Rating',
    standard: {
      title: 'Standard Mild Steel & Flush Doors',
      tagline: 'Standard residential windows and internal doors',
      description: 'Standard gauge mild steel casement windows with 4mm glass and interior flush panel doors with 2-lever locks.',
      materials: [
        'Standard gauge mild steel casement windows with 4mm clear glass',
        'Interior flush panel doors with pine frames and 2-lever mortise locks',
        'Standard mild steel exterior security door',
      ],
      costImpact: 'Baseline rates (e.g. KSh 18,500/window, KSh 14,500/interior door)',
    },
    premium: {
      title: 'Heavy-Gauge Burglar-Proof / Powder-Coated Aluminum',
      tagline: 'Architectural aesthetic, safety glass & solid hardwood',
      description: 'Heavy-gauge burglar-proof casements or powder-coated aluminum with 6mm safety glass and solid hardwood exterior doors with 3-lever security locks.',
      materials: [
        'Heavy-gauge burglar-proof casement frames or powder-coated aluminum sections',
        '6mm laminated safety/tinted glass with durable rubber weatherstripping',
        'Solid mahogany/hardwood exterior doors with 3-lever / euro-cylinder security locks',
      ],
      costImpact: '+25% supply-and-fit joinery rate',
    },
  },
  house: {
    tradeId: 'house',
    label: 'Whole House Finish Spec',
    standard: {
      title: 'Standard Modern Residential',
      tagline: 'High quality modern Kenyan home with durable, balanced specs',
      description: 'Modern residential specifications with ceramic floor tiles, quality MDF cabinetry, and standard modern sanitaryware.',
      materials: [
        'Standard ceramic floor and wall tiles',
        'Quality MDF kitchen cabinets and bedroom wardrobes',
        'Standard modern chrome sanitaryware and lighting fixtures',
        'Standard gauge roofing and exterior plaster',
      ],
      costImpact: 'Baseline elemental unit rates',
    },
    premium: {
      title: 'Executive Luxury Finishes',
      tagline: 'Imported porcelain, quartz/granite tops & architectural MEP',
      description: 'Architectural luxury finishes with full-body porcelain tiles, granite countertops, decorative gypsum false ceilings, and concealed cisterns.',
      materials: [
        'Full-body porcelain / granite floor tiles and granite kitchen countertops',
        'Solid hardwood or high-gloss acrylic cabinetry with soft-close mechanisms',
        'Premium sanitary fittings (concealed cisterns, rain showers, quartz sinks)',
        'Decorative gypsum false ceilings with shadow-line LED cove lighting',
      ],
      costImpact: '+22% to +28% higher elemental finishes and MEP specifications',
    },
  },
  gypsum_ceiling: {
    tradeId: 'gypsum_ceiling',
    label: 'Gypsum Finish Grade',
    standard: {
      title: 'Standard Local Finish (9mm Acoustic / Plain)',
      tagline: 'Clean residential false ceiling finish',
      description: 'Standard 9mm 8×4 gypsum boards on galvanized studs with clean skimming.',
      materials: [
        'Standard 9mm gypsum ceiling boards (8ft × 4ft)',
        'Galvanized steel furring channels & perimeter wall angles',
        'Standard gypsum filler, fibre tape & drywall screws',
      ],
      costImpact: 'Baseline ceiling rate (KSh 1,150/board)',
    },
    premium: {
      title: 'Executive Finish (Moisture-Resistant + LED)',
      tagline: 'Moisture-resistant boards & decorative lighting details',
      description: 'Moisture-resistant gypsum boards with precision drop-tray framing and LED lighting kits.',
      materials: [
        'Moisture-resistant / heavy-grade 9mm gypsum boards (+35% board spec)',
        'Reinforced galvanized stud & channel suspension grid',
        'Warm LED strip rolls & recessed downlight fixtures',
      ],
      costImpact: '+35% board spec rate (KSh 1,553/board)',
    },
  },
  kitchen_cabinets: {
    tradeId: 'kitchen_cabinets',
    label: 'Cabinetry Spec Grade',
    standard: {
      title: 'Standard Melamine MDF Cabinetry',
      tagline: 'Durable modern residential kitchen units',
      description: '18mm melamine MDF carcass and doors with soft-close hardware.',
      materials: [
        '18mm melamine-faced MDF boards (8ft × 4ft)',
        'PVC edge banding & backing sheets',
        'Soft-close hinges, drawer runners & stainless handles',
      ],
      costImpact: 'Baseline board rate (KSh 4,000/board)',
    },
    premium: {
      title: 'High-Gloss Acrylic / Marine Board',
      tagline: 'Waterproof core & mirror-gloss designer doors',
      description: 'Marine waterproof boards or high-gloss acrylic fronts paired with granite or engineered quartz countertops.',
      materials: [
        'Marine waterproof or high-gloss acrylic 18mm boards',
        'Heavy-duty hydraulic soft-close hinges & runners',
        'Natural granite or engineered quartz worktop slab',
      ],
      costImpact: '+38% to +62% board & worktop upgrade',
    },
  },
  bedroom_wardrobes: {
    tradeId: 'bedroom_wardrobes',
    label: 'Wardrobe Joinery Grade',
    standard: {
      title: 'Standard Hinged Melamine Wardrobes',
      tagline: 'Full-height bedroom storage with hanging rails',
      description: '18mm melamine boards with interior shelving, backing, and hinged doors.',
      materials: [
        '18mm melamine wardrobe boards (8ft × 4ft)',
        'Backing boards, heavy chrome hanging rails & hinges',
      ],
      costImpact: 'Baseline hinged wardrobe package',
    },
    premium: {
      title: 'Aluminium Sliding Door Wardrobes',
      tagline: 'Space-saving aluminium sliding tracks & soft-close trim',
      description: 'Full-height 18mm wardrobes fitted with heavy aluminium sliding door tracks and hardware.',
      materials: [
        '18mm melamine wardrobe boards (8ft × 4ft)',
        'Aluminium sliding door frame tracks & roller hardware (+KSh 6,500/unit)',
      ],
      costImpact: '+KSh 6,500 per wardrobe unit for sliding system',
    },
  },
  tv_feature_wall: {
    tradeId: 'tv_feature_wall',
    label: 'Feature Wall Finish',
    standard: {
      title: 'MDF Cladding / Gypsum Frame',
      tagline: 'Clean custom living room TV wall framing',
      description: 'Precision wall cladding or gypsum frame with hidden cable routing and floating console.',
      materials: [
        'Fluted or smooth cladding panels (+8% cutting allowance)',
        'Floating MDF media console & mounting hardware',
      ],
      costImpact: 'Baseline feature wall rate',
    },
    premium: {
      title: 'WPC Fluted Panels + Backlit LED',
      tagline: 'Architectural fluted wood-plastic composite with warm LED',
      description: '2.9m WPC fluted acoustic panels paired with floating console and warm backlit LED strips.',
      materials: [
        'WPC fluted acoustic panels (2.9m × 160mm, +8% waste)',
        '2.4m × 1.2m UV PVC marble sheets, floating console & backlit LED kit',
      ],
      costImpact: 'Includes full WPC fluted panel, UV sheet & LED package',
    },
  },
  full_interior: {
    tradeId: 'full_interior',
    label: 'Whole-Home Interior Scope',
    standard: {
      title: 'Modern Residential Fit-Out (Ceramic & Melamine)',
      tagline: 'Balanced modern Kenyan finishes across all rooms',
      description: 'Standard ceramic tiles, flat/lounge gypsum ceiling, melamine MDF kitchen & wardrobes, and 2-coat vinyl silk paint.',
      materials: [
        'Standard ceramic floor & bathroom wall tiles with adhesive & grout',
        '18mm melamine MDF kitchen cabinetry + natural granite top',
        'Gypsum ceiling + LED strips in main living spaces',
      ],
      costImpact: 'Baseline turnkey fit-out package',
    },
    premium: {
      title: 'Executive Turnkey Interior (Porcelain, Acrylic & Full Gypsum)',
      tagline: 'Luxury imported porcelain, quartz counters & full-house gypsum',
      description: 'Large-format polished porcelain tiles, high-gloss acrylic or marine board cabinetry, quartz worktops, and full-house LED gypsum.',
      materials: [
        'Polished 60×60 / 80×80 porcelain tiles & epoxy/polymer adhesive',
        'High-gloss acrylic / marine waterproof kitchen + quartz countertop',
        'Full-house acoustic gypsum ceiling, LED coves & WPC fluted TV wall',
      ],
      costImpact: '+35% to +55% luxury interior materials specification',
    },
  },
};

export interface QuoteLineItem {
  description: string;
  quantity: string;
  unit: string;
  estimatedKsh: number;
  category: 'materials' | 'labour';
}

export interface TradeSpecField {
  id: string;
  label: string;
  type: 'number' | 'select';
  unit?: string;
  typicalValue: string;
  placeholder: string;
  helper: string;
  step?: string;
  min?: number;
  max?: number;
  required?: boolean;
  options?: string[];
}

export interface TradePriceField {
  id: string;
  label: string;
  unit: string;
  defaultPrice: number;
  helper: string;
}

export interface TradeConfig {
  id: TradeId;
  category: 'structural' | 'interior';
  code: string;
  name: string;
  shortName: string;
  formTitle: string;
  tagline: string;
  unitLabel: string;
  inputLabel: string;
  inputHelper: string;
  defaultInput: number;
  minInput: number;
  maxInput: number;
  paystackPriceKsh?: number;
  paystackUrl?: string;
  highlights: string[];
  image: string;
  specFields: TradeSpecField[];
  priceFields: TradePriceField[];
  buildItems: (
    value: number,
    tier: FinishTier,
    regionFactor: number,
    specs?: Record<string, string>,
    prices?: Record<string, string>,
    liveRates?: LiveRatesMap | null
  ) => QuoteLineItem[];
}

const TRADE_KEY_ALIASES: Record<TradeId, string[]> = {
  roof: ['roof', 'roofing'],
  foundation: ['foundation'],
  cabro: ['cabro'],
  septic: ['septic'],
  paint: ['paint', 'painting'],
  openings: ['openings'],
  house: ['house', 'full_house'],
  gypsum_ceiling: ['gypsum_ceiling', 'gypsum'],
  kitchen_cabinets: ['kitchen_cabinets', 'kitchen'],
  bedroom_wardrobes: ['bedroom_wardrobes', 'wardrobes'],
  tv_feature_wall: ['tv_feature_wall', 'tv_wall'],
  full_interior: ['full_interior', 'interior_package'],
};

const PRICE_KEY_ALIASES: Record<string, string[]> = {
  sheetRate: ['sheetRate', 'r_sheet', 'r_mabati'],
  ridgePrice: ['ridgePrice', 'r_ridge'],
  battenRate: ['battenRate', 'r_batten'],
  rafterRate: ['rafterRate', 'r_rafter'],
  screwPrice: ['screwPrice', 'r_screw'],
  fasciaRate: ['fasciaRate', 'r_fascia'],
  gutterRate: ['gutterRate', 'r_gutter'],
  labourRate: ['labourRate', 'r_labour', 'r_labour_sqm', 'r_labour_lm', 'r_labour_unit'],
  cementPrice: ['cementPrice', 'r_cement'],
  sandPrice: ['sandPrice', 'r_sand'],
  ballastPrice: ['ballastPrice', 'r_ballast'],
  hardcorePrice: ['hardcorePrice', 'r_hardcore'],
  dpmPrice: ['dpmPrice', 'r_dpm'],
  excavationRate: ['excavationRate', 'r_exc'],
  rebarAllowance: ['rebarAllowance', 'r_rebar'],
  concreteLabour: ['concreteLabour', 'r_conc_labour'],
  formworkRate: ['formworkRate', 'r_formwork'],
  wallingRate: ['wallingRate', 'r_walling'],
  paverPrice: ['paverPrice', 'r_paver', 'r_cabro_60'],
  subbasePrice: ['subbasePrice', 'r_subbase'],
  edgePrice: ['edgePrice', 'r_edge'],
  drainRate: ['drainRate', 'r_drain'],
  layingRate: ['layingRate', 'r_laying'],
  excRate: ['excRate', 'r_exc'],
  compactionAllowance: ['compactionAllowance', 'r_compaction'],
  waterproofPrice: ['waterproofPrice', 'r_waterproof'],
  pipesPrice: ['pipesPrice', 'r_pipes'],
  rebarRate: ['rebarRate', 'r_rebar'],
  soakLiningRate: ['soakLiningRate', 'r_soak_lining'],
  soakCoverPrice: ['soakCoverPrice', 'r_soak_cover'],
  manholePrice: ['manholePrice', 'r_manhole'],
  finishPrice: ['finishPrice', 'r_finish'],
  primerPrice: ['primerPrice', 'r_primer'],
  prepAllowance: ['prepAllowance', 'r_prep'],
  skimBagPrice: ['skimBagPrice', 'r_skim_bag'],
  stdWinPrice: ['stdWinPrice', 'r_std_win'],
  largeWinPrice: ['largeWinPrice', 'r_large_win'],
  ventWinPrice: ['ventWinPrice', 'r_vent_win'],
  secDoorPrice: ['secDoorPrice', 'r_sec_door'],
  intDoorPrice: ['intDoorPrice', 'r_int_door'],
  patioDoorPrice: ['patioDoorPrice', 'r_patio_door'],
  grillePrice: ['grillePrice', 'r_grille'],
  substructureRate: ['substructureRate', 'r_substructure'],
  roofingRate: ['roofingRate', 'r_roofing'],
  openingsRate: ['openingsRate', 'r_openings'],
  mepRate: ['mepRate', 'r_mep'],
  finishesRate: ['finishesRate', 'r_finishes'],
  externalRate: ['externalRate', 'r_external'],
  boardRate: ['boardRate', 'r_board'],
  channelRate: ['channelRate', 'r_channel'],
  fillerRate: ['fillerRate', 'r_filler'],
  ledRate: ['ledRate', 'r_led'],
  downlightRate: ['downlightRate', 'r_downlight'],
  corniceRate: ['corniceRate', 'r_cornice'],
  mdfBoardRate: ['mdfBoardRate', 'r_mdf'],
  backingRate: ['backingRate', 'r_backing'],
  hingeRate: ['hingeRate', 'r_hinge'],
  countertopRate: ['countertopRate', 'r_top', 'r_granite'],
  backsplashRate: ['backsplashRate', 'r_backsplash'],
  sinkMixerPrice: ['sinkMixerPrice', 'r_sink'],
  wardrobeBoardRate: ['wardrobeBoardRate', 'r_mdf'],
  hardwareRate: ['hardwareRate', 'r_hardware'],
  slidingTrackRate: ['slidingTrackRate', 'r_sliding'],
  mirrorRate: ['mirrorRate', 'r_mirror'],
  drawerSlideRate: ['drawerSlideRate', 'r_drawers'],
  wpcPanelRate: ['wpcPanelRate', 'r_wpc'],
  uvMarbleRate: ['uvMarbleRate', 'r_uv_sheet'],
  consoleRate: ['consoleRate', 'r_console'],
  ledKitRate: ['ledKitRate', 'r_led'],
  tileRate: ['tileRate', 'r_tile'],
  adhesiveGroutRate: ['adhesiveGroutRate', 'r_adhesive'],
  tilerLabourRate: ['tilerLabourRate', 'r_tiler_labour'],
  gypsumAllInRate: ['gypsumAllInRate', 'r_gypsum_sqm'],
  kitchenLinearRate: ['kitchenLinearRate', 'r_kitchen_lm'],
  wardrobeUnitRate: ['wardrobeUnitRate', 'r_wardrobe_br'],
  tvWallLumpRate: ['tvWallLumpRate', 'r_tv_wall'],
  paintAllInRate: ['paintAllInRate', 'r_paint_sqm'],
};

export function getLivePriceFieldDefault(
  tradeId: TradeId,
  fieldId: string,
  fallback: number,
  liveRates?: LiveRatesMap | null
): number {
  const tKeys = TRADE_KEY_ALIASES[tradeId] ?? [tradeId];
  const rKeys = PRICE_KEY_ALIASES[fieldId] ?? [fieldId];
  return getLiveRate(liveRates, tKeys, rKeys, fallback);
}

export const MPESA_TIERS = [
  {
    id: 'single',
    label: "Check One Stage's Material List",
    priceKsh: 350,
    title: "Check One Stage's Material List",
    description:
      "Planning just your roof, foundation, cabro, septic tank, or painting? Send your measurements or fundi's list—we send back an exact hardware shopping list (including cutting/breakage allowance) and fair labour rates on WhatsApp & email within 24 hours.",
    payUrl: 'https://paystack.shop/pay/hqopc4i7va',
    featured: false,
  },
  {
    id: 'floorplan',
    label: 'Count Materials From Your House Plan',
    priceKsh: 750,
    title: 'Count Materials From Your House Plan',
    description:
      'Already have a floor plan or sketch? Send us a photo or PDF of your drawing and we will count the exact cement, steel, stones, and mabati needed, delivered on WhatsApp & email within 24 hours.',
    payUrl: 'https://paystack.shop/pay/6j4gat54-m',
    featured: true,
  },
  {
    id: 'fullhouse',
    label: 'Full House Budget (Start to Finish)',
    priceKsh: 1000,
    title: 'Full House Budget (Start to Finish)',
    description:
      'Building a whole house? Get a complete phase-by-phase cost breakdown from foundation to roof and finishes, formatted as a clean PDF you can take straight to hardware shops to compare prices.',
    payUrl: 'https://paystack.shop/pay/1-a7radhbd',
    featured: false,
  },
];

function roundKsh(val: number): number {
  return Math.max(0, Math.round(val / 50) * 50);
}

function numSpec(
  specs: Record<string, string> | undefined,
  key: string,
  fallback: number,
  min = 0
): number {
  const raw = specs?.[key]?.trim();
  if (!raw) return fallback;
  const cleaned = raw.replace('%', '');
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed) || parsed < min) return fallback;
  return parsed;
}

function pctSpec(
  specs: Record<string, string> | undefined,
  key: string,
  fallbackPct: number
): number {
  const val = numSpec(specs, key, fallbackPct, 0);
  // Accept both "10" (10%) and "0.10" (10%)
  return val > 0 && val < 1 ? val : val / 100;
}

function numPrice(
  prices: Record<string, string> | undefined,
  key: string,
  fallback: number,
  regionFactor: number
): number {
  const raw = prices?.[key]?.trim();
  if (!raw) return fallback * regionFactor;
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) return fallback * regionFactor;
  // User entered their exact local supplier quotation — do not distort with regional factor
  return parsed;
}

export const TRADES: TradeConfig[] = [
  {
    id: 'roof',
    category: 'structural',
    code: '01',
    name: 'Roofing',
    shortName: 'Roofing (Mabati & Timber)',
    formTitle: 'Kenyan Roofing Materials Estimator',
    tagline: 'Sloping roof sheets, ridge caps, battens, rafters, fascia, screws, and fixing labour.',
    unitLabel: 'm²',
    inputLabel: 'Actual sloping roof area (m²)',
    inputHelper: 'Use measured sloping area, not plan footprint. Typical value: 180 m²',
    defaultInput: 180,
    minInput: 15,
    maxInput: 2500,
    highlights: [
      'Cover width, sheet length & roof sheet wastage %',
      'Ridge/hip cap length, batten/rafter spacing & fascia',
      'Editable local hardware rates per m², piece & linear m',
    ],
    image: '/assets/aistudio/buildsmart-new-03-house-roofing_a3086942.jpg',
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.tier350,
    specFields: [
      {
        id: 'coverWidth',
        label: 'Sheet effective cover width (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.762',
        placeholder: 'Typical: 0.762 m (leave blank to use typical)',
        helper: 'Effective cover width after side lap. Typical value: 0.762 m.',
        step: '0.001',
        min: 0.3,
        max: 2,
      },
      {
        id: 'sheetLength',
        label: 'Average sheet length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '3',
        placeholder: 'Typical: 3 m',
        helper: 'Average order length; use supplier stock lengths. Typical value: 3 m.',
        step: '0.1',
        min: 1,
        max: 12,
      },
      {
        id: 'sheetWastage',
        label: 'Roof sheet wastage (%)',
        type: 'number',
        unit: '%',
        typicalValue: '10',
        placeholder: 'Typical: 10%',
        helper: 'Enter as a percentage, e.g. 5 or 10. Typical value: 10%.',
        step: '0.5',
        min: 0,
        max: 40,
      },
      {
        id: 'ridgeLength',
        label: 'Ridge/hip cap length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '18',
        placeholder: 'Typical: 18 m',
        helper: 'Measured combined ridge/hip length. Typical value: 18 m.',
        step: '0.5',
        min: 0,
        max: 500,
      },
      {
        id: 'ridgeCover',
        label: 'Ridge cap effective cover length (m/piece)',
        type: 'number',
        unit: 'm/piece',
        typicalValue: '1.8',
        placeholder: 'Typical: 1.8 m/piece',
        helper: 'After end laps. Typical value: 1.8 m/piece.',
        step: '0.1',
        min: 0.5,
        max: 5,
      },
      {
        id: 'battenSpacing',
        label: 'Batten spacing (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.9',
        placeholder: 'Typical: 0.9 m',
        helper: 'Confirm with roofing profile and design. Typical value: 0.9 m.',
        step: '0.05',
        min: 0.2,
        max: 2,
      },
      {
        id: 'rafterSpacing',
        label: 'Rafter spacing (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.6',
        placeholder: 'Typical: 0.6 m',
        helper: 'Confirm structural design. Typical value: 0.6 m.',
        step: '0.05',
        min: 0.3,
        max: 2,
      },
      {
        id: 'fasciaLength',
        label: 'Fascia/eaves length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '55',
        placeholder: 'Typical: 55 m',
        helper: 'Measured perimeter where fascia is required. Typical value: 55 m.',
        step: '1',
        min: 0,
        max: 600,
      },
      {
        id: 'screwsPerSqm',
        label: 'Screws per m²',
        type: 'number',
        unit: 'screws/m²',
        typicalValue: '8',
        placeholder: 'Typical: 8 screws/m²',
        helper: 'Supplier/profile recommendation. Typical value: 8 screws/m².',
        step: '1',
        min: 2,
        max: 25,
      },
      {
        id: 'timberWastage',
        label: 'Timber wastage factor',
        type: 'number',
        unit: 'factor',
        typicalValue: '1.1',
        placeholder: 'Typical: 1.1 factor',
        helper: 'Allowance multiplier; confirm layout. Typical value: 1.1 factor.',
        step: '0.05',
        min: 1,
        max: 1.6,
      },
      {
        id: 'roofProfile',
        label: 'Mabati / roof profile grade',
        type: 'select',
        typicalValue: 'Box Profile 28G Heavy',
        placeholder: 'Select roof sheet profile...',
        helper: 'Affects sheet rate: 30G Corrugated (-6%), 28G Box (base), Versatile Tile (+18%), Stone-Coated Decra (+75%).',
        options: [
          'Corrugated / Box Profile 30G',
          'Box Profile 28G Heavy',
          'Versatile / Roman Tile Profile',
          'Stone-Coated Decra Tiles',
        ],
      },
      {
        id: 'trussSystem',
        label: 'Roof truss framing system',
        type: 'select',
        typicalValue: 'Treated Cypress Timber',
        placeholder: 'Select truss framing...',
        helper: 'Treated Cypress (base), Blue Gum (-15% timber), Light-Gauge Steel Trusses (+45% framing).',
        options: [
          'Treated Cypress Timber',
          'Eucalyptus / Blue Gum Timber',
          'Light-Gauge Steel Trusses',
        ],
      },
      {
        id: 'gutterLength',
        label: 'Rainwater gutter & downpipe run (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '40',
        placeholder: 'Typical: 40 m (enter 0 if none)',
        helper: 'PVC / galvanized eaves gutters & downpipes along eaves.',
        step: '1',
        min: 0,
        max: 600,
      },
    ],
    priceFields: [
      {
        id: 'sheetRate',
        label: 'Price: Roof sheet rate (KSh/m²)',
        unit: 'KSh/m²',
        defaultPrice: 635,
        helper: 'Sheet-only price per m² of effective cover (Current: 635 KSh/m²).',
      },
      {
        id: 'ridgePrice',
        label: 'Price: Ridge/hip cap price (KSh/piece)',
        unit: 'KSh/piece',
        defaultPrice: 650,
        helper: 'Supplier quotation (Current: 650 KSh/piece).',
      },
      {
        id: 'battenRate',
        label: 'Price: Batten timber rate (KSh/linear m)',
        unit: 'KSh/m',
        defaultPrice: 190,
        helper: 'Specify timber section & treatment (Current: 190 KSh/m).',
      },
      {
        id: 'rafterRate',
        label: 'Price: Rafter timber rate (KSh/linear m)',
        unit: 'KSh/m',
        defaultPrice: 450,
        helper: 'Specify timber section & treatment (Current: 450 KSh/m).',
      },
      {
        id: 'screwPrice',
        label: 'Price: Roofing screw price (KSh/screw)',
        unit: 'KSh/screw',
        defaultPrice: 8,
        helper: 'Correct washer and profile (Current: 8 KSh/screw).',
      },
      {
        id: 'fasciaRate',
        label: 'Price: Fascia rate (KSh/linear m)',
        unit: 'KSh/m',
        defaultPrice: 250,
        helper: 'Specify material and section (Current: 250 KSh/m).',
      },
      {
        id: 'gutterRate',
        label: 'Price: Rainwater gutter & downpipes (KSh/linear m)',
        unit: 'KSh/m',
        defaultPrice: 650,
        helper: 'Supplied & bracket-fixed gutter run incl. downpipes (Current: 650 KSh/m).',
      },
      {
        id: 'labourRate',
        label: 'Price: Roofing labour rate (KSh/m²)',
        unit: 'KSh/m²',
        defaultPrice: 400,
        helper: 'Fixing labour only per m² of roof (Current: 400 KSh/m²).',
      },
    ],
    buildItems: (area, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const tierMul = tier === 'premium' ? 1.22 : 1.0;
      const profileOpt = specs.roofProfile || 'Box Profile 28G Heavy';
      const profileMul =
        profileOpt === 'Corrugated / Box Profile 30G'
          ? 0.94
          : profileOpt === 'Versatile / Roman Tile Profile'
          ? 1.18
          : profileOpt === 'Stone-Coated Decra Tiles'
          ? 1.75
          : 1.0;
      const trussOpt = specs.trussSystem || 'Treated Cypress Timber';
      const trussMul =
        trussOpt === 'Eucalyptus / Blue Gum Timber'
          ? 0.85
          : trussOpt === 'Light-Gauge Steel Trusses'
          ? 1.45
          : 1.0;
      const trussLabMul = trussOpt === 'Light-Gauge Steel Trusses' ? 1.2 : 1.0;

      const coverWidth = numSpec(specs, 'coverWidth', 0.762, 0.3);
      const sheetLength = numSpec(specs, 'sheetLength', 3, 1);
      const sheetWastage = pctSpec(specs, 'sheetWastage', 10);
      const ridgeLength = numSpec(specs, 'ridgeLength', 18, 0);
      const ridgeCover = numSpec(specs, 'ridgeCover', 1.8, 0.5);
      const battenSpacing = numSpec(specs, 'battenSpacing', 0.9, 0.2);
      const rafterSpacing = numSpec(specs, 'rafterSpacing', 0.6, 0.3);
      const fasciaLength = numSpec(specs, 'fasciaLength', 55, 0);
      const gutterLength = numSpec(specs, 'gutterLength', 40, 0);
      const screwsPerSqm = numSpec(specs, 'screwsPerSqm', 8, 1);
      const timberWastage = numSpec(specs, 'timberWastage', 1.1, 1);

      const effectiveSheetArea = coverWidth * sheetLength;
      const sheets = Math.ceil((area * (1 + sheetWastage)) / effectiveSheetArea);
      const netCoveredArea = sheets * effectiveSheetArea;
      const ridgePcs = ridgeLength > 0 ? Math.ceil(ridgeLength / ridgeCover) : 0;
      const battenM = Math.ceil((area / battenSpacing) * timberWastage);
      const rafterM = Math.ceil((area / rafterSpacing) * 0.72 * timberWastage);
      const screws = Math.ceil(area * screwsPerSqm);

      const baseSheetRate = getLiveRate(liveRates, ['roof', 'roofing'], ['sheetRate', 'r_sheet', 'r_mabati'], 635);
      const baseRidgePrice = getLiveRate(liveRates, ['roof', 'roofing'], ['ridgePrice', 'r_ridge'], 650);
      const baseBattenRate = getLiveRate(liveRates, ['roof', 'roofing'], ['battenRate', 'r_batten'], 190);
      const baseRafterRate = getLiveRate(liveRates, ['roof', 'roofing'], ['rafterRate', 'r_rafter'], 450);
      const baseScrewPrice = getLiveRate(liveRates, ['roof', 'roofing'], ['screwPrice', 'r_screw'], 8);
      const baseFasciaRate = getLiveRate(liveRates, ['roof', 'roofing'], ['fasciaRate', 'r_fascia'], 250);
      const baseGutterRate = getLiveRate(liveRates, ['roof', 'roofing'], ['gutterRate', 'r_gutter'], 650);
      const baseLabourRate = getLiveRate(liveRates, ['roof', 'roofing'], ['labourRate', 'r_labour'], 400);

      const sheetRate = numPrice(prices, 'sheetRate', baseSheetRate * tierMul * profileMul, f);
      const ridgePrice = numPrice(prices, 'ridgePrice', baseRidgePrice * tierMul * Math.max(1, profileMul * 0.85), f);
      const battenRate = numPrice(prices, 'battenRate', baseBattenRate * trussMul, f);
      const rafterRate = numPrice(prices, 'rafterRate', baseRafterRate * trussMul, f);
      const screwPrice = numPrice(prices, 'screwPrice', baseScrewPrice, f);
      const fasciaRate = numPrice(prices, 'fasciaRate', baseFasciaRate, f);
      const gutterRate = numPrice(prices, 'gutterRate', baseGutterRate, f);
      const labourRate = numPrice(prices, 'labourRate', baseLabourRate * (tier === 'premium' ? 1.1 : 1) * trussLabMul, f);

      const items: QuoteLineItem[] = [
        {
          description: `${profileOpt} (${sheetLength}m × ${coverWidth}m cover, +${Math.round(sheetWastage * 100)}% wastage)`,
          quantity: `${sheets} pcs (${Math.round(netCoveredArea)} m²)`,
          unit: 'total',
          estimatedKsh: roundKsh(netCoveredArea * sheetRate),
          category: 'materials',
        },
        {
          description: `Ridge / Hip Caps (${ridgeLength} m run @ ${ridgeCover} m/pc)`,
          quantity: `${ridgePcs}`,
          unit: 'pcs',
          estimatedKsh: roundKsh(ridgePcs * ridgePrice),
          category: 'materials',
        },
        {
          description: `${trussOpt} — Batten / Purlins (@ ${battenSpacing} m spacing, ×${timberWastage})`,
          quantity: `${battenM}`,
          unit: 'm',
          estimatedKsh: roundKsh(battenM * battenRate),
          category: 'materials',
        },
        {
          description: `${trussOpt} — Rafters & Trusses (@ ${rafterSpacing} m spacing, ×${timberWastage})`,
          quantity: `${rafterM}`,
          unit: 'm',
          estimatedKsh: roundKsh(rafterM * rafterRate),
          category: 'materials',
        },
        {
          description: `Fascia / Eaves Board (${fasciaLength} m perimeter)`,
          quantity: `${fasciaLength}`,
          unit: 'm',
          estimatedKsh: roundKsh(fasciaLength * fasciaRate),
          category: 'materials',
        },
      ];

      if (gutterLength > 0) {
        items.push({
          description: 'Rainwater Gutters, Brackets & Downpipes',
          quantity: `${gutterLength}`,
          unit: 'm',
          estimatedKsh: roundKsh(gutterLength * gutterRate),
          category: 'materials',
        });
      }

      items.push(
        {
          description: `Roofing Screws with EPDM Washers (${screwsPerSqm}/m²)`,
          quantity: `${screws}`,
          unit: 'screws',
          estimatedKsh: roundKsh(screws * screwPrice),
          category: 'materials',
        },
        {
          description: `Roofing Fixing & ${trussOpt} Framing Labour`,
          quantity: `${area}`,
          unit: 'm²',
          estimatedKsh: roundKsh(area * labourRate),
          category: 'labour',
        }
      );
      return items;
    },
  },
  {
    id: 'foundation',
    category: 'structural',
    code: '02',
    name: 'Foundation & Substructure',
    shortName: 'Foundation & Substructure',
    formTitle: 'Kenyan Foundation Materials Estimator',
    tagline: 'Strip trench excavation, concrete footing, hardcore, blinding, DPM, walling & rebar.',
    unitLabel: 'm',
    inputLabel: 'Total foundation/strip length (m)',
    inputHelper: 'Measured total strip length; avoid double-counting intersections. Typical value: 50 m',
    defaultInput: 50,
    minInput: 10,
    maxInput: 800,
    highlights: [
      'Trench width/depth, footing thickness, hardcore & blinding',
      'Foundation walling height, DPM width & formwork toggle',
      '10 editable local supplier & labour rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-04-foundation-steel_b3878fd3.jpg',
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.tier350,
    specFields: [
      {
        id: 'trenchWidth',
        label: 'Trench width (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.6',
        placeholder: 'Typical: 0.6 m',
        helper: 'Excavation width. Typical value: 0.6 m.',
        step: '0.05',
        min: 0.3,
        max: 2,
      },
      {
        id: 'trenchDepth',
        label: 'Trench depth (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.9',
        placeholder: 'Typical: 0.9 m',
        helper: 'Excavation depth. Typical value: 0.9 m.',
        step: '0.05',
        min: 0.3,
        max: 3,
      },
      {
        id: 'footingWidth',
        label: 'Concrete footing width (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.6',
        placeholder: 'Typical: 0.6 m',
        helper: 'Use structural drawing. Typical value: 0.6 m.',
        step: '0.05',
        min: 0.3,
        max: 2,
      },
      {
        id: 'footingThickness',
        label: 'Concrete footing thickness (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.2',
        placeholder: 'Typical: 0.2 m',
        helper: 'Use structural drawing. Typical value: 0.2 m.',
        step: '0.05',
        min: 0.1,
        max: 0.6,
      },
      {
        id: 'hardcoreThickness',
        label: 'Hardcore layer thickness (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.15',
        placeholder: 'Typical: 0.15 m',
        helper: 'Measured compacted thickness. Typical value: 0.15 m.',
        step: '0.05',
        min: 0,
        max: 0.6,
      },
      {
        id: 'blindingThickness',
        label: 'Blinding thickness (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.05',
        placeholder: 'Typical: 0.05 m',
        helper: 'If specified. Typical value: 0.05 m.',
        step: '0.01',
        min: 0,
        max: 0.2,
      },
      {
        id: 'dpmWidth',
        label: 'DPM coverage width (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '1.5',
        placeholder: 'Typical: 1.5 m',
        helper: 'Includes laps/upturns only if measured. Typical value: 1.5 m.',
        step: '0.1',
        min: 0.2,
        max: 6,
      },
      {
        id: 'wastage',
        label: 'Material wastage (%)',
        type: 'number',
        unit: '%',
        typicalValue: '5',
        placeholder: 'Typical: 5%',
        helper: 'Enter as percentage, e.g. 5. Typical value: 5%.',
        step: '0.5',
        min: 0,
        max: 25,
      },
      {
        id: 'hardcoreDensity',
        label: 'Hardcore bulk density (tonnes/m³)',
        type: 'number',
        unit: 't/m³',
        typicalValue: '1.8',
        placeholder: 'Typical: 1.8 tonnes/m³',
        helper: 'Separate editable assumption; verify supplier. Typical value: 1.8 tonnes/m³.',
        step: '0.1',
        min: 1.2,
        max: 2.5,
      },
      {
        id: 'wallingHeight',
        label: 'Foundation walling height (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.6',
        placeholder: 'Typical: 0.6 m (0 if none)',
        helper: 'Height of stone/block walling from top of footing to DPC. Typical value: 0.6 m.',
        step: '0.1',
        min: 0,
        max: 3,
      },
      {
        id: 'formworkRequired',
        label: 'Formwork required? (Yes/No)',
        type: 'select',
        typicalValue: 'Yes',
        placeholder: 'Select Yes or No (Typical: Yes)...',
        helper: 'Side shutters to footing. Choose No if concrete is poured against stable trench sides.',
        options: ['Yes', 'No'],
      },
      {
        id: 'soilClass',
        label: 'Site soil condition',
        type: 'select',
        typicalValue: 'Normal Red Soil (Firm)',
        placeholder: 'Select soil class...',
        helper: 'Black cotton adds +35% steel & +20% excavation; rocky ground increases trench excavation rate (+45%).',
        options: [
          'Normal Red Soil (Firm)',
          'Black Cotton Soil (Deep Strip / Raft)',
          'Rocky / Murram Ground',
        ],
      },
      {
        id: 'stoneType',
        label: 'Foundation walling masonry type',
        type: 'select',
        typicalValue: 'Machine-Cut Quarry Stone',
        placeholder: 'Select masonry stone/block...',
        helper: 'Machine-Cut Quarry (base), Hand-Dressed Natural (-8%), Hollow Concrete Blocks (-12%).',
        options: [
          'Machine-Cut Quarry Stone',
          'Hand-Dressed Natural Stone',
          'Hollow Concrete Blocks',
        ],
      },
    ],
    priceFields: [
      { id: 'cementPrice', label: 'Price: Cement price (KSh/50kg bag)', unit: 'KSh/bag', defaultPrice: 760, helper: 'Current: 760 KSh/50kg bag.' },
      { id: 'sandPrice', label: 'Price: Sand price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 3000, helper: 'Delivered price preferred (Current: 3,000 KSh/tonne).' },
      { id: 'ballastPrice', label: 'Price: Ballast price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 2400, helper: 'Delivered price preferred (Current: 2,400 KSh/tonne).' },
      { id: 'hardcorePrice', label: 'Price: Hardcore price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 1500, helper: 'Delivered price preferred (Current: 1,500 KSh/tonne).' },
      { id: 'dpmPrice', label: 'Price: DPM price (KSh/m²)', unit: 'KSh/m²', defaultPrice: 180, helper: 'Confirm gauge & lap allowance (Current: 180 KSh/m²).' },
      { id: 'excavationRate', label: 'Price: Excavation rate (KSh/m³)', unit: 'KSh/m³', defaultPrice: 650, helper: 'Include cart-away if applicable (Current: 650 KSh/m³).' },
      { id: 'rebarAllowance', label: 'Price: Reinforcement allowance (KSh/m)', unit: 'KSh/m', defaultPrice: 350, helper: 'Main bars + binding wire per m of strip (Current: 350 KSh/m).' },
      { id: 'concreteLabour', label: 'Price: Concrete labour (KSh/m³)', unit: 'KSh/m³', defaultPrice: 3000, helper: 'Mixing, placing, curing per m³ (Current: 3,000 KSh/m³).' },
      { id: 'formworkRate', label: 'Price: Formwork rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 650, helper: 'Supply, fix & strip (Current: 650 KSh/m²).' },
      { id: 'wallingRate', label: 'Price: Foundation walling rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 2200, helper: 'Composite supply-and-lay rate (Current: 2,200 KSh/m²).' },
    ],
    buildItems: (length, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const m = tier === 'premium' ? 1.15 : 1.0;
      const soilOpt = specs.soilClass || 'Normal Red Soil (Firm)';
      const soilRebarMul = soilOpt.startsWith('Black Cotton') ? 1.35 : 1.0;
      const soilExcMul = soilOpt.startsWith('Black Cotton') ? 1.2 : soilOpt.startsWith('Rocky') ? 1.45 : 1.0;

      const stoneOpt = specs.stoneType || 'Machine-Cut Quarry Stone';
      const stoneMul =
        stoneOpt === 'Hand-Dressed Natural Stone'
          ? 0.92
          : stoneOpt === 'Hollow Concrete Blocks'
          ? 0.88
          : 1.0;

      const trenchW = numSpec(specs, 'trenchWidth', 0.6, 0.3);
      const trenchD = numSpec(specs, 'trenchDepth', 0.9, 0.3);
      const footW = numSpec(specs, 'footingWidth', 0.6, 0.3);
      const footT = numSpec(specs, 'footingThickness', 0.2, 0.1);
      const hardcoreThick = numSpec(specs, 'hardcoreThickness', 0.15, 0);
      const blindingT = numSpec(specs, 'blindingThickness', 0.05, 0);
      const dpmW = numSpec(specs, 'dpmWidth', 1.5, 0.2);
      const wastage = pctSpec(specs, 'wastage', 5);
      const hardcoreDensity = numSpec(specs, 'hardcoreDensity', 1.8, 1);
      const wallH = numSpec(specs, 'wallingHeight', 0.6, 0);
      const formwork = (specs.formworkRequired || 'Yes') !== 'No';

      const excVol = Number((length * trenchW * trenchD).toFixed(1));
      const concreteVol = Number((length * footW * (footT + blindingT) * (1 + wastage)).toFixed(2));
      const cementBags = Math.ceil(concreteVol * 6.5 * m);
      const sandT = Number((concreteVol * 0.72).toFixed(1));
      const ballastT = Number((concreteVol * 1.35).toFixed(1));
      const hardcoreTonnes = Number((length * footW * 2.2 * hardcoreThick * hardcoreDensity).toFixed(1));
      const dpmSqm = Math.ceil(length * dpmW * (1 + wastage));
      const wallArea = Number((length * wallH).toFixed(1));
      const formworkArea = formwork ? Number((length * footT * 2).toFixed(1)) : 0;

      const baseCement = getLiveRate(liveRates, ['foundation'], ['cementPrice', 'r_cement'], 760);
      const baseSand = getLiveRate(liveRates, ['foundation'], ['sandPrice', 'r_sand'], 3000);
      const baseBallast = getLiveRate(liveRates, ['foundation'], ['ballastPrice', 'r_ballast'], 2400);
      const baseHardcore = getLiveRate(liveRates, ['foundation'], ['hardcorePrice', 'r_hardcore'], 1500);
      const baseDpm = getLiveRate(liveRates, ['foundation'], ['dpmPrice', 'r_dpm'], 180);
      const baseExc = getLiveRate(liveRates, ['foundation'], ['excavationRate', 'r_exc'], 650);
      const baseRebar = getLiveRate(liveRates, ['foundation'], ['rebarAllowance', 'r_rebar'], 350);
      const baseConcLab = getLiveRate(liveRates, ['foundation'], ['concreteLabour', 'r_conc_labour'], 3000);
      const baseForm = getLiveRate(liveRates, ['foundation'], ['formworkRate', 'r_formwork'], 650);
      const baseWall = getLiveRate(liveRates, ['foundation'], ['wallingRate', 'r_walling'], 2200);

      const cementP = numPrice(prices, 'cementPrice', baseCement, f);
      const sandP = numPrice(prices, 'sandPrice', baseSand, f);
      const ballastP = numPrice(prices, 'ballastPrice', baseBallast, f);
      const hardcoreP = numPrice(prices, 'hardcorePrice', baseHardcore, f);
      const dpmP = numPrice(prices, 'dpmPrice', baseDpm, f);
      const excP = numPrice(prices, 'excavationRate', baseExc * soilExcMul, f);
      const rebarP = numPrice(prices, 'rebarAllowance', baseRebar * m * soilRebarMul, f);
      const concLabP = numPrice(prices, 'concreteLabour', baseConcLab, f);
      const formP = numPrice(prices, 'formworkRate', baseForm, f);
      const wallP = numPrice(prices, 'wallingRate', baseWall * stoneMul, f);

      const items: QuoteLineItem[] = [
        {
          description: `Portland Cement (50 kg bags) for ${concreteVol} m³ footing & blinding`,
          quantity: `${cementBags}`,
          unit: 'bags',
          estimatedKsh: roundKsh(cementBags * cementP),
          category: 'materials',
        },
        {
          description: 'Clean River Sand for Structural Concrete',
          quantity: `${sandT}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(sandT * sandP),
          category: 'materials',
        },
        {
          description: 'Crushed Ballast Aggregate',
          quantity: `${ballastT}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(ballastT * ballastP),
          category: 'materials',
        },
        {
          description: `Hardcore Sub-Base Fill (${hardcoreThick} m @ ${hardcoreDensity} t/m³)`,
          quantity: `${hardcoreTonnes}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(hardcoreTonnes * hardcoreP),
          category: 'materials',
        },
        {
          description: `Reinforcement Steel Allowance (${soilOpt.split(' (')[0]}, ${length} m strip)`,
          quantity: `${length}`,
          unit: 'm',
          estimatedKsh: roundKsh(length * rebarP),
          category: 'materials',
        },
        {
          description: `Damp Proof Membrane (DPM, ${dpmW} m width incl. ${Math.round(wastage * 100)}% wastage)`,
          quantity: `${dpmSqm}`,
          unit: 'm²',
          estimatedKsh: roundKsh(dpmSqm * dpmP),
          category: 'materials',
        },
      ];

      if (wallArea > 0) {
        items.push({
          description: `${stoneOpt} Foundation Walling (Supply & Lay, ${wallH} m height)`,
          quantity: `${wallArea}`,
          unit: 'm²',
          estimatedKsh: roundKsh(wallArea * wallP),
          category: 'materials',
        });
      }

      if (formworkArea > 0) {
        items.push({
          description: 'Footing Side Formwork (Supply, Fix & Strip)',
          quantity: `${formworkArea}`,
          unit: 'm²',
          estimatedKsh: roundKsh(formworkArea * formP),
          category: 'labour',
        });
      }

      items.push({
        description: `Trench Excavation (${trenchW}m × ${trenchD}m · ${soilOpt.split(' (')[0]})`,
        quantity: `${excVol}`,
        unit: 'm³',
        estimatedKsh: roundKsh(excVol * excP),
        category: 'labour',
      });

      items.push({
        description: 'Concrete Mixing, Placing & Curing Labour',
        quantity: `${concreteVol}`,
        unit: 'm³',
        estimatedKsh: roundKsh(concreteVol * concLabP),
        category: 'labour',
      });

      return items;
    },
  },
  {
    id: 'cabro',
    category: 'structural',
    code: '03',
    name: 'Cabro Paving & Driveways',
    shortName: 'Cabro Paving & Driveways',
    formTitle: 'Kenyan Cabro Paving Estimator',
    tagline: '60mm/80mm pavers, sub-base, bedding sand, kerbs, excavation, and plate compaction.',
    unitLabel: 'm²',
    inputLabel: 'Paved area (m²)',
    inputHelper: 'Net measured paving area. Typical value: 100 m²',
    defaultInput: 100,
    minInput: 10,
    maxInput: 3000,
    highlights: [
      '60mm domestic & 80mm commercial thickness options',
      'Excavation depth, compacted sub-base & bedding sand',
      'Edge restraint kerb length & plate compaction hire',
    ],
    image: '/assets/aistudio/buildsmart-new-06-excavator_e4371782.jpg',
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.tier350,
    specFields: [
      {
        id: 'blockThickness',
        label: 'Paver block thickness',
        type: 'select',
        typicalValue: '60 mm (Driveway / Domestic)',
        placeholder: 'Select paver block thickness...',
        helper: '60 mm for residential driveways; 80 mm for heavy commercial trucks.',
        options: ['60 mm (Driveway / Domestic)', '80 mm (Heavy / Commercial)'],
      },
      {
        id: 'edgeLength',
        label: 'Edge restraint length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '40',
        placeholder: 'Typical: 40 m (enter 0 if none)',
        helper: 'Measured length of kerb/edge restraint (e.g. 10m × 10m perimeter = 40 m).',
        step: '1',
        min: 0,
        max: 1000,
      },
      {
        id: 'excDepth',
        label: 'Excavation depth (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.25',
        placeholder: 'Typical: 0.25 m',
        helper: 'Depth to formation; include actual build-up. Typical value: 0.25 m.',
        step: '0.01',
        min: 0.05,
        max: 1,
      },
      {
        id: 'subbaseThickness',
        label: 'Compacted sub-base thickness (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.15',
        placeholder: 'Typical: 0.15 m',
        helper: 'Compacted thickness. Typical value: 0.15 m.',
        step: '0.01',
        min: 0.05,
        max: 0.5,
      },
      {
        id: 'beddingThickness',
        label: 'Bedding sand thickness (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0.03',
        placeholder: 'Typical: 0.03 m',
        helper: 'Typical assumption must be confirmed to specification. Typical value: 0.03 m.',
        step: '0.005',
        min: 0.01,
        max: 0.1,
      },
      {
        id: 'paverWastage',
        label: 'Paver wastage (%)',
        type: 'number',
        unit: '%',
        typicalValue: '5',
        placeholder: 'Typical: 5%',
        helper: 'Enter as percentage, e.g. 5. Typical value: 5%.',
        step: '0.5',
        min: 0,
        max: 25,
      },
      {
        id: 'subbaseFactor',
        label: 'Sub-base loose/compacted factor',
        type: 'number',
        unit: 'factor',
        typicalValue: '1.2',
        placeholder: 'Typical: 1.2 factor',
        helper: 'Confirm with material & compaction method. Typical value: 1.2 factor.',
        step: '0.05',
        min: 1,
        max: 1.6,
      },
      {
        id: 'sandDensity',
        label: 'Bedding sand density (tonnes/m³)',
        type: 'number',
        unit: 't/m³',
        typicalValue: '1.6',
        placeholder: 'Typical: 1.6 tonnes/m³',
        helper: 'Confirm supplier bulk density. Typical value: 1.6 tonnes/m³.',
        step: '0.1',
        min: 1.2,
        max: 2.2,
      },
      {
        id: 'subbaseDensity',
        label: 'Sub-base density (tonnes/m³)',
        type: 'number',
        unit: 't/m³',
        typicalValue: '1.8',
        placeholder: 'Typical: 1.8 tonnes/m³',
        helper: 'Confirm supplier bulk density. Typical value: 1.8 tonnes/m³.',
        step: '0.1',
        min: 1.2,
        max: 2.4,
      },
      {
        id: 'layingPattern',
        label: 'Cabro laying pattern',
        type: 'select',
        typicalValue: 'Herringbone / Interlocking (High Traffic)',
        placeholder: 'Select laying pattern...',
        helper: 'Herringbone resists car turning shear; Stretcher / Basketweave saves ~2% edge cuts.',
        options: ['Herringbone / Interlocking (High Traffic)', 'Stretcher / Basketweave'],
      },
      {
        id: 'stormDrainLength',
        label: 'Precast storm drainage channel (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0',
        placeholder: 'Typical: 0 m (or e.g. 20 m)',
        helper: 'Optional precast invert drain channel along driveway edge.',
        step: '1',
        min: 0,
        max: 600,
      },
    ],
    priceFields: [
      { id: 'paverPrice', label: 'Price: Cabro paver price (60mm ref) (KSh/m²)', unit: 'KSh/m²', defaultPrice: 950, helper: 'Supplier quotation (Current: 950 KSh/m²).' },
      { id: 'subbasePrice', label: 'Price: Sub-base price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 1800, helper: 'Delivered price preferred (Current: 1,800 KSh/tonne).' },
      { id: 'sandPrice', label: 'Price: Bedding sand price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 2200, helper: 'Delivered price preferred (Current: 2,200 KSh/tonne).' },
      { id: 'edgePrice', label: 'Price: Edge restraint price (KSh/m)', unit: 'KSh/m', defaultPrice: 450, helper: 'Concrete edge kerb supplied & set (Current: 450 KSh/m).' },
      { id: 'drainRate', label: 'Price: Storm drainage channel (KSh/m)', unit: 'KSh/m', defaultPrice: 1100, helper: 'Precast concrete invert drain supplied & laid (Current: 1,100 KSh/m).' },
      { id: 'layingRate', label: 'Price: Laying labour rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 450, helper: 'Includes cutting & joint filling (Current: 450 KSh/m²).' },
      { id: 'excRate', label: 'Price: Excavation/disposal rate (KSh/m³)', unit: 'KSh/m³', defaultPrice: 650, helper: 'Per m³ excavated (Current: 650 KSh/m³).' },
      { id: 'compactionAllowance', label: 'Price: Plant/compaction allowance (KSh)', unit: 'KSh', defaultPrice: 8000, helper: 'Plate compactor hire & fuel lump sum (Current: 8,000 KSh).' },
    ],
    buildItems: (area, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const is80mm =
        tier === 'premium' || specs.blockThickness === '80 mm (Heavy / Commercial)';
      const edgeLen = numSpec(specs, 'edgeLength', 40, 0);
      const stormDrainLen = numSpec(specs, 'stormDrainLength', 0, 0);
      const patternLabel = specs.layingPattern || 'Herringbone / Interlocking (High Traffic)';
      const excDepth = numSpec(specs, 'excDepth', 0.25, 0.05);
      const subbaseT = numSpec(specs, 'subbaseThickness', 0.15, 0.05);
      const beddingT = numSpec(specs, 'beddingThickness', 0.03, 0.01);
      const wastage = pctSpec(specs, 'paverWastage', 5);
      const subbaseFactor = numSpec(specs, 'subbaseFactor', 1.2, 1);
      const sandDensity = numSpec(specs, 'sandDensity', 1.6, 1);
      const subbaseDensity = numSpec(specs, 'subbaseDensity', 1.8, 1);

      const paverArea = Number((area * (1 + wastage)).toFixed(1));
      const subbaseTonnage = Number((area * subbaseT * subbaseFactor * subbaseDensity).toFixed(1));
      const sandTonnage = Number((area * beddingT * sandDensity).toFixed(1));
      const excVol = Number((area * excDepth).toFixed(1));

      const base60 = getLiveRate(liveRates, ['cabro'], ['paverPrice', 'r_paver', 'r_cabro_60'], 950);
      const base80 = getLiveRate(liveRates, ['cabro'], ['paver80Price', 'r_paver_80', 'r_cabro_80'], Math.round(base60 * (1180 / 950)));
      const basePaverRate = is80mm ? base80 : base60;
      const baseSubbase = getLiveRate(liveRates, ['cabro'], ['subbasePrice', 'r_subbase'], 1800);
      const baseSand = getLiveRate(liveRates, ['cabro'], ['sandPrice', 'r_sand'], 2200);
      const baseEdge = getLiveRate(liveRates, ['cabro'], ['edgePrice', 'r_edge'], 450);
      const baseDrain = getLiveRate(liveRates, ['cabro'], ['drainRate', 'r_drain'], 1100);
      const baseLaying = getLiveRate(liveRates, ['cabro'], ['layingRate', 'r_laying'], 450);
      const baseExc = getLiveRate(liveRates, ['cabro'], ['excRate', 'r_exc'], 650);
      const basePlant = getLiveRate(liveRates, ['cabro'], ['compactionAllowance', 'r_compaction'], 8000);

      const paverP = numPrice(prices, 'paverPrice', basePaverRate, f);
      const subbaseP = numPrice(prices, 'subbasePrice', baseSubbase, f);
      const sandP = numPrice(prices, 'sandPrice', baseSand, f);
      const edgeP = numPrice(prices, 'edgePrice', baseEdge, f);
      const drainP = numPrice(prices, 'drainRate', baseDrain, f);
      const layingP = numPrice(prices, 'layingRate', baseLaying, f);
      const excP = numPrice(prices, 'excRate', baseExc, f);
      const plantP = numPrice(prices, 'compactionAllowance', basePlant, f);

      const items: QuoteLineItem[] = [
        {
          description: `${is80mm ? '80mm Heavy/Commercial' : '60mm Driveway/Domestic'} Cabro Pavers (${patternLabel.split(' /')[0]}, +${Math.round(wastage * 100)}% waste)`,
          quantity: `${paverArea}`,
          unit: 'm²',
          estimatedKsh: roundKsh(paverArea * paverP),
          category: 'materials',
        },
        {
          description: `Crushed Hardcore / Murram Sub-Base (${subbaseT}m compacted × ${subbaseFactor} factor)`,
          quantity: `${subbaseTonnage}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(subbaseTonnage * subbaseP),
          category: 'materials',
        },
        {
          description: `Bedding & Jointing Quarry Dust / River Sand (${beddingT}m layer)`,
          quantity: `${sandTonnage}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(sandTonnage * sandP),
          category: 'materials',
        },
      ];

      if (edgeLen > 0) {
        items.push({
          description: 'Precast Concrete Road Kerbs / Edge Restraints',
          quantity: `${edgeLen}`,
          unit: 'm',
          estimatedKsh: roundKsh(edgeLen * edgeP),
          category: 'materials',
        });
      }

      if (stormDrainLen > 0) {
        items.push({
          description: 'Precast Concrete Storm Drainage Channel (IBDs)',
          quantity: `${stormDrainLen}`,
          unit: 'm',
          estimatedKsh: roundKsh(stormDrainLen * drainP),
          category: 'materials',
        });
      }

      items.push(
        {
          description: `Site Excavation & Disposal (${excDepth} m depth)`,
          quantity: `${excVol}`,
          unit: 'm³',
          estimatedKsh: roundKsh(excVol * excP),
          category: 'labour',
        },
        {
          description: 'Cabro Laying, Cutting & Joint Filling Labour',
          quantity: `${area}`,
          unit: 'm²',
          estimatedKsh: roundKsh(area * layingP),
          category: 'labour',
        },
        {
          description: 'Plate Compactor Hire & Compaction Allowance',
          quantity: '1',
          unit: 'lot',
          estimatedKsh: roundKsh(plantP),
          category: 'labour',
        }
      );

      return items;
    },
  },
  {
    id: 'septic',
    category: 'structural',
    code: '04',
    name: 'Septic Tank & Soak Pit',
    shortName: 'Septic Tank & Soak Pit',
    formTitle: 'Kenyan Septic Tank & Soak Pit Estimator',
    tagline: 'User capacity, internal dimensions, slab/wall thicknesses, soak pit, and masonry rates.',
    unitLabel: 'people',
    inputLabel: 'Number of users (people)',
    inputHelper: 'Design occupancy must be confirmed. Typical value: 6 people',
    defaultInput: 6,
    minInput: 1,
    maxInput: 200,
    highlights: [
      'Wastewater allowance, retention days & sludge storage',
      'Tank L × W × depth, wall/slab thicknesses & soak pit',
      '10 editable local material & concrete labour rates',
    ],
    image: '/assets/aistudio/buildsmart-new-06-excavator_e4371782.jpg',
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.tier350,
    specFields: [
      { id: 'wastewaterLpd', label: 'Wastewater allowance (L/person/day)', type: 'number', unit: 'L/p/day', typicalValue: '100', placeholder: 'Typical: 100 L/person/day', helper: 'Confirm applicable design standard and water use.', step: '10', min: 30, max: 300 },
      { id: 'retentionDays', label: 'Retention period (days)', type: 'number', unit: 'days', typicalValue: '2', placeholder: 'Typical: 2 days', helper: 'Editable budgeting assumption only.', step: '0.5', min: 1, max: 10 },
      { id: 'sludgeRate', label: 'Sludge storage allowance (m³/person/year)', type: 'number', unit: 'm³/p/yr', typicalValue: '0.04', placeholder: 'Typical: 0.04', helper: 'Confirm with qualified designer.', step: '0.01', min: 0.01, max: 0.2 },
      { id: 'sludgeYears', label: 'Sludge storage years (years)', type: 'number', unit: 'years', typicalValue: '1', placeholder: 'Typical: 1 year', helper: 'Desludging interval allowance.', step: '0.5', min: 0.5, max: 5 },
      { id: 'tankLength', label: 'Tank internal length (m)', type: 'number', unit: 'm', typicalValue: '2.5', placeholder: 'Typical: 2.5 m', helper: 'Proposed internal dimension only.', step: '0.1', min: 1, max: 12 },
      { id: 'tankWidth', label: 'Tank internal width (m)', type: 'number', unit: 'm', typicalValue: '1.5', placeholder: 'Typical: 1.5 m', helper: 'Proposed internal dimension only.', step: '0.1', min: 0.8, max: 6 },
      { id: 'liquidDepth', label: 'Liquid depth (m)', type: 'number', unit: 'm', typicalValue: '1.5', placeholder: 'Typical: 1.5 m', helper: 'Proposed liquid depth only.', step: '0.1', min: 0.8, max: 4 },
      { id: 'freeboard', label: 'Freeboard (m)', type: 'number', unit: 'm', typicalValue: '0.3', placeholder: 'Typical: 0.3 m', helper: 'Air space above liquid level.', step: '0.05', min: 0.15, max: 1 },
      { id: 'wallThickness', label: 'Wall thickness (m)', type: 'number', unit: 'm', typicalValue: '0.2', placeholder: 'Typical: 0.2 m', helper: 'Must be structurally designed.', step: '0.05', min: 0.1, max: 0.4 },
      { id: 'baseSlab', label: 'Base slab thickness (m)', type: 'number', unit: 'm', typicalValue: '0.15', placeholder: 'Typical: 0.15 m', helper: 'Must be structurally designed.', step: '0.01', min: 0.1, max: 0.4 },
      { id: 'coverSlab', label: 'Cover slab thickness (m)', type: 'number', unit: 'm', typicalValue: '0.15', placeholder: 'Typical: 0.15 m', helper: 'Must be structurally designed.', step: '0.01', min: 0.1, max: 0.4 },
      { id: 'excClearance', label: 'Excavation working clearance each side (m)', type: 'number', unit: 'm', typicalValue: '0.3', placeholder: 'Typical: 0.3 m', helper: 'For preliminary excavation quantity only.', step: '0.05', min: 0, max: 1 },
      { id: 'includeSoakPit', label: 'Include soak pit? (Yes/No)', type: 'select', typicalValue: 'Yes', placeholder: 'Select Yes or No (Typical: Yes)...', helper: 'Choose No if effluent goes to sewer or another system.', options: ['Yes', 'No'] },
      { id: 'soakPitDiam', label: 'Soak pit internal diameter (m)', type: 'number', unit: 'm', typicalValue: '1.5', placeholder: 'Typical: 1.5 m', helper: 'Must be sized from percolation tests.', step: '0.1', min: 0.8, max: 5 },
      { id: 'soakPitDepth', label: 'Soak pit depth (m)', type: 'number', unit: 'm', typicalValue: '3', placeholder: 'Typical: 3 m', helper: 'Confirm against water table & percolation.', step: '0.2', min: 1, max: 8 },
      {
        id: 'systemType',
        label: 'Waste treatment chamber type',
        type: 'select',
        typicalValue: 'Standard Stone Masonry Chamber',
        placeholder: 'Select chamber type...',
        helper: 'Choose masonry septic, cast reinforced concrete, or prefab biodigester chamber.',
        options: ['Standard Stone Masonry Chamber', 'Reinforced Concrete Chamber', 'Prefab Biodigester Kit'],
      },
      {
        id: 'manholeCovers',
        label: 'Heavy-duty inspection manhole covers (pcs)',
        type: 'number',
        unit: 'pcs',
        typicalValue: '2',
        placeholder: 'Typical: 2 pcs',
        helper: '600×600mm cast-iron or heavy precast access covers.',
        step: '1',
        min: 0,
        max: 20,
      },
    ],
    priceFields: [
      { id: 'cementPrice', label: 'Price: Cement price (KSh/50kg bag)', unit: 'KSh/bag', defaultPrice: 760, helper: 'Current: 760 KSh/50kg bag.' },
      { id: 'sandPrice', label: 'Price: Sand price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 3000, helper: 'Current: 3,000 KSh/tonne.' },
      { id: 'ballastPrice', label: 'Price: Ballast price (KSh/tonne)', unit: 'KSh/tonne', defaultPrice: 2400, helper: 'Current: 2,400 KSh/tonne.' },
      { id: 'waterproofPrice', label: 'Price: Waterproofing allowance (KSh)', unit: 'KSh', defaultPrice: 8000, helper: 'Waterproofing additive/render lump sum (Current: 8,000 KSh).' },
      { id: 'pipesPrice', label: 'Price: Pipe/fittings allowance (KSh)', unit: 'KSh', defaultPrice: 12000, helper: 'Inlet/outlet pipes, tees, baffles, vent (Current: 12,000 KSh).' },
      { id: 'manholePrice', label: 'Price: Heavy-duty manhole cover (KSh/pc)', unit: 'KSh/pc', defaultPrice: 4500, helper: 'Cast-iron or reinforced slab inspection cover (Current: 4,500 KSh/pc).' },
      { id: 'excRate', label: 'Price: Excavation rate (KSh/m³)', unit: 'KSh/m³', defaultPrice: 650, helper: 'Current: 650 KSh/m³.' },
      { id: 'rebarRate', label: 'Price: Reinforcement per m³ concrete (KSh/m³)', unit: 'KSh/m³', defaultPrice: 9000, helper: 'Supply, cut & fix ~90 kg/m³ (Current: 9,000 KSh/m³).' },
      { id: 'labourRate', label: 'Price: Construction labour per m³ concrete (KSh/m³)', unit: 'KSh/m³', defaultPrice: 4500, helper: 'Formwork, mixing, placing, curing (Current: 4,500 KSh/m³).' },
      { id: 'soakLiningRate', label: 'Price: Soak pit lining rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 2200, helper: 'Honeycomb stone/block lining (Current: 2,200 KSh/m²).' },
      { id: 'soakCoverPrice', label: 'Price: Soak pit cover & fill allowance (KSh)', unit: 'KSh', defaultPrice: 8000, helper: 'Pit cover slab, gravel fill & manhole (Current: 8,000 KSh).' },
    ],
    buildItems: (users, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const p = Math.max(1, users);
      const sysType = specs.systemType || 'Standard Stone Masonry Chamber';
      const isBiodigester = sysType === 'Prefab Biodigester Kit';
      const m = tier === 'premium' || sysType === 'Reinforced Concrete Chamber' ? 1.12 : 1.0;

      const wastewaterLpd = numSpec(specs, 'wastewaterLpd', 100, 20);
      const retentionDays = numSpec(specs, 'retentionDays', 2, 0.5);
      const sludgeRate = numSpec(specs, 'sludgeRate', 0.04, 0.01);
      const sludgeYears = numSpec(specs, 'sludgeYears', 1, 0.5);

      const requiredVol = Number(
        ((p * wastewaterLpd * retentionDays) / 1000 + p * sludgeRate * sludgeYears).toFixed(2)
      );
      const defaultScale = Math.max(1, Math.cbrt(requiredVol / 3.375));

      const L = numSpec(specs, 'tankLength', Number((2.5 * defaultScale).toFixed(2)), 0.8);
      const W = numSpec(specs, 'tankWidth', Number((1.5 * defaultScale).toFixed(2)), 0.8);
      const liqD = numSpec(specs, 'liquidDepth', 1.5, 0.6);
      const freeboard = numSpec(specs, 'freeboard', 0.3, 0.1);
      const wallT = numSpec(specs, 'wallThickness', 0.2, 0.1);
      const baseT = numSpec(specs, 'baseSlab', 0.15, 0.1);
      const coverT = numSpec(specs, 'coverSlab', 0.15, 0.1);
      const clearance = numSpec(specs, 'excClearance', 0.3, 0);
      const includeSoak = (specs.includeSoakPit || 'Yes') !== 'No';
      const pitD = numSpec(specs, 'soakPitDiam', 1.5, 0.6);
      const pitH = numSpec(specs, 'soakPitDepth', 3, 1);
      const manholes = Math.max(0, Math.round(numSpec(specs, 'manholeCovers', 2, 0)));

      const extL = L + 2 * wallT;
      const extW = W + 2 * wallT;
      const totalH = liqD + freeboard;
      const wallVol = 2 * (L + W + 2 * wallT) * wallT * totalH;
      const baseVol = extL * extW * baseT;
      const coverVol = extL * extW * coverT;
      const concreteVol = Number((wallVol + baseVol + coverVol).toFixed(2));

      const cementBags = Math.ceil(concreteVol * 7.2 * m);
      const sandT = Number((concreteVol * 0.72).toFixed(1));
      const ballastT = Number((concreteVol * 1.35).toFixed(1));

      const tankExcVol = (extL + 2 * clearance) * (extW + 2 * clearance) * (totalH + baseT + coverT);
      const pitExcVol = includeSoak ? Math.PI * Math.pow(pitD / 2 + wallT, 2) * pitH : 0;
      const totalExcVol = Number((tankExcVol + pitExcVol).toFixed(1));
      const pitLiningArea = includeSoak ? Number((Math.PI * pitD * pitH).toFixed(1)) : 0;

      const baseCement = getLiveRate(liveRates, ['septic'], ['cementPrice', 'r_cement'], 760);
      const baseSand = getLiveRate(liveRates, ['septic'], ['sandPrice', 'r_sand'], 3000);
      const baseBallast = getLiveRate(liveRates, ['septic'], ['ballastPrice', 'r_ballast'], 2400);
      const baseWater = getLiveRate(liveRates, ['septic'], ['waterproofPrice', 'r_waterproof'], 8000);
      const basePipes = getLiveRate(liveRates, ['septic'], ['pipesPrice', 'r_pipes'], 12000);
      const baseManhole = getLiveRate(liveRates, ['septic'], ['manholePrice', 'r_manhole'], 4500);
      const baseExc = getLiveRate(liveRates, ['septic'], ['excRate', 'r_exc'], 650);
      const baseRebar = getLiveRate(liveRates, ['septic'], ['rebarRate', 'r_rebar'], 9000);
      const baseLab = getLiveRate(liveRates, ['septic'], ['labourRate', 'r_labour'], 4500);
      const baseLining = getLiveRate(liveRates, ['septic'], ['soakLiningRate', 'r_soak_lining'], 2200);
      const baseSoakCover = getLiveRate(liveRates, ['septic'], ['soakCoverPrice', 'r_soak_cover'], 8000);

      const cementP = numPrice(prices, 'cementPrice', baseCement, f);
      const sandP = numPrice(prices, 'sandPrice', baseSand, f);
      const ballastP = numPrice(prices, 'ballastPrice', baseBallast, f);
      const waterP = numPrice(prices, 'waterproofPrice', baseWater, f);
      const pipeP = numPrice(prices, 'pipesPrice', basePipes, f);
      const manholeP = numPrice(prices, 'manholePrice', baseManhole, f);
      const excP = numPrice(prices, 'excRate', baseExc, f);
      const rebarP = numPrice(prices, 'rebarRate', baseRebar * m, f);
      const labP = numPrice(prices, 'labourRate', baseLab, f);
      const liningP = numPrice(prices, 'soakLiningRate', baseLining, f);
      const soakCoverP = numPrice(prices, 'soakCoverPrice', baseSoakCover, f);

      if (isBiodigester) {
        const bioChamberCost = roundKsh((115000 + Math.max(0, p - 6) * 8500) * f);
        const items: QuoteLineItem[] = [
          {
            description: `Prefab Biodigester Chamber, Bio-Media & Enzyme Starter (${p} users)`,
            quantity: '1',
            unit: 'kit',
            estimatedKsh: bioChamberCost,
            category: 'materials',
          },
          {
            description: '4-Inch Drainage PVC Pipes, Tees, Vent & Grease Trap',
            quantity: '1',
            unit: 'set',
            estimatedKsh: roundKsh(pipeP),
            category: 'materials',
          },
        ];
        if (manholes > 0) {
          items.push({
            description: 'Heavy-Duty Inspection Manhole Covers',
            quantity: `${manholes}`,
            unit: 'pcs',
            estimatedKsh: roundKsh(manholes * manholeP),
            category: 'materials',
          });
        }
        if (includeSoak) {
          items.push({
            description: `French Drain / Soak Pit Gravel & Lining (${pitD}m Ø × ${pitH}m)`,
            quantity: `${pitLiningArea}`,
            unit: 'm²',
            estimatedKsh: roundKsh(pitLiningArea * liningP * 0.65),
            category: 'materials',
          });
        }
        items.push({
          description: 'Biodigester Excavation, Bedding Concrete & Commissioning Labour',
          quantity: `${Number((totalExcVol * 0.55).toFixed(1))}`,
          unit: 'm³',
          estimatedKsh: roundKsh(totalExcVol * 0.55 * excP + 22000 * f),
          category: 'labour',
        });
        return items;
      }

      const items: QuoteLineItem[] = [
        {
          description: `Portland Cement (50 kg bags) for ${L}m × ${W}m × ${totalH.toFixed(1)}m ${sysType.toLowerCase()} (${p} users)`,
          quantity: `${cementBags}`,
          unit: 'bags',
          estimatedKsh: roundKsh(cementBags * cementP),
          category: 'materials',
        },
        {
          description: 'Clean River Sand for Tank Concrete & Plaster',
          quantity: `${sandT}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(sandT * sandP),
          category: 'materials',
        },
        {
          description: 'Crushed Ballast Aggregate',
          quantity: `${ballastT}`,
          unit: 'tonnes',
          estimatedKsh: roundKsh(ballastT * ballastP),
          category: 'materials',
        },
        {
          description: `Steel Reinforcement (~90 kg/m³) for ${concreteVol} m³ Concrete`,
          quantity: `${concreteVol}`,
          unit: 'm³ conc.',
          estimatedKsh: roundKsh(concreteVol * rebarP),
          category: 'materials',
        },
        {
          description: 'Waterproofing Additive & Tank Internal Render Allowance',
          quantity: '1',
          unit: 'lot',
          estimatedKsh: roundKsh(waterP),
          category: 'materials',
        },
        {
          description: 'Inlet/Outlet PVC Pipes, Tees, Baffles & Vent',
          quantity: '1',
          unit: 'set',
          estimatedKsh: roundKsh(pipeP),
          category: 'materials',
        },
      ];

      if (manholes > 0) {
        items.push({
          description: 'Heavy-Duty Inspection Manhole Covers',
          quantity: `${manholes}`,
          unit: 'pcs',
          estimatedKsh: roundKsh(manholes * manholeP),
          category: 'materials',
        });
      }

      if (includeSoak) {
        items.push(
          {
            description: `Soak Pit Honeycomb Stone/Block Lining (${pitD}m Ø × ${pitH}m deep)`,
            quantity: `${pitLiningArea}`,
            unit: 'm²',
            estimatedKsh: roundKsh(pitLiningArea * liningP),
            category: 'materials',
          },
          {
            description: 'Soak Pit Cover Slab, Gravel Filter Fill & Inspection Manhole',
            quantity: '1',
            unit: 'lot',
            estimatedKsh: roundKsh(soakCoverP),
            category: 'materials',
          }
        );
      }

      items.push(
        {
          description: 'Tank & Soak Pit Excavation & Cart-Away',
          quantity: `${totalExcVol}`,
          unit: 'm³',
          estimatedKsh: roundKsh(totalExcVol * excP),
          category: 'labour',
        },
        {
          description: 'Formwork, Concrete Mixing, Placing & Curing Labour',
          quantity: `${concreteVol}`,
          unit: 'm³ conc.',
          estimatedKsh: roundKsh(concreteVol * labP),
          category: 'labour',
        }
      );

      return items;
    },
  },
  {
    id: 'paint',
    category: 'structural',
    code: '05',
    name: 'House Painting',
    shortName: 'House Painting',
    formTitle: 'Kenyan Painting Cost Estimator',
    tagline: 'Wall area, opening deductions, ceilings, finish/primer coats, coverage, and prep labour.',
    unitLabel: 'm²',
    inputLabel: 'Wall area before openings (m²)',
    inputHelper: 'Measured gross wall surface. Typical value: 220 m²',
    defaultInput: 220,
    minInput: 15,
    maxInput: 5000,
    highlights: [
      'Gross walls minus opening deductions + ceiling & fascia',
      'Finish coats, primer coats & m²/L/coat spread rates',
      'Editable paint pack rates, labour/m²/coat & surface prep',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    paystackPriceKsh: 250,
    paystackUrl: PAYSTACK_URLS.tier250,
    specFields: [
      { id: 'openingsDeduct', label: 'Opening deductions (m²)', type: 'number', unit: 'm²', typicalValue: '25', placeholder: 'Typical: 25 m²', helper: 'Deduct windows/doors once only. Typical value: 25 m².', step: '1', min: 0, max: 1000 },
      { id: 'ceilingArea', label: 'Ceiling area (m²)', type: 'number', unit: 'm²', typicalValue: '120', placeholder: 'Typical: 120 m²', helper: 'Measured ceiling surface. Typical value: 120 m².', step: '1', min: 0, max: 2000 },
      { id: 'otherArea', label: 'Other paintable area (m²)', type: 'number', unit: 'm²', typicalValue: '0', placeholder: 'Typical: 0 m²', helper: 'Columns, fascia, etc. if not already counted.', step: '1', min: 0, max: 1000 },
      { id: 'finishCoats', label: 'Finish paint coats (coats)', type: 'number', unit: 'coats', typicalValue: '2', placeholder: 'Typical: 2 coats', helper: 'Follow paint manufacturer specification.', step: '1', min: 1, max: 4 },
      { id: 'primerCoats', label: 'Primer coats (coats)', type: 'number', unit: 'coats', typicalValue: '1', placeholder: 'Typical: 1 coat', helper: 'Follow substrate and product specification.', step: '1', min: 0, max: 2 },
      { id: 'finishCoverage', label: 'Finish paint coverage (m²/L/coat)', type: 'number', unit: 'm²/L', typicalValue: '10', placeholder: 'Typical: 10 m²/L/coat', helper: 'Use product data sheet and substrate condition.', step: '0.5', min: 4, max: 20 },
      { id: 'primerCoverage', label: 'Primer coverage (m²/L/coat)', type: 'number', unit: 'm²/L', typicalValue: '10', placeholder: 'Typical: 10 m²/L/coat', helper: 'Use product data sheet.', step: '0.5', min: 4, max: 20 },
      { id: 'wastage', label: 'Paint wastage (%)', type: 'number', unit: '%', typicalValue: '10', placeholder: 'Typical: 10%', helper: 'Enter as percentage, e.g. 10. Typical value: 10%.', step: '1', min: 0, max: 30 },
      {
        id: 'paintSystem',
        label: 'Paint system & texture finish',
        type: 'select',
        typicalValue: 'Standard Vinyl Emulsion + Matt',
        placeholder: 'Select paint finish system...',
        helper: 'Luxury Washable Silk (+28%), Exterior Ruff & Tuff Textured Coat (+40%).',
        options: [
          'Standard Vinyl Emulsion + Matt',
          'Luxury Washable Silk + Weatherguard',
          'Exterior Ruff & Tuff Textured Coat',
        ],
      },
      {
        id: 'applySkimming',
        label: 'Include full gypsum wall skimming?',
        type: 'select',
        typicalValue: 'No — Standard Spot Filling',
        placeholder: 'Select skimming prep...',
        helper: 'Adds 25kg wall skim coat bags (~18 m²/bag) and smoothing labour.',
        options: ['No — Standard Spot Filling', 'Yes — Gypsum Wall Skimming'],
      },
    ],
    priceFields: [
      { id: 'finishPrice', label: 'Price: Finish paint price (KSh/4L pack)', unit: 'KSh/pack', defaultPrice: 1900, helper: '4-litre reference pack (Current: 1,900 KSh/pack).' },
      { id: 'primerPrice', label: 'Price: Primer price (KSh/4L pack)', unit: 'KSh/pack', defaultPrice: 1500, helper: '4-litre reference pack (Current: 1,500 KSh/pack).' },
      { id: 'skimBagPrice', label: 'Price: Wall skim / gypsum plaster (KSh/25kg bag)', unit: 'KSh/bag', defaultPrice: 1400, helper: '25kg bag covers ~18 m² (Current: 1,400 KSh/bag).' },
      { id: 'labourRate', label: 'Price: Labour rate (KSh/m²/coat)', unit: 'KSh/m²/coat', defaultPrice: 70, helper: 'Includes routine prep & cutting-in (Current: 70 KSh/m²/coat).' },
      { id: 'prepAllowance', label: 'Price: Surface preparation allowance (KSh)', unit: 'KSh', defaultPrice: 5000, helper: 'Scraping, filling, sanding lump sum (Current: 5,000 KSh).' },
    ],
    buildItems: (wallGross, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const paintSys = specs.paintSystem || '';
      let m = tier === 'premium' ? 1.28 : 1.0;
      if (paintSys === 'Luxury Washable Silk + Weatherguard') m = Math.max(m, 1.28);
      else if (paintSys === 'Exterior Ruff & Tuff Textured Coat') m = 1.4;

      const doSkim = (specs.applySkimming || '').startsWith('Yes');
      const openings = numSpec(specs, 'openingsDeduct', 25, 0);
      const ceiling = numSpec(specs, 'ceilingArea', 120, 0);
      const other = numSpec(specs, 'otherArea', 0, 0);
      const finishCoats = numSpec(specs, 'finishCoats', 2, 1);
      const primerCoats = numSpec(specs, 'primerCoats', 1, 0);
      const finishCov = numSpec(specs, 'finishCoverage', 10, 1);
      const primerCov = numSpec(specs, 'primerCoverage', 10, 1);
      const wastage = pctSpec(specs, 'wastage', 10);

      const netArea = Math.max(10, wallGross - openings + ceiling + other);
      const finishLitres = (netArea * finishCoats * (1 + wastage)) / finishCov;
      const finishPacks = Math.max(1, Math.ceil(finishLitres / 4));
      const primerLitres = (netArea * primerCoats * (1 + wastage)) / primerCov;
      const primerPacks = primerCoats > 0 ? Math.max(1, Math.ceil(primerLitres / 4)) : 0;
      const skimBags = doSkim ? Math.max(1, Math.ceil(netArea / 18)) : 0;

      const baseFinish = getLiveRate(liveRates, ['paint', 'painting'], ['finishPrice', 'r_finish'], 1900);
      const basePrimer = getLiveRate(liveRates, ['paint', 'painting'], ['primerPrice', 'r_primer'], 1500);
      const baseSkim = getLiveRate(liveRates, ['paint', 'painting'], ['skimBagPrice', 'r_skim_bag'], 1400);
      const baseLabour = getLiveRate(liveRates, ['paint', 'painting'], ['labourRate', 'r_labour'], 70);
      const basePrep = getLiveRate(liveRates, ['paint', 'painting'], ['prepAllowance', 'r_prep'], 5000);

      const finishP = numPrice(prices, 'finishPrice', baseFinish * m, f);
      const primerP = numPrice(prices, 'primerPrice', basePrimer, f);
      const skimP = numPrice(prices, 'skimBagPrice', baseSkim, f);
      const labRate = numPrice(prices, 'labourRate', baseLabour * (tier === 'premium' ? 1.15 : 1), f);
      const prepAllow = numPrice(prices, 'prepAllowance', basePrep, f);

      const totalCoatsArea = netArea * (finishCoats + primerCoats);
      const finishLabel =
        paintSys || (tier === 'premium' ? 'Washable Silk / Weatherguard' : 'Vinyl Emulsion');

      const items: QuoteLineItem[] = [];
      if (doSkim && skimBags > 0) {
        items.push({
          description: 'Interior Gypsum Skim Coat Plaster (25kg bags, ~18 m²/bag)',
          quantity: `${skimBags}`,
          unit: 'bags',
          estimatedKsh: roundKsh(skimBags * skimP),
          category: 'materials',
        });
      }
      if (primerPacks > 0) {
        items.push({
          description: `Alkali Primer / Undercoat (${primerCoats} coat @ ${primerCov} m²/L, 4L packs)`,
          quantity: `${primerPacks}`,
          unit: 'packs',
          estimatedKsh: roundKsh(primerPacks * primerP),
          category: 'materials',
        });
      }
      items.push(
        {
          description: `${finishLabel} Finish Paint (${finishCoats} coats @ ${finishCov} m²/L, 4L packs)`,
          quantity: `${finishPacks}`,
          unit: 'packs',
          estimatedKsh: roundKsh(finishPacks * finishP),
          category: 'materials',
        },
        {
          description: doSkim
            ? 'Wall Skimming, Sanding & Surface Preparation Labour'
            : 'Surface Preparation Allowance (Scraping, Gypsum Filling & Sanding)',
          quantity: '1',
          unit: 'lot',
          estimatedKsh: roundKsh(prepAllow + (doSkim ? netArea * 85 * f : 0)),
          category: 'labour',
        },
        {
          description: `Painting Application Labour (${netArea} m² × ${finishCoats + primerCoats} total coats)`,
          quantity: `${Math.round(totalCoatsArea)}`,
          unit: 'm²·coats',
          estimatedKsh: roundKsh(totalCoatsArea * labRate),
          category: 'labour',
        }
      );

      return items;
    },
  },
  {
    id: 'openings',
    category: 'structural',
    code: '06',
    name: 'Windows & Doors',
    shortName: 'Windows & Doors',
    formTitle: 'Window & Door / Openings Estimator',
    tagline: 'Standard, large & vent windows, security/interior/patio doors, and burglar grilles.',
    unitLabel: 'std windows',
    inputLabel: 'Standard windows count (approx. 1.5m × 1.2m)',
    inputHelper: 'Typical bedroom/kitchen casement or sliding window. Typical value: 6 windows',
    defaultInput: 6,
    minInput: 0,
    maxInput: 100,
    highlights: [
      'Mild Steel, Powder-Coated Aluminium & uPVC Double-Glazed frames',
      'Flush Pine vs Solid Mahogany doors + patio sliders',
      'Mild-steel burglar grilles & 7 editable supply-and-fit rates',
    ],
    image: '/assets/aistudio/buildsmart-new-05-steel-workers_31f8e591.jpg',
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.tier350,
    specFields: [
      { id: 'largeWindows', label: 'Large / living room windows count (approx. 2.4m × 1.5m)', type: 'number', unit: 'windows', typicalValue: '2', placeholder: 'Typical: 2 windows', helper: 'Wide lounge or dining picture/sliding window.', step: '1', min: 0, max: 50 },
      { id: 'ventWindows', label: 'Bathroom / toilet vent windows count (approx. 0.6m × 0.6m)', type: 'number', unit: 'windows', typicalValue: '2', placeholder: 'Typical: 2 windows', helper: 'Small frosted/louvered washroom vent.', step: '1', min: 0, max: 50 },
      { id: 'securityDoors', label: 'Exterior / security doors count', type: 'number', unit: 'doors', typicalValue: '2', placeholder: 'Typical: 2 doors', helper: 'Heavy-duty steel security or solid mahogany main/kitchen door.', step: '1', min: 0, max: 30 },
      { id: 'interiorDoors', label: 'Interior flush / panel doors count', type: 'number', unit: 'doors', typicalValue: '5', placeholder: 'Typical: 5 doors', helper: 'Standard bedroom and washroom internal doors with frames.', step: '1', min: 0, max: 60 },
      { id: 'patioDoors', label: 'Sliding / folding patio glass doors count (approx. 2.4m × 2.1m)', type: 'number', unit: 'doors', typicalValue: '0', placeholder: 'Typical: 0 doors', helper: 'Optional veranda/balcony aluminum glass slider.', step: '1', min: 0, max: 20 },
      {
        id: 'frameMaterial',
        label: 'Window frame material & glazing',
        type: 'select',
        typicalValue: 'Mild Steel Casement',
        placeholder: 'Select window frame material...',
        helper: 'Mild Steel (base), Heavy Burglar Steel (+20%), Powder-Coated Aluminium (+42%), uPVC Double-Glazed (+65%).',
        options: [
          'Mild Steel Casement',
          'Heavy Burglar-Proof Steel',
          'Powder-Coated Aluminium',
          'uPVC Double-Glazed',
        ],
      },
      {
        id: 'doorGrade',
        label: 'Interior & exterior door specification',
        type: 'select',
        typicalValue: 'Flush / Pine Internal + Steel Ext.',
        placeholder: 'Select door grade...',
        helper: 'Flush/Pine (base) vs Solid Mahogany / Hardwood Panel Doors (+65% internal, +30% ext.).',
        options: [
          'Flush / Pine Internal + Steel Ext.',
          'Solid Mahogany / Hardwood Panel Doors',
        ],
      },
      { id: 'burglarGrilles', label: 'Include burglar proofing / security grilles?', type: 'select', typicalValue: 'Yes', placeholder: 'Select Yes or No (Typical: Yes)...', helper: 'Mild-steel square/round bar burglar grilles for windows.', options: ['Yes', 'No'] },
    ],
    priceFields: [
      { id: 'stdWinPrice', label: 'Price: Standard window rate (supply & fit) (KSh/window)', unit: 'KSh/win', defaultPrice: 18500, helper: 'Frame, glass, lockset & fixing (Current: 18,500 KSh).' },
      { id: 'largeWinPrice', label: 'Price: Large window rate (supply & fit) (KSh/window)', unit: 'KSh/win', defaultPrice: 34000, helper: 'Frame, glass, lockset & fixing (Current: 34,000 KSh).' },
      { id: 'ventWinPrice', label: 'Price: Bathroom vent window rate (KSh/window)', unit: 'KSh/win', defaultPrice: 6500, helper: 'Frosted glass & fixing (Current: 6,500 KSh).' },
      { id: 'secDoorPrice', label: 'Price: Exterior security door rate (KSh/door)', unit: 'KSh/door', defaultPrice: 32000, helper: 'Heavy frame, hinges & security lock (Current: 32,000 KSh).' },
      { id: 'intDoorPrice', label: 'Price: Interior door + frame rate (KSh/door)', unit: 'KSh/door', defaultPrice: 14500, helper: 'Door leaf, frame, architrave & lock (Current: 14,500 KSh).' },
      { id: 'patioDoorPrice', label: 'Price: Sliding patio glass door rate (KSh/door)', unit: 'KSh/door', defaultPrice: 68000, helper: 'Aluminum track, toughened glass & rollers (Current: 68,000 KSh).' },
      { id: 'grillePrice', label: 'Price: Burglar grille rate per window (KSh/window)', unit: 'KSh/win', defaultPrice: 5500, helper: 'Mild-steel burglar bar with red-oxide primer (Current: 5,500 KSh).' },
    ],
    buildItems: (stdWinInput, tier, f, specs = {}, prices = {}, liveRates = null) => {
      const m = tier === 'premium' ? 1.25 : 1.0;
      const frameMat = specs.frameMaterial || 'Mild Steel Casement';
      const winMatMul =
        frameMat === 'Heavy Burglar-Proof Steel'
          ? 1.2
          : frameMat === 'Powder-Coated Aluminium'
          ? 1.42
          : frameMat === 'uPVC Double-Glazed'
          ? 1.65
          : 1.0;

      const doorGradeOpt = specs.doorGrade || 'Flush / Pine Internal + Steel Ext.';
      const isMahogany = doorGradeOpt.startsWith('Solid Mahogany');
      const intDoorMul = isMahogany ? 1.65 : 1.0;
      const secDoorMul = isMahogany ? 1.3 : 1.0;

      const stdWin = Math.max(0, Math.round(stdWinInput));
      const largeWin = numSpec(specs, 'largeWindows', 2, 0);
      const ventWin = numSpec(specs, 'ventWindows', 2, 0);
      const secDoors = numSpec(specs, 'securityDoors', 2, 0);
      const intDoors = numSpec(specs, 'interiorDoors', 5, 0);
      const patioDoors = numSpec(specs, 'patioDoors', 0, 0);
      const includeGrilles = (specs.burglarGrilles || 'Yes') !== 'No';

      const baseStd = getLiveRate(liveRates, ['openings'], ['stdWinPrice', 'r_std_win'], 18500);
      const baseLarge = getLiveRate(liveRates, ['openings'], ['largeWinPrice', 'r_large_win'], 34000);
      const baseVent = getLiveRate(liveRates, ['openings'], ['ventWinPrice', 'r_vent_win'], 6500);
      const baseSec = getLiveRate(liveRates, ['openings'], ['secDoorPrice', 'r_sec_door'], 32000);
      const baseInt = getLiveRate(liveRates, ['openings'], ['intDoorPrice', 'r_int_door'], 14500);
      const basePatio = getLiveRate(liveRates, ['openings'], ['patioDoorPrice', 'r_patio_door'], 68000);
      const baseGrille = getLiveRate(liveRates, ['openings'], ['grillePrice', 'r_grille'], 5500);

      const stdP = numPrice(prices, 'stdWinPrice', baseStd * m * winMatMul, f);
      const largeP = numPrice(prices, 'largeWinPrice', baseLarge * m * winMatMul, f);
      const ventP = numPrice(prices, 'ventWinPrice', baseVent * m * winMatMul, f);
      const secP = numPrice(prices, 'secDoorPrice', baseSec * m * secDoorMul, f);
      const intP = numPrice(prices, 'intDoorPrice', baseInt * m * intDoorMul, f);
      const patioP = numPrice(prices, 'patioDoorPrice', basePatio * m, f);
      const grilleP = numPrice(prices, 'grillePrice', baseGrille, f);

      const items: QuoteLineItem[] = [];
      if (stdWin > 0) {
        items.push({
          description: `Standard Windows (~1.5m × 1.2m · ${frameMat}, Supply & Fit)`,
          quantity: `${stdWin}`,
          unit: 'windows',
          estimatedKsh: roundKsh(stdWin * stdP),
          category: 'materials',
        });
      }
      if (largeWin > 0) {
        items.push({
          description: `Large / Lounge Windows (~2.4m × 1.5m · ${frameMat}, Supply & Fit)`,
          quantity: `${largeWin}`,
          unit: 'windows',
          estimatedKsh: roundKsh(largeWin * largeP),
          category: 'materials',
        });
      }
      if (ventWin > 0) {
        items.push({
          description: `Bathroom / Toilet Vent Windows (~0.6m × 0.6m · ${frameMat})`,
          quantity: `${ventWin}`,
          unit: 'windows',
          estimatedKsh: roundKsh(ventWin * ventP),
          category: 'materials',
        });
      }
      if (secDoors > 0) {
        items.push({
          description: `Exterior Heavy-Duty Security Doors (${isMahogany ? 'Solid Hardwood' : 'Steel Security'}, Frame & Lockset)`,
          quantity: `${secDoors}`,
          unit: 'doors',
          estimatedKsh: roundKsh(secDoors * secP),
          category: 'materials',
        });
      }
      if (intDoors > 0) {
        items.push({
          description: `${isMahogany ? 'Solid Mahogany Panel' : 'Interior Flush / Pine'} Doors with Frames & Locks`,
          quantity: `${intDoors}`,
          unit: 'doors',
          estimatedKsh: roundKsh(intDoors * intP),
          category: 'materials',
        });
      }
      if (patioDoors > 0) {
        items.push({
          description: 'Sliding / Folding Patio Glass Doors (~2.4m × 2.1m, Toughened Glass)',
          quantity: `${patioDoors}`,
          unit: 'doors',
          estimatedKsh: roundKsh(patioDoors * patioP),
          category: 'materials',
        });
      }

      const grilleCount = includeGrilles ? stdWin + largeWin + ventWin : 0;
      if (grilleCount > 0) {
        items.push({
          description: 'Fabricated Mild-Steel Window Burglar Grilles (Red-Oxide Primed)',
          quantity: `${grilleCount}`,
          unit: 'windows',
          estimatedKsh: roundKsh(grilleCount * grilleP),
          category: 'labour',
        });
      }

      return items;
    },
  },
  {
    id: 'house',
    category: 'structural',
    code: '07',
    name: 'Full House Construction',
    shortName: 'Full House Construction',
    formTitle: 'Kenyan House Construction Estimator',
    tagline: '7 elemental phases from substructure to finishes plus contingency, fees, and VAT.',
    unitLabel: 'm²',
    inputLabel: 'Total gross floor area (m²)',
    inputHelper: 'Enter total floor area across all floors, not footprint only. Typical value: 150 m²',
    defaultInput: 150,
    minInput: 30,
    maxInput: 3000,
    highlights: [
      'Basic, Standard & High finish levels + spec factor',
      'Substructure, walling, roof, MEP, finishes & external works',
      'Contingency %, professional fees % & VAT % allowances',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    paystackPriceKsh: 1000,
    paystackUrl: PAYSTACK_URLS.tier1000,
    specFields: [
      {
        id: 'finishLevel',
        label: 'Finish level',
        type: 'select',
        typicalValue: 'Standard (Modern residential)',
        placeholder: 'Select finish level...',
        helper: 'Select target construction quality level.',
        options: [
          'Basic (Economy finishes)',
          'Standard (Modern residential)',
          'High (Luxury / executive finishes)',
        ],
      },
      {
        id: 'specFactor',
        label: 'Specification factor (factor)',
        type: 'number',
        unit: 'factor',
        typicalValue: '1',
        placeholder: 'Typical: 1.00 factor',
        helper: 'Editable comparison factor; use 1.00 unless supported by a cost plan.',
        step: '0.05',
        min: 0.6,
        max: 2.5,
      },
      {
        id: 'contingencyPct',
        label: 'Contingency allowance (%)',
        type: 'number',
        unit: '%',
        typicalValue: '10',
        placeholder: 'e.g. 10%',
        helper: 'Enter as a percentage, e.g. 10 (or 0 if omitted).',
        step: '1',
        min: 0,
        max: 30,
      },
      {
        id: 'feesPct',
        label: 'Professional fees allowance (%)',
        type: 'number',
        unit: '%',
        typicalValue: '10',
        placeholder: 'e.g. 10%',
        helper: 'Architect, QS & structural engineer allowance (%).',
        step: '1',
        min: 0,
        max: 25,
      },
      {
        id: 'vatPct',
        label: 'VAT allowance (%)',
        type: 'number',
        unit: '%',
        typicalValue: '0',
        placeholder: 'e.g. 0% or 16%',
        helper: 'Enter as a percentage if applicable to contracted elements.',
        step: '1',
        min: 0,
        max: 20,
      },
    ],
    priceFields: [
      { id: 'substructureRate', label: 'Price: Substructure rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 7000, helper: 'Current: 7,000 KSh/m².' },
      { id: 'wallingRate', label: 'Price: Frame & walling rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 13000, helper: 'Current: 13,000 KSh/m².' },
      { id: 'roofingRate', label: 'Price: Roofing rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 5000, helper: 'Current: 5,000 KSh/m².' },
      { id: 'openingsRate', label: 'Price: Doors & windows rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 4500, helper: 'Current: 4,500 KSh/m².' },
      { id: 'mepRate', label: 'Price: Electrical & plumbing rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 5500, helper: 'Current: 5,500 KSh/m².' },
      { id: 'finishesRate', label: 'Price: Finishes rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 9500, helper: 'Current: 9,500 KSh/m².' },
      { id: 'externalRate', label: 'Price: External works rate (KSh/m²)', unit: 'KSh/m²', defaultPrice: 3500, helper: 'Current: 3,500 KSh/m².' },
    ],
    buildItems: (area, tier, f, specs = {}, prices = {}, liveRates = null) => {
      let levelMul = tier === 'premium' ? 1.22 : 1.0;
      if (specs.finishLevel === 'Basic (Economy finishes)') levelMul = 0.85;
      else if (specs.finishLevel === 'High (Luxury / executive finishes)') levelMul = 1.28;

      const specFactor = numSpec(specs, 'specFactor', 1, 0.5);
      const mult = levelMul * specFactor;

      const baseSub = getLiveRate(liveRates, ['house', 'full_house'], ['substructureRate', 'r_substructure'], 7000);
      const baseWall = getLiveRate(liveRates, ['house', 'full_house'], ['wallingRate', 'r_walling'], 13000);
      const baseRoof = getLiveRate(liveRates, ['house', 'full_house'], ['roofingRate', 'r_roofing'], 5000);
      const baseOpen = getLiveRate(liveRates, ['house', 'full_house'], ['openingsRate', 'r_openings'], 4500);
      const baseMep = getLiveRate(liveRates, ['house', 'full_house'], ['mepRate', 'r_mep'], 5500);
      const baseFin = getLiveRate(liveRates, ['house', 'full_house'], ['finishesRate', 'r_finishes'], 9500);
      const baseExt = getLiveRate(liveRates, ['house', 'full_house'], ['externalRate', 'r_external'], 3500);

      const rSub = numPrice(prices, 'substructureRate', baseSub * mult, f);
      const rWall = numPrice(prices, 'wallingRate', baseWall * mult, f);
      const rRoof = numPrice(prices, 'roofingRate', baseRoof * mult, f);
      const rOpen = numPrice(prices, 'openingsRate', baseOpen * mult, f);
      const rMep = numPrice(prices, 'mepRate', baseMep * mult, f);
      const rFin = numPrice(prices, 'finishesRate', baseFin * mult, f);
      const rExt = numPrice(prices, 'externalRate', baseExt * mult, f);

      const subTot = roundKsh(area * rSub);
      const wallTot = roundKsh(area * rWall);
      const roofTot = roundKsh(area * rRoof);
      const openTot = roundKsh(area * rOpen);
      const mepTot = roundKsh(area * rMep);
      const finTot = roundKsh(area * rFin);
      const extTot = roundKsh(area * rExt);

      const netConstruction = subTot + wallTot + roofTot + openTot + mepTot + finTot + extTot;
      const contPct = pctSpec(specs, 'contingencyPct', 10);
      const feePct = pctSpec(specs, 'feesPct', 10);
      const vatPct = pctSpec(specs, 'vatPct', 0);

      const items: QuoteLineItem[] = [
        { description: 'Element 1: Substructure & Foundation', quantity: `${area}`, unit: 'm²', estimatedKsh: subTot, category: 'materials' },
        { description: 'Element 2: Structural Frame & Walling', quantity: `${area}`, unit: 'm²', estimatedKsh: wallTot, category: 'materials' },
        { description: 'Element 3: Roofing & Rainwater Goods', quantity: `${area}`, unit: 'm²', estimatedKsh: roofTot, category: 'materials' },
        { description: 'Element 4: Doors & Windows Schedule', quantity: `${area}`, unit: 'm²', estimatedKsh: openTot, category: 'materials' },
        { description: 'Element 5: Electrical & Plumbing Services (MEP)', quantity: `${area}`, unit: 'm²', estimatedKsh: mepTot, category: 'labour' },
        { description: `Element 6: Interior & Exterior Finishes (${specs.finishLevel || tier})`, quantity: `${area}`, unit: 'm²', estimatedKsh: finTot, category: 'materials' },
        { description: 'Element 7: External Works & Site Drainage', quantity: `${area}`, unit: 'm²', estimatedKsh: extTot, category: 'labour' },
      ];

      if (contPct > 0) {
        items.push({
          description: `Contingency Allowance (${Math.round(contPct * 100)}%)`,
          quantity: `${Math.round(contPct * 100)}%`,
          unit: 'of build',
          estimatedKsh: roundKsh(netConstruction * contPct),
          category: 'labour',
        });
      }
      if (feePct > 0) {
        items.push({
          description: `Professional Fees Allowance (${Math.round(feePct * 100)}%)`,
          quantity: `${Math.round(feePct * 100)}%`,
          unit: 'of build',
          estimatedKsh: roundKsh(netConstruction * feePct),
          category: 'labour',
        });
      }
      if (vatPct > 0) {
        items.push({
          description: `VAT Allowance (${Math.round(vatPct * 100)}%)`,
          quantity: `${Math.round(vatPct * 100)}%`,
          unit: 'of build',
          estimatedKsh: roundKsh(netConstruction * vatPct),
          category: 'labour',
        });
      }

      return items;
    },
  },
  // --- INTERIOR & FIT-OUT SUITE (5 CALCULATORS: FORMS 08–12) ---
  {
    id: 'gypsum_ceiling',
    category: 'interior',
    code: '08',
    name: 'Gypsum Ceiling & LED Lighting',
    shortName: 'Gypsum Ceiling & LED',
    formTitle: 'Kenyan Gypsum Ceiling & LED Estimator',
    tagline: '9mm gypsum boards, galvanized channels, cornice, LED strips, downlights & skimming.',
    unitLabel: 'm²',
    inputLabel: 'Ceiling area (m²)',
    inputHelper: 'Measured room ceiling area. Typical value: 24 m²',
    defaultInput: 24,
    minInput: 4,
    maxInput: 2000,
    paystackPriceKsh: 500,
    paystackUrl: PAYSTACK_URLS.interior500,
    highlights: [
      'Flat, Center Island Drop & Step/Cove Tray + LED profiles',
      'Standard 9mm vs Moisture-Resistant Green Board + recessed downlights',
      '7 editable Kenyan gypsum yard & fundi labour rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    specFields: [
      {
        id: 'ceilingStyle',
        label: 'Ceiling Style',
        type: 'select',
        typicalValue: 'Flat Ceiling',
        placeholder: 'Select ceiling style...',
        helper: 'Center Island Drop adds 15% framing/board factor; Step/Cove Tray + LED adds 25%.',
        options: ['Flat Ceiling', 'Center Island Drop', 'Step / Cove Tray + LED'],
      },
      {
        id: 'interiorFinishTier',
        label: 'Finish Tier',
        type: 'select',
        typicalValue: 'Standard Local Finish',
        placeholder: 'Select finish tier...',
        helper: 'Executive Finish applies 1.35× moisture-resistant / designer board spec.',
        options: ['Standard Local Finish', 'Executive Finish'],
      },
      {
        id: 'acousticSpec',
        label: 'Board moisture / acoustic spec',
        type: 'select',
        typicalValue: 'Standard 9mm Gypsum Board',
        placeholder: 'Select board type...',
        helper: 'Use Moisture-Resistant Green Board for kitchens, balconies & bathrooms (+22%).',
        options: ['Standard 9mm Gypsum Board', 'Moisture-Resistant Green Board (Bath/Kitchen)'],
      },
      {
        id: 'roomPerimeter',
        label: 'Cornice / shadow-gap perimeter (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '22',
        placeholder: 'Typical: 22 m (enter 0 if none)',
        helper: 'Measured wall perimeter for gypsum cornice or shadow-gap bead.',
        step: '1',
        min: 0,
        max: 500,
      },
      {
        id: 'downlightsCount',
        label: 'Recessed LED downlights (pcs)',
        type: 'number',
        unit: 'pcs',
        typicalValue: '8',
        placeholder: 'Typical: 8 pcs (enter 0 if none)',
        helper: '9W–12W warm/cool recessed ceiling downlights + wiring.',
        step: '1',
        min: 0,
        max: 200,
      },
      {
        id: 'includeSkimming',
        label: 'Include ceiling skimming & sanding?',
        type: 'select',
        typicalValue: 'Yes — Full Gypsum Skim & Sanding',
        placeholder: 'Select skimming prep...',
        helper: 'Adds extra filler & smooth prep before primer.',
        options: ['Yes — Full Gypsum Skim & Sanding', 'No — Board & Joint Tape Only'],
      },
    ],
    priceFields: [
      { id: 'boardRate', label: 'Price: 9mm Gypsum board 8×4 (KSh/board)', unit: 'KSh/board', defaultPrice: 1150, helper: 'Standard 8ft × 4ft sheet (Current: 1,150 KSh/board).' },
      { id: 'channelRate', label: 'Price: Galvanized channel/stud 3m (KSh/length)', unit: 'KSh/length', defaultPrice: 360, helper: '3m galvanized framing channel (Current: 360 KSh/length).' },
      { id: 'fillerRate', label: 'Price: Gypsum filler 25kg + screws/tape (KSh/set)', unit: 'KSh/set', defaultPrice: 2100, helper: 'Covers ~45 m² ceiling (Current: 2,100 KSh/set).' },
      { id: 'ledRate', label: 'Price: Warm LED cove strip 5m + driver (KSh/kit)', unit: 'KSh/kit', defaultPrice: 1400, helper: '5m roll + power driver (Current: 1,400 KSh/kit).' },
      { id: 'downlightRate', label: 'Price: Recessed LED downlight (KSh/pc)', unit: 'KSh/pc', defaultPrice: 650, helper: '9W/12W fixture & driver (Current: 650 KSh/pc).' },
      { id: 'corniceRate', label: 'Price: Gypsum cornice / shadow-gap bead (KSh/m)', unit: 'KSh/m', defaultPrice: 220, helper: 'Supplied per linear m (Current: 220 KSh/m).' },
      { id: 'labourRate', label: 'Price: Gypsum fundi labour (KSh/m²)', unit: 'KSh/m²', defaultPrice: 450, helper: 'Leave blank for standard 32% of materials, or enter KSh/m².' },
    ],
    buildItems: (area, tier, _f, specs = {}, prices = {}, liveRates = null) => {
      const styleLabel = specs.ceilingStyle || 'Flat Ceiling';
      const styleMult =
        styleLabel === 'Step / Cove Tray + LED'
          ? 1.25
          : styleLabel === 'Center Island Drop'
          ? 1.15
          : 1.0;

      const finishLabel = specs.interiorFinishTier;
      const tierMult =
        finishLabel === 'Executive Finish' || (!finishLabel && tier === 'premium')
          ? 1.35
          : 1.0;

      const acousticSpec = specs.acousticSpec || 'Standard 9mm Gypsum Board';
      const moistureMult = acousticSpec.startsWith('Moisture-Resistant') ? 1.22 : 1.0;

      const perimeter = numSpec(specs, 'roomPerimeter', Math.round(Math.sqrt(area) * 4.2), 0);
      const downlights = Math.max(0, Math.round(numSpec(specs, 'downlightsCount', Math.max(4, Math.round(area / 3)), 0)));
      const includeSkim = (specs.includeSkimming || 'Yes — Full Gypsum Skim & Sanding').startsWith('Yes');

      const rBoardBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_board', 'boardRate'], 1150);
      const rChannelBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_channel', 'channelRate'], 360);
      const rFillerBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_filler', 'fillerRate'], 2100);
      const rLedBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_led', 'ledRate'], 1400);
      const rDownlightBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_downlight', 'downlightRate'], 650);
      const rCorniceBase = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['r_cornice', 'corniceRate'], 220);
      const rawLabourPct = getLiveRate(liveRates, ['gypsum_ceiling', 'gypsum'], ['labour_pct', 'r_labour_pct'], 0.32, true);
      const labourPct = rawLabourPct > 1 ? rawLabourPct / 100 : rawLabourPct;

      const rBoard = numPrice(prices, 'boardRate', rBoardBase * tierMult * moistureMult, 1.0);
      const rChannel = numPrice(prices, 'channelRate', rChannelBase, 1.0);
      const rFiller = numPrice(prices, 'fillerRate', rFillerBase, 1.0);
      const rLed = numPrice(prices, 'ledRate', rLedBase, 1.0);
      const rDownlight = numPrice(prices, 'downlightRate', rDownlightBase, 1.0);
      const rCornice = numPrice(prices, 'corniceRate', rCorniceBase, 1.0);

      const boards = Math.ceil((area / 2.88) * 1.1 * styleMult);
      const boardsCost = roundKsh(boards * rBoard);

      const channels = Math.ceil(area * 1.15 * styleMult);
      const channelsCost = roundKsh(channels * rChannel);

      const fillerSets = Math.ceil((area / 45) * (includeSkim ? 1.35 : 1.0));
      const fillerCost = roundKsh(fillerSets * rFiller);

      const ledKits = styleMult > 1.0 ? Math.ceil(area / 5) : 0;
      const ledCost = roundKsh(ledKits * rLed);

      const downlightsCost = downlights > 0 ? roundKsh(downlights * rDownlight) : 0;
      const corniceCost = perimeter > 0 ? roundKsh(perimeter * rCornice) : 0;

      const materialsTotal = boardsCost + channelsCost + fillerCost + ledCost + downlightsCost + corniceCost;
      const customLabRate = prices?.labourRate?.trim() ? Number(prices.labourRate) : NaN;
      const labourCost =
        Number.isFinite(customLabRate) && customLabRate >= 0
          ? roundKsh(area * customLabRate)
          : roundKsh(materialsTotal * labourPct);

      const items: QuoteLineItem[] = [
        {
          description: `${acousticSpec} (8ft × 4ft, +10% wastage)`,
          quantity: `${boards}`,
          unit: 'boards',
          estimatedKsh: boardsCost,
          category: 'materials',
        },
        {
          description: 'Galvanized Channels & Studs (3m)',
          quantity: `${channels}`,
          unit: 'lengths',
          estimatedKsh: channelsCost,
          category: 'materials',
        },
        {
          description: includeSkim
            ? 'Gypsum Filler (25kg), Full Skim, Screws & Joint Tape'
            : 'Gypsum Joint Filler (25kg), Screws & Tape',
          quantity: `${fillerSets}`,
          unit: 'sets',
          estimatedKsh: fillerCost,
          category: 'materials',
        },
      ];

      if (perimeter > 0) {
        items.push({
          description: 'Gypsum Cornice / Shadow-Gap Perimeter Bead',
          quantity: `${perimeter}`,
          unit: 'm',
          estimatedKsh: corniceCost,
          category: 'materials',
        });
      }

      if (ledKits > 0) {
        items.push({
          description: 'Warm LED Strip Rolls (5m) & Cove Drivers',
          quantity: `${ledKits}`,
          unit: 'kits',
          estimatedKsh: ledCost,
          category: 'materials',
        });
      }

      if (downlights > 0) {
        items.push({
          description: 'Recessed LED Ceiling Downlights (9W–12W)',
          quantity: `${downlights}`,
          unit: 'pcs',
          estimatedKsh: downlightsCost,
          category: 'materials',
        });
      }

      items.push({
        description: Number.isFinite(customLabRate) && customLabRate >= 0
          ? `Gypsum Ceiling & Lighting Fundi Labour (@ KSh ${customLabRate}/m²)`
          : `Gypsum Ceiling & Lighting Fundi Labour (${Math.round(labourPct * 100)}% of materials)`,
        quantity: `${area}`,
        unit: 'm²',
        estimatedKsh: labourCost,
        category: 'labour',
      });

      return items;
    },
  },
  {
    id: 'kitchen_cabinets',
    category: 'interior',
    code: '09',
    name: 'Kitchen Cabinets & Countertop',
    shortName: 'Kitchen Cabinets',
    formTitle: 'Kenyan Kitchen Cabinets & Countertop Estimator',
    tagline: '18mm boards, tall pantry towers, island, granite/quartz worktop, splashback & sink mixer.',
    unitLabel: 'm',
    inputLabel: 'Total linear metres (m)',
    inputHelper: 'Measured run of cabinetry. Typical value: 4.5 m',
    defaultInput: 4.5,
    minInput: 1,
    maxInput: 60,
    paystackPriceKsh: 750,
    paystackUrl: PAYSTACK_URLS.interior750,
    highlights: [
      'Straight, L-Shape, U-Shape + island & tall pantry tower',
      'Melamine MDF, Marine Waterproof & High-Gloss Acrylic + Granite/Quartz',
      '7 editable Kenyan cabinetry, stone, splashback & sink rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    specFields: [
      {
        id: 'kitchenLayout',
        label: 'Kitchen Layout Helper',
        type: 'select',
        typicalValue: 'L-Shape',
        placeholder: 'Select layout...',
        helper: 'Quick shape guide (Straight ~3.0m, L-Shape ~4.5m, U-Shape ~6.5m).',
        options: ['Straight Wall', 'L-Shape', 'U-Shape'],
      },
      {
        id: 'boardFinish',
        label: 'Board Finish',
        type: 'select',
        typicalValue: 'Melamine MDF (18mm)',
        placeholder: 'Select board finish...',
        helper: 'Melamine MDF (KSh 4,000), Marine Waterproof (KSh 5,500), High-Gloss Acrylic (KSh 6,500).',
        options: ['Melamine MDF (18mm)', 'Marine Waterproof Board', 'High-Gloss Acrylic'],
      },
      {
        id: 'countertopSlab',
        label: 'Countertop Slab',
        type: 'select',
        typicalValue: 'Natural Granite',
        placeholder: 'Select countertop slab...',
        helper: 'Natural Granite (KSh 8,000/m), Engineered Quartz (KSh 13,000/m), or No Countertop.',
        options: ['Natural Granite', 'Engineered Quartz', 'No Countertop'],
      },
      {
        id: 'islandLength',
        label: 'Kitchen island / breakfast bar length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '0',
        placeholder: 'Typical: 0 m (or e.g. 1.8 m)',
        helper: 'Optional freestanding island cabinetry & stone overhang.',
        step: '0.1',
        min: 0,
        max: 12,
      },
      {
        id: 'tallPantryUnits',
        label: 'Tall oven / pantry tower cabinets (units)',
        type: 'number',
        unit: 'units',
        typicalValue: '1',
        placeholder: 'Typical: 1 unit',
        helper: 'Full-height 600mm floor-to-ceiling oven/pantry unit (+2 boards each).',
        step: '1',
        min: 0,
        max: 10,
      },
      {
        id: 'backsplashArea',
        label: 'Tile / subway splashback area (m²)',
        type: 'number',
        unit: 'm²',
        typicalValue: '3.5',
        placeholder: 'Typical: 3.5 m² (0 if none)',
        helper: 'Ceramic/porcelain backsplash between lower and upper cabinets.',
        step: '0.5',
        min: 0,
        max: 40,
      },
      {
        id: 'includeSinkMixers',
        label: 'Include double-bowl sink & pull-out mixer?',
        type: 'select',
        typicalValue: 'Yes — Double-Bowl Stainless Sink & Pull-Out Mixer',
        placeholder: 'Select sink inclusion...',
        helper: 'Adds brushed stainless undermount/inset double sink + flexible mixer tap.',
        options: ['Yes — Double-Bowl Stainless Sink & Pull-Out Mixer', 'No — Cabinetry Only'],
      },
    ],
    priceFields: [
      { id: 'mdfBoardRate', label: 'Price: 18mm Cabinet board 8×4 (KSh/board)', unit: 'KSh/board', defaultPrice: 4000, helper: 'Melamine 4,000 · Marine 5,500 · Acrylic 6,500 KSh/board.' },
      { id: 'backingRate', label: 'Price: Backing board & PVC edging (KSh/set)', unit: 'KSh/set', defaultPrice: 2200, helper: '8×4 backing board + PVC edge roll (Current: 2,200 KSh/set).' },
      { id: 'hingeRate', label: 'Price: Soft-close hinge/runner set (KSh/set)', unit: 'KSh/set', defaultPrice: 650, helper: 'Soft-close hinges, runners & handles (Current: 650 KSh/set).' },
      { id: 'countertopRate', label: 'Price: Countertop slab (KSh/linear m)', unit: 'KSh/m', defaultPrice: 8000, helper: 'Granite 8,000 · Quartz 13,000 KSh/m.' },
      { id: 'backsplashRate', label: 'Price: Backsplash tiles & adhesive (KSh/m²)', unit: 'KSh/m²', defaultPrice: 2400, helper: 'Supplied per m² of splashback (Current: 2,400 KSh/m²).' },
      { id: 'sinkMixerPrice', label: 'Price: Double-bowl sink & mixer tap (KSh/set)', unit: 'KSh/set', defaultPrice: 18500, helper: 'Stainless double-bowl sink + mixer + trap (Current: 18,500 KSh).' },
      { id: 'labourRate', label: 'Price: Carpenter & granite mason labour (KSh/lin. m)', unit: 'KSh/m', defaultPrice: 5500, helper: 'Leave blank for 35% of materials, or enter custom KSh/lin. m.' },
    ],
    buildItems: (lm, tier, _f, specs = {}, prices = {}, liveRates = null) => {
      const baseMdf = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_mdf'], 4000);
      const baseMarine = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_marine'], 5500);
      const baseAcrylic = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_acrylic'], 6500);
      const baseBacking = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_backing'], 2200);
      const baseHinge = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_hinge'], 650);
      const baseGranite = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_top', 'r_granite'], 8000);
      const baseQuartz = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_quartz'], 13000);
      const baseBacksplash = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_backsplash'], 2400);
      const baseSink = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['r_sink'], 18500);
      const rawLabourPct = getLiveRate(liveRates, ['kitchen_cabinets', 'kitchen'], ['labour_pct', 'r_labour_pct'], 0.35, true);
      const labourPct = rawLabourPct > 1 ? rawLabourPct / 100 : rawLabourPct;

      const finishOpt = specs.boardFinish || 'Melamine MDF (18mm)';
      let defaultBoard = baseMdf;
      if (finishOpt === 'Marine Waterproof Board') defaultBoard = baseMarine;
      else if (finishOpt === 'High-Gloss Acrylic' || (!specs.boardFinish && tier === 'premium')) {
        defaultBoard = baseAcrylic;
      }

      const topOpt = specs.countertopSlab || 'Natural Granite';
      let defaultTop = baseGranite;
      if (topOpt === 'Engineered Quartz') defaultTop = baseQuartz;
      else if (topOpt === 'No Countertop') defaultTop = 0;

      const islandLm = numSpec(specs, 'islandLength', 0, 0);
      const tallUnits = Math.max(0, Math.round(numSpec(specs, 'tallPantryUnits', 1, 0)));
      const splashArea = numSpec(specs, 'backsplashArea', 3.5, 0);
      const includeSink = (specs.includeSinkMixers || 'Yes — Double-Bowl Stainless Sink & Pull-Out Mixer').startsWith('Yes');

      const totalCabinetRun = lm + islandLm;

      const rMdf = numPrice(prices, 'mdfBoardRate', defaultBoard, 1.0);
      const rBacking = numPrice(prices, 'backingRate', baseBacking, 1.0);
      const rHinge = numPrice(prices, 'hingeRate', baseHinge, 1.0);
      const rTop = defaultTop > 0 ? numPrice(prices, 'countertopRate', defaultTop, 1.0) : 0;
      const rSplash = numPrice(prices, 'backsplashRate', baseBacksplash, 1.0);
      const rSink = numPrice(prices, 'sinkMixerPrice', baseSink, 1.0);

      const boards = Math.ceil(totalCabinetRun * 2.2 + tallUnits * 2);
      const boardsCost = roundKsh(boards * rMdf);

      const backingSets = Math.ceil(totalCabinetRun * 0.65 + tallUnits * 0.5);
      const backingCost = roundKsh(backingSets * rBacking);

      const hingeSets = Math.ceil(totalCabinetRun * 5 + tallUnits * 3);
      const hingeCost = roundKsh(hingeSets * rHinge);

      const topMetres = rTop > 0 ? Math.ceil((lm + islandLm * 1.4) * 1.05) : 0;
      const topCost = roundKsh(topMetres * rTop);

      const splashCost = splashArea > 0 ? roundKsh(splashArea * rSplash) : 0;
      const sinkCost = includeSink ? roundKsh(rSink) : 0;

      const materialsTotal = boardsCost + backingCost + hingeCost + topCost + splashCost + sinkCost;
      const customLabRate = prices?.labourRate?.trim() ? Number(prices.labourRate) : NaN;
      const labourCost =
        Number.isFinite(customLabRate) && customLabRate >= 0
          ? roundKsh(totalCabinetRun * customLabRate)
          : roundKsh(materialsTotal * labourPct);

      const items: QuoteLineItem[] = [
        {
          description: `18mm Cabinet Boards (8ft × 4ft · ${finishOpt}${tallUnits > 0 ? `, incl. ${tallUnits} tall unit${tallUnits > 1 ? 's' : ''}` : ''})`,
          quantity: `${boards}`,
          unit: 'boards',
          estimatedKsh: boardsCost,
          category: 'materials',
        },
        {
          description: 'Backing Boards (8×4) & PVC Edge Banding',
          quantity: `${backingSets}`,
          unit: 'sets',
          estimatedKsh: backingCost,
          category: 'materials',
        },
        {
          description: 'Soft-Close Hinges, Drawer Runners & Stainless Handles',
          quantity: `${hingeSets}`,
          unit: 'sets',
          estimatedKsh: hingeCost,
          category: 'materials',
        },
      ];

      if (rTop > 0) {
        items.push({
          description: `${topOpt} Countertop Slab${islandLm > 0 ? ` (incl. ${islandLm}m island)` : ''}`,
          quantity: `${topMetres}`,
          unit: 'm',
          estimatedKsh: topCost,
          category: 'materials',
        });
      }

      if (splashArea > 0) {
        items.push({
          description: 'Kitchen Backsplash Tiles, Spacers & Adhesive',
          quantity: `${splashArea}`,
          unit: 'm²',
          estimatedKsh: splashCost,
          category: 'materials',
        });
      }

      if (includeSink) {
        items.push({
          description: 'Double-Bowl Stainless Kitchen Sink & Pull-Out Mixer Tap',
          quantity: '1',
          unit: 'set',
          estimatedKsh: sinkCost,
          category: 'materials',
        });
      }

      items.push({
        description: Number.isFinite(customLabRate) && customLabRate >= 0
          ? `Cabinetry Carpenter & Stone Mason Labour (@ KSh ${customLabRate}/m)`
          : `Cabinetry Carpenter & Stone Mason Labour (${Math.round(labourPct * 100)}% of materials)`,
        quantity: `${totalCabinetRun}`,
        unit: 'lin. m',
        estimatedKsh: labourCost,
        category: 'labour',
      });

      return items;
    },
  },
  {
    id: 'bedroom_wardrobes',
    category: 'interior',
    code: '10',
    name: 'Bedroom Wardrobes',
    shortName: 'Bedroom Wardrobes',
    formTitle: 'Kenyan Bedroom Wardrobe Estimator',
    tagline: '18mm melamine boards, mirror doors, internal drawer banks, sliding/hinged tracks & joinery.',
    unitLabel: 'm width',
    inputLabel: 'Wardrobe width (m)',
    inputHelper: 'Width per wardrobe unit in metres. Typical value: 2.4 m',
    defaultInput: 2.4,
    minInput: 0.8,
    maxInput: 25,
    paystackPriceKsh: 500,
    paystackUrl: PAYSTACK_URLS.interior500,
    highlights: [
      'Custom height, multi-bedroom units & Hinged vs Aluminium Sliding doors',
      'Full-length dressing mirror doors, internal drawer banks & LED closet strip',
      '6 editable Kenyan wardrobe board, hardware & carpenter rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    specFields: [
      {
        id: 'wardrobeHeight',
        label: 'Wardrobe height (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '2.4',
        placeholder: 'Typical: 2.4 m',
        helper: 'Floor-to-ceiling or standard 2.4 m wardrobe height.',
        step: '0.1',
        min: 1.5,
        max: 3.6,
      },
      {
        id: 'wardrobeUnits',
        label: 'Number of bedrooms / units',
        type: 'number',
        unit: 'units',
        typicalValue: '1',
        placeholder: 'Typical: 1 unit',
        helper: 'Total wardrobe units of this size across your bedrooms.',
        step: '1',
        min: 1,
        max: 30,
      },
      {
        id: 'doorStyle',
        label: 'Door Style',
        type: 'select',
        typicalValue: 'Hinged Doors',
        placeholder: 'Select door style...',
        helper: 'Aluminium Sliding Doors add KSh 6,500 per wardrobe unit.',
        options: ['Hinged Doors', 'Aluminium Sliding Doors (+KSh 6,500/unit)'],
      },
      {
        id: 'mirrorDoors',
        label: 'Full-length mirror doors (total)',
        type: 'number',
        unit: 'doors',
        typicalValue: '1',
        placeholder: 'Typical: 1 door (0 if none)',
        helper: 'Integrated vanity/dressing mirrors fitted onto wardrobe shutters.',
        step: '1',
        min: 0,
        max: 30,
      },
      {
        id: 'drawerBanks',
        label: 'Internal 4-drawer chest banks (sets)',
        type: 'number',
        unit: 'banks',
        typicalValue: '1',
        placeholder: 'Typical: 1 bank',
        helper: 'Soft-close internal drawer stacks with telescopic runners.',
        step: '1',
        min: 0,
        max: 30,
      },
      {
        id: 'wardrobeLed',
        label: 'Motion-sensor closet LED strip?',
        type: 'select',
        typicalValue: 'No — Standard Lighting',
        placeholder: 'Select LED option...',
        helper: 'Adds concealed warm LED profile strip inside hanging bays.',
        options: ['No — Standard Lighting', 'Yes — Motion-Sensor Wardrobe LED Strip'],
      },
    ],
    priceFields: [
      { id: 'wardrobeBoardRate', label: 'Price: 18mm Melamine board 8×4 (KSh/board)', unit: 'KSh/board', defaultPrice: 4000, helper: '18mm melamine-faced MDF/chipboard (Current: 4,000 KSh).' },
      { id: 'hardwareRate', label: 'Price: Backing, rails & hinges (KSh/unit)', unit: 'KSh/unit', defaultPrice: 4800, helper: 'Chrome rails, backing & hinges per unit (Current: 4,800 KSh).' },
      { id: 'slidingTrackRate', label: 'Price: Aluminium sliding door kit (KSh/unit)', unit: 'KSh/unit', defaultPrice: 6500, helper: 'Top/bottom aluminium tracks & rollers (Current: 6,500 KSh).' },
      { id: 'mirrorRate', label: 'Price: Full-length wardrobe mirror (KSh/door)', unit: 'KSh/door', defaultPrice: 4500, helper: 'Beveled mirror + backing bond (Current: 4,500 KSh/door).' },
      { id: 'drawerSlideRate', label: 'Price: Internal 4-drawer telescopic kit (KSh/bank)', unit: 'KSh/bank', defaultPrice: 3200, helper: 'Heavy telescopic ball-bearing channels & handles (Current: 3,200 KSh).' },
      { id: 'labourRate', label: 'Price: Wardrobe joinery labour (KSh/unit)', unit: 'KSh/unit', defaultPrice: 8500, helper: 'Leave blank for 32% of materials, or enter custom KSh/unit.' },
    ],
    buildItems: (width, tier, _f, specs = {}, prices = {}, liveRates = null) => {
      const height = numSpec(specs, 'wardrobeHeight', 2.4, 1.2);
      const units = Math.max(1, Math.round(numSpec(specs, 'wardrobeUnits', 1, 1)));
      const doorStyle =
        specs.doorStyle || (tier === 'premium' ? 'Aluminium Sliding Doors (+KSh 6,500/unit)' : 'Hinged Doors');
      const isSliding = doorStyle.startsWith('Aluminium Sliding Doors');
      const mirrors = Math.max(0, Math.round(numSpec(specs, 'mirrorDoors', 1, 0)));
      const drawers = Math.max(0, Math.round(numSpec(specs, 'drawerBanks', 1, 0)));
      const hasLed = (specs.wardrobeLed || '').startsWith('Yes');

      const baseMdf = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['r_mdf'], 4000);
      const baseHardware = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['r_hardware'], 4800);
      const baseSliding = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['r_sliding'], 6500);
      const baseMirror = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['r_mirror'], 4500);
      const baseDrawer = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['r_drawers'], 3200);
      const rawLabourPct = getLiveRate(liveRates, ['bedroom_wardrobes', 'wardrobes'], ['labour_pct', 'r_labour_pct'], 0.32, true);
      const labourPct = rawLabourPct > 1 ? rawLabourPct / 100 : rawLabourPct;

      const rMdf = numPrice(prices, 'wardrobeBoardRate', baseMdf, 1.0);
      const rHardware = numPrice(prices, 'hardwareRate', baseHardware, 1.0);
      const rSliding = numPrice(prices, 'slidingTrackRate', baseSliding, 1.0);
      const rMirror = numPrice(prices, 'mirrorRate', baseMirror, 1.0);
      const rDrawer = numPrice(prices, 'drawerSlideRate', baseDrawer, 1.0);

      const boards = Math.ceil(width * (height / 2.4) * 2.4 * units);
      const boardsCost = roundKsh(boards * rMdf);
      const hardwareCost = roundKsh(rHardware * units + (isSliding ? rSliding * units : 0));
      const mirrorCost = mirrors > 0 ? roundKsh(mirrors * rMirror) : 0;
      const drawerCost = drawers > 0 ? roundKsh(drawers * rDrawer) : 0;
      const ledCost = hasLed ? roundKsh(units * 2400) : 0;

      const materialsTotal = boardsCost + hardwareCost + mirrorCost + drawerCost + ledCost;
      const customLabRate = prices?.labourRate?.trim() ? Number(prices.labourRate) : NaN;
      const labourCost =
        Number.isFinite(customLabRate) && customLabRate >= 0
          ? roundKsh(units * customLabRate)
          : roundKsh(materialsTotal * labourPct);

      const items: QuoteLineItem[] = [
        {
          description: `18mm Melamine Wardrobe Boards (8ft × 4ft, ${units} unit${units > 1 ? 's' : ''})`,
          quantity: `${boards}`,
          unit: 'boards',
          estimatedKsh: boardsCost,
          category: 'materials',
        },
        {
          description: isSliding
            ? 'Backing Sheets, Hanging Rails & Aluminium Sliding Door Kit'
            : 'Backing Sheets, Chrome Hanging Rails & Hinges',
          quantity: `${units}`,
          unit: 'sets',
          estimatedKsh: hardwareCost,
          category: 'materials',
        },
      ];

      if (mirrors > 0) {
        items.push({
          description: 'Full-Length Dressing Mirror Doors (Supplied & Bonded)',
          quantity: `${mirrors}`,
          unit: 'doors',
          estimatedKsh: mirrorCost,
          category: 'materials',
        });
      }

      if (drawers > 0) {
        items.push({
          description: 'Internal 4-Drawer Chest Telescopic Runner Kits',
          quantity: `${drawers}`,
          unit: 'banks',
          estimatedKsh: drawerCost,
          category: 'materials',
        });
      }

      if (hasLed) {
        items.push({
          description: 'Motion-Sensor Wardrobe LED Channel Strip Kits',
          quantity: `${units}`,
          unit: 'kits',
          estimatedKsh: ledCost,
          category: 'materials',
        });
      }

      items.push({
        description: Number.isFinite(customLabRate) && customLabRate >= 0
          ? `Wardrobe Joinery & Installation Labour (@ KSh ${customLabRate}/unit)`
          : `Wardrobe Joinery & Installation Labour (${Math.round(labourPct * 100)}% of materials)`,
        quantity: `${units}`,
        unit: 'units',
        estimatedKsh: labourCost,
        category: 'labour',
      });

      return items;
    },
  },
  {
    id: 'tv_feature_wall',
    category: 'interior',
    code: '11',
    name: 'TV Feature Wall & Fluted WPC Panels',
    shortName: 'TV Feature Wall',
    formTitle: 'Kenyan TV Feature Wall & WPC Panel Estimator',
    tagline: '2.9m fluted WPC panels, UV PVC marble sheets, floating MDF console & backlit LED.',
    unitLabel: 'm width',
    inputLabel: 'Feature wall width (m)',
    inputHelper: 'Measured lounge/bedroom accent wall width. Typical value: 3.0 m',
    defaultInput: 3.0,
    minInput: 1.2,
    maxInput: 15,
    paystackPriceKsh: 350,
    paystackUrl: PAYSTACK_URLS.interior350,
    highlights: [
      'WPC Fluted Acoustic Panels + UV PVC Marble sheets',
      'Floating MDF console, backlit warm LED & heavy swivel TV bracket',
      '5 editable local décor panel, console & mounting rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    specFields: [
      {
        id: 'featureStyle',
        label: 'Finish Style',
        type: 'select',
        typicalValue: 'WPC Fluted Panels + Floating Console',
        placeholder: 'Select finish style...',
        helper: 'Choose WPC fluted acoustic panels, gypsum LED framing, or smooth MDF cladding.',
        options: [
          'WPC Fluted Panels + Floating Console',
          'Gypsum Frame + LED Backlit',
          'MDF Cladding',
        ],
      },
      {
        id: 'wallHeight',
        label: 'Wall height (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '2.9',
        placeholder: 'Typical: 2.9 m',
        helper: 'Floor-to-ceiling height; panels come in standard 2.9 m lengths.',
        step: '0.1',
        min: 1.8,
        max: 4.5,
      },
      {
        id: 'uvMarbleSheets',
        label: 'UV PVC marble backdrop sheets (2.4m × 1.2m)',
        type: 'number',
        unit: 'sheets',
        typicalValue: '2',
        placeholder: 'Typical: 2 sheets (0 if none)',
        helper: 'Glossy high-res PVC marble centre panel behind TV.',
        step: '1',
        min: 0,
        max: 15,
      },
      {
        id: 'consoleLength',
        label: 'Floating MDF TV console length (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '2.4',
        placeholder: 'Typical: 2.4 m',
        helper: 'Wall-mounted floating media drawer unit.',
        step: '0.2',
        min: 0,
        max: 10,
      },
      {
        id: 'includeBracketTrunking',
        label: 'Include heavy TV swivel bracket & trunking?',
        type: 'select',
        typicalValue: 'Yes — Heavy Swivel Bracket + Concealed Conduit',
        placeholder: 'Select bracket & cable routing...',
        helper: 'Adds heavy-duty 43"–85" swivel mount + recessed HDMI/power conduit.',
        options: ['Yes — Heavy Swivel Bracket + Concealed Conduit', 'No — Panels & Console Only'],
      },
    ],
    priceFields: [
      { id: 'wpcPanelRate', label: 'Price: WPC fluted panel 2.9m (KSh/panel)', unit: 'KSh/panel', defaultPrice: 1550, helper: '2.9m × 160mm acoustic fluted panel (Current: 1,550 KSh).' },
      { id: 'uvMarbleRate', label: 'Price: UV PVC marble sheet 2.4×1.2m (KSh/sheet)', unit: 'KSh/sheet', defaultPrice: 6200, helper: 'Waterproof glossy marble sheet (Current: 6,200 KSh/sheet).' },
      { id: 'consoleRate', label: 'Price: Floating MDF console unit (KSh)', unit: 'KSh', defaultPrice: 8500, helper: 'Base 2.4m console + adhesive (Current: 8,500 KSh).' },
      { id: 'ledKitRate', label: 'Price: Warm backlit LED strip + driver (KSh/kit)', unit: 'KSh/kit', defaultPrice: 3500, helper: '5m–10m perimeter LED + aluminium diffuser (Current: 3,500 KSh).' },
      { id: 'labourRate', label: 'Price: Feature wall mounting labour (KSh)', unit: 'KSh', defaultPrice: 9000, helper: 'Leave blank for 30% of materials, or enter fixed KSh labour.' },
    ],
    buildItems: (width, _tier, _f, specs = {}, prices = {}, liveRates = null) => {
      const styleLabel = specs.featureStyle || 'WPC Fluted Panels + Floating Console';
      const wallH = numSpec(specs, 'wallHeight', 2.9, 1.5);
      const uvSheets = Math.max(0, Math.round(numSpec(specs, 'uvMarbleSheets', 2, 0)));
      const consoleLen = numSpec(specs, 'consoleLength', 2.4, 0);
      const hasBracket = (specs.includeBracketTrunking || 'Yes — Heavy Swivel Bracket + Concealed Conduit').startsWith('Yes');

      const baseWpc = getLiveRate(liveRates, ['tv_feature_wall', 'tv_wall'], ['r_wpc'], 1550);
      const baseUv = getLiveRate(liveRates, ['tv_feature_wall', 'tv_wall'], ['r_uv_sheet'], 6200);
      const baseConsole = getLiveRate(liveRates, ['tv_feature_wall', 'tv_wall'], ['r_console'], 8500);
      const baseLed = getLiveRate(liveRates, ['tv_feature_wall', 'tv_wall'], ['r_led'], 3500);
      const rawLabourPct = getLiveRate(liveRates, ['tv_feature_wall', 'tv_wall'], ['labour_pct', 'r_labour_pct'], 0.3, true);
      const labourPct = rawLabourPct > 1 ? rawLabourPct / 100 : rawLabourPct;

      const rWpc = numPrice(prices, 'wpcPanelRate', baseWpc, 1.0);
      const rUv = numPrice(prices, 'uvMarbleRate', baseUv, 1.0);
      const rConsole = numPrice(prices, 'consoleRate', baseConsole, 1.0);
      const rLed = numPrice(prices, 'ledKitRate', baseLed, 1.0);

      const heightFactor = wallH > 2.9 ? wallH / 2.9 : 1.0;
      const panels = Math.ceil((width / 0.16) * 1.08 * heightFactor);
      const panelsCost = roundKsh(panels * rWpc);
      const uvCost = uvSheets > 0 ? roundKsh(uvSheets * rUv) : 0;
      const consoleCost = consoleLen > 0 ? roundKsh(rConsole * (consoleLen / 2.4)) : 0;
      const ledCost = roundKsh(rLed);
      const bracketCost = hasBracket ? 3800 : 0;

      const materialsTotal = panelsCost + uvCost + consoleCost + ledCost + bracketCost;
      const customLabRate = prices?.labourRate?.trim() ? Number(prices.labourRate) : NaN;
      const labourCost =
        Number.isFinite(customLabRate) && customLabRate >= 0
          ? roundKsh(customLabRate)
          : roundKsh(materialsTotal * labourPct);

      const items: QuoteLineItem[] = [
        {
          description: `WPC Fluted Acoustic Panels (2.9m × 160mm, +8% waste · ${styleLabel})`,
          quantity: `${panels}`,
          unit: 'panels',
          estimatedKsh: panelsCost,
          category: 'materials',
        },
      ];

      if (uvSheets > 0) {
        items.push({
          description: 'UV PVC Glossy Marble Sheets (2.4m × 1.2m) & Mounting Silicon',
          quantity: `${uvSheets}`,
          unit: 'sheets',
          estimatedKsh: uvCost,
          category: 'materials',
        });
      }

      if (consoleLen > 0) {
        items.push({
          description: `Floating MDF Media Console (${consoleLen} m) & Wall Brackets`,
          quantity: '1',
          unit: 'unit',
          estimatedKsh: consoleCost,
          category: 'materials',
        });
      }

      items.push({
        description: 'Backlit Warm LED Strip Kit, Diffuser & Driver',
        quantity: '1',
        unit: 'kit',
        estimatedKsh: ledCost,
        category: 'materials',
      });

      if (hasBracket) {
        items.push({
          description: 'Heavy-Duty Swivel TV Mount & Concealed Conduit Trunking',
          quantity: '1',
          unit: 'set',
          estimatedKsh: bracketCost,
          category: 'materials',
        });
      }

      items.push({
        description: Number.isFinite(customLabRate) && customLabRate >= 0
          ? 'Feature Wall, Console & LED Installation Labour (Fixed)'
          : `Feature Wall & LED Mounting Labour (${Math.round(labourPct * 100)}% of materials)`,
        quantity: '1',
        unit: 'lump sum',
        estimatedKsh: labourCost,
        category: 'labour',
      });

      return items;
    },
  },
  {
    id: 'full_interior',
    category: 'interior',
    code: '12',
    name: 'Full Interior Fit-Out',
    shortName: 'Full Interior Fit-Out',
    formTitle: 'Kenyan Full Interior Fit-Out Package Estimator',
    tagline: 'Turnkey home/apartment fit-out: floor & wall tiles, gypsum + LED, kitchen, wardrobes, TV wall & painting.',
    unitLabel: 'm²',
    inputLabel: 'Total interior floor area (m²)',
    inputHelper: 'Measured internal floor area across all rooms. Typical value: 145 m²',
    defaultInput: 145,
    minInput: 25,
    maxInput: 2500,
    paystackPriceKsh: 1000,
    paystackUrl: PAYSTACK_URLS.tier1000,
    highlights: [
      'Ceramic or 60×60 / 80×80 Porcelain tiling + adhesive, grout & tiler labour',
      'Gypsum ceiling + LED, modular kitchen, built-in wardrobes & TV feature wall',
      '8 editable Kenyan interior yard & fundi installation rates (KSh)',
    ],
    image: '/assets/aistudio/buildsmart-new-02-apartment-frame_1b0371fb.jpg',
    specFields: [
      {
        id: 'bedroomsCount',
        label: 'Number of bedrooms (wardrobe units)',
        type: 'number',
        unit: 'BR',
        typicalValue: '3',
        placeholder: 'Typical: 3 bedrooms',
        helper: 'Each bedroom includes a built-in wardrobe package.',
        step: '1',
        min: 1,
        max: 12,
      },
      {
        id: 'bathroomsCount',
        label: 'Number of bathrooms (wet-area wall tiling)',
        type: 'number',
        unit: 'baths',
        typicalValue: '3',
        placeholder: 'Typical: 3 bathrooms',
        helper: 'Adds ~14 m² of wet-area wall tiling per bathroom.',
        step: '1',
        min: 1,
        max: 12,
      },
      {
        id: 'kitchenLength',
        label: 'Kitchen cabinetry linear run (m)',
        type: 'number',
        unit: 'm',
        typicalValue: '4.5',
        placeholder: 'Typical: 4.5 m',
        helper: 'Total linear run of lower + upper cabinetry & worktop.',
        step: '0.5',
        min: 1,
        max: 25,
      },
      {
        id: 'floorTileSpec',
        label: 'Floor & bathroom tile specification',
        type: 'select',
        typicalValue: 'Polished Porcelain 60×60cm',
        placeholder: 'Select floor tile grade...',
        helper: 'Ceramic (KSh 1,350/m²), Porcelain 60×60 (KSh 1,950/m²), Large-Format 80×80 (KSh 2,850/m²).',
        options: [
          'Standard Ceramic Tiles',
          'Polished Porcelain 60×60cm',
          'Large Format Porcelain 80×80 / Wood-Look',
        ],
      },
      {
        id: 'gypsumCoverage',
        label: 'Gypsum ceiling & LED coverage',
        type: 'select',
        typicalValue: 'Living, Dining & Master (45% of area)',
        placeholder: 'Select gypsum coverage...',
        helper: 'Choose whether gypsum ceilings run across main zones or the whole house.',
        options: [
          'Living, Dining & Master (45% of area)',
          'Full House Gypsum Ceiling (100% of area)',
          'Living & Dining Only (25% of area)',
        ],
      },
      {
        id: 'cabinetBoardSpec',
        label: 'Kitchen & wardrobe board finish',
        type: 'select',
        typicalValue: 'Melamine MDF 18mm + Granite',
        placeholder: 'Select cabinetry grade...',
        helper: 'Upgrades board grade & countertop slab across kitchen and wardrobes.',
        options: [
          'Melamine MDF 18mm + Granite',
          'Marine Waterproof Board + Granite',
          'High-Gloss Acrylic + Quartz',
        ],
      },
      {
        id: 'includeTvWall',
        label: 'Include WPC fluted TV feature wall?',
        type: 'select',
        typicalValue: 'Yes — WPC Fluted + UV Marble TV Wall',
        placeholder: 'Include TV wall?',
        helper: 'Includes 3.0m WPC fluted panels, UV marble centre, console & LED.',
        options: ['Yes — WPC Fluted + UV Marble TV Wall', 'No — Exclude Feature Wall'],
      },
      {
        id: 'includeInteriorPaint',
        label: 'Include interior wall skimming & vinyl silk paint?',
        type: 'select',
        typicalValue: 'Yes — 2 Coats Washable Silk + Skimming',
        placeholder: 'Include interior paint?',
        helper: '25kg gypsum wall skimming + 2 coats washable vinyl silk.',
        options: ['Yes — 2 Coats Washable Silk + Skimming', 'No — Exclude Wall Painting'],
      },
    ],
    priceFields: [
      { id: 'tileRate', label: 'Price: Floor & wall tiles (KSh/m²)', unit: 'KSh/m²', defaultPrice: 1950, helper: 'Ceramic ~1,350 · Porcelain 60×60 ~1,950 · 80×80 ~2,850 KSh/m².' },
      { id: 'adhesiveGroutRate', label: 'Price: Tile adhesive, grout & spacers (KSh/m²)', unit: 'KSh/m²', defaultPrice: 480, helper: '25kg adhesive bags + grout + spacers (Current: 480 KSh/m²).' },
      { id: 'tilerLabourRate', label: 'Price: Tiler installation labour (KSh/m²)', unit: 'KSh/m²', defaultPrice: 450, helper: 'Floor & bathroom wall tiling labour (Current: 450 KSh/m²).' },
      { id: 'gypsumAllInRate', label: 'Price: Gypsum ceiling + LED supply & fix (KSh/m²)', unit: 'KSh/m²', defaultPrice: 2450, helper: '9mm gypsum, channels, LED & labour (Current: 2,450 KSh/m²).' },
      { id: 'kitchenLinearRate', label: 'Price: Modular kitchen + countertop (KSh/lin. m)', unit: 'KSh/m', defaultPrice: 32000, helper: '18mm cabinetry, hardware & granite top (Current: 32,000 KSh/m).' },
      { id: 'wardrobeUnitRate', label: 'Price: Built-in bedroom wardrobe (KSh/bedroom)', unit: 'KSh/BR', defaultPrice: 48000, helper: '2.4m × 2.4m 18mm melamine wardrobe fitted (Current: 48,000 KSh).' },
      { id: 'tvWallLumpRate', label: 'Price: Lounge TV feature wall package (KSh)', unit: 'KSh', defaultPrice: 38000, helper: 'WPC fluted + UV marble + floating console (Current: 38,000 KSh).' },
      { id: 'paintAllInRate', label: 'Price: Interior skimming & silk paint (KSh/floor m²)', unit: 'KSh/m²', defaultPrice: 420, helper: '25kg skim bags, undercoat, silk & painter (Current: 420 KSh/m²).' },
    ],
    buildItems: (floorArea, tier, _f, specs = {}, prices = {}, liveRates = null) => {
      const bedrooms = Math.max(1, Math.round(numSpec(specs, 'bedroomsCount', 3, 1)));
      const bathrooms = Math.max(1, Math.round(numSpec(specs, 'bathroomsCount', 3, 1)));
      const kitchenLm = numSpec(specs, 'kitchenLength', 4.5, 1);

      const tileOpt =
        specs.floorTileSpec ||
        (tier === 'premium' ? 'Large Format Porcelain 80×80 / Wood-Look' : 'Polished Porcelain 60×60cm');
      const defaultTileBase =
        tileOpt === 'Standard Ceramic Tiles'
          ? getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_tile_ceramic'], 1350)
          : tileOpt.startsWith('Large Format')
          ? getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_tile_large'], 2850)
          : getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_tile', 'tileRate'], 1950);

      const gypsumOpt = specs.gypsumCoverage || (tier === 'premium' ? 'Full House Gypsum Ceiling (100% of area)' : 'Living, Dining & Master (45% of area)');
      const gypsumFrac = gypsumOpt.includes('100%') ? 1.0 : gypsumOpt.includes('25%') ? 0.25 : 0.45;

      const cabSpec =
        specs.cabinetBoardSpec ||
        (tier === 'premium' ? 'High-Gloss Acrylic + Quartz' : 'Melamine MDF 18mm + Granite');
      const cabMul = cabSpec.startsWith('High-Gloss')
        ? 1.45
        : cabSpec.startsWith('Marine Waterproof')
        ? 1.22
        : 1.0;

      const includeTv = (specs.includeTvWall || 'Yes — WPC Fluted + UV Marble TV Wall').startsWith('Yes');
      const includePaint = (specs.includeInteriorPaint || 'Yes — 2 Coats Washable Silk + Skimming').startsWith('Yes');

      const baseAdhesive = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_adhesive', 'adhesiveGroutRate'], 480);
      const baseTilerLab = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_tiler_labour', 'tilerLabourRate'], 450);
      const baseGypsum = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_gypsum_sqm', 'gypsumAllInRate'], 2450);
      const baseKitchen = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_kitchen_lm', 'kitchenLinearRate'], 32000);
      const baseWardrobe = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_wardrobe_br', 'wardrobeUnitRate'], 48000);
      const baseTv = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_tv_wall', 'tvWallLumpRate'], 38000);
      const basePaint = getLiveRate(liveRates, ['full_interior', 'interior_package'], ['r_paint_sqm', 'paintAllInRate'], 420);

      const rTile = numPrice(prices, 'tileRate', defaultTileBase, 1.0);
      const rAdhesive = numPrice(prices, 'adhesiveGroutRate', baseAdhesive, 1.0);
      const rTilerLab = numPrice(prices, 'tilerLabourRate', baseTilerLab, 1.0);
      const rGypsum = numPrice(prices, 'gypsumAllInRate', baseGypsum * (tier === 'premium' ? 1.15 : 1.0), 1.0);
      const rKitchen = numPrice(prices, 'kitchenLinearRate', baseKitchen * cabMul, 1.0);
      const rWardrobe = numPrice(prices, 'wardrobeUnitRate', baseWardrobe * (cabMul > 1.2 ? 1.2 : cabMul), 1.0);
      const rTv = numPrice(prices, 'tvWallLumpRate', baseTv, 1.0);
      const rPaint = numPrice(prices, 'paintAllInRate', basePaint * (tier === 'premium' ? 1.15 : 1.0), 1.0);

      const netTileArea = Math.round(floorArea + bathrooms * 14);
      const tileOrderArea = Math.ceil(netTileArea * 1.1);
      const gypsumArea = Math.round(floorArea * gypsumFrac);

      const tilesMatCost = roundKsh(tileOrderArea * rTile);
      const adhesiveCost = roundKsh(netTileArea * rAdhesive);
      const tilerLabCost = roundKsh(netTileArea * rTilerLab);

      const gypsumTotal = roundKsh(gypsumArea * rGypsum);
      const gypsumMatCost = roundKsh(gypsumTotal * 0.72);
      const gypsumLabCost = Math.max(0, gypsumTotal - gypsumMatCost);

      const kitchenTotal = roundKsh(kitchenLm * rKitchen);
      const kitchenMatCost = roundKsh(kitchenTotal * 0.72);
      const kitchenLabCost = Math.max(0, kitchenTotal - kitchenMatCost);

      const wardrobeTotal = roundKsh(bedrooms * rWardrobe);
      const wardrobeMatCost = roundKsh(wardrobeTotal * 0.72);
      const wardrobeLabCost = Math.max(0, wardrobeTotal - wardrobeMatCost);

      const tvTotal = includeTv ? roundKsh(rTv) : 0;
      const tvMatCost = includeTv ? roundKsh(tvTotal * 0.75) : 0;
      const tvLabCost = includeTv ? Math.max(0, tvTotal - tvMatCost) : 0;

      const paintTotal = includePaint ? roundKsh(floorArea * rPaint) : 0;
      const paintMatCost = includePaint ? roundKsh(paintTotal * 0.62) : 0;
      const paintLabCost = includePaint ? Math.max(0, paintTotal - paintMatCost) : 0;

      const items: QuoteLineItem[] = [
        {
          description: `${tileOpt} — Floor & ${bathrooms} Bathroom Walls (+10% wastage)`,
          quantity: `${tileOrderArea}`,
          unit: 'm²',
          estimatedKsh: tilesMatCost,
          category: 'materials',
        },
        {
          description: 'Tile Adhesive (25kg bags), Tile Spacers & Coloured Grout',
          quantity: `${netTileArea}`,
          unit: 'm²',
          estimatedKsh: adhesiveCost,
          category: 'materials',
        },
        {
          description: `Gypsum Ceiling Boards, Steel Channels & LED Kits (${gypsumOpt.split(' (')[0]})`,
          quantity: `${gypsumArea}`,
          unit: 'm²',
          estimatedKsh: gypsumMatCost,
          category: 'materials',
        },
        {
          description: `Modular Kitchen Cabinetry & Worktop (${cabSpec})`,
          quantity: `${kitchenLm}`,
          unit: 'lin. m',
          estimatedKsh: kitchenMatCost,
          category: 'materials',
        },
        {
          description: `Built-In Bedroom Wardrobes (18mm Boards, Rails & Mirrors · ${bedrooms} BR)`,
          quantity: `${bedrooms}`,
          unit: 'units',
          estimatedKsh: wardrobeMatCost,
          category: 'materials',
        },
      ];

      if (includeTv) {
        items.push({
          description: 'Lounge TV Feature Wall (WPC Fluted Panels, UV Marble, Console & LED)',
          quantity: '1',
          unit: 'lot',
          estimatedKsh: tvMatCost,
          category: 'materials',
        });
      }

      if (includePaint) {
        items.push({
          description: 'Interior Gypsum Wall Skimming, Undercoat & Washable Vinyl Silk Paint',
          quantity: `${floorArea}`,
          unit: 'm²',
          estimatedKsh: paintMatCost,
          category: 'materials',
        });
      }

      items.push(
        {
          description: `Floor & Bathroom Wall Tiler Installation Labour (${netTileArea} m²)`,
          quantity: `${netTileArea}`,
          unit: 'm²',
          estimatedKsh: tilerLabCost,
          category: 'labour',
        },
        {
          description: 'Gypsum, Carpentry Joinery, Feature Wall & Interior Painting Skilled Labour',
          quantity: '1',
          unit: 'lump sum',
          estimatedKsh: gypsumLabCost + kitchenLabCost + wardrobeLabCost + tvLabCost + paintLabCost,
          category: 'labour',
        }
      );

      return items;
    },
  },
];

export const STRUCTURAL_TRADES = TRADES.filter((t) => t.category === 'structural');
export const INTERIOR_TRADES = TRADES.filter((t) => t.category === 'interior');

