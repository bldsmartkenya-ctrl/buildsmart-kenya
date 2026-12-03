import {
  TRADES,
  TradeConfig,
  TradeId,
  QuoteLineItem,
  FinishTier,
  buildPaystackUrl,
  PAYSTACK_URLS,
} from '../data/trades';
import { KENYA_REGIONS } from '../data/counties';

export type VatMode = 'retail_inclusive' | 'etims_split' | 'commercial_tender';

export interface VatBreakdown {
  mode: VatMode;
  materialsTotal: number;
  labourTotal: number;
  vatAmount: number;
  grandTotal: number;
}

export interface TradeEstimateResult extends VatBreakdown {
  trade: TradeConfig;
  countyName: string;
  regionFactor: number;
  items: QuoteLineItem[];
}

export function calculateVatBreakdown(
  materialsTotal: number,
  labourTotal: number,
  mode: VatMode = 'retail_inclusive'
): VatBreakdown {
  const safeMaterials =
    Number.isFinite(materialsTotal) && materialsTotal > 0 ? Math.round(materialsTotal) : 0;
  const safeLabour =
    Number.isFinite(labourTotal) && labourTotal > 0 ? Math.round(labourTotal) : 0;
  const baseTotal = safeMaterials + safeLabour;

  if (mode === 'etims_split') {
    const vatAmount = Math.round(safeMaterials - safeMaterials / 1.16);
    return {
      mode,
      materialsTotal: safeMaterials,
      labourTotal: safeLabour,
      vatAmount,
      grandTotal: baseTotal,
    };
  }

  if (mode === 'commercial_tender') {
    const vatAmount = Math.round(baseTotal * 0.16);
    return {
      mode,
      materialsTotal: safeMaterials,
      labourTotal: safeLabour,
      vatAmount,
      grandTotal: baseTotal + vatAmount,
    };
  }

  return {
    mode: 'retail_inclusive',
    materialsTotal: safeMaterials,
    labourTotal: safeLabour,
    vatAmount: 0,
    grandTotal: baseTotal,
  };
}

export function getRegionFactor(countyName: string): number {
  const normalized = countyName.trim().toLowerCase();
  const match = KENYA_REGIONS.find(
    (r) => r.name.toLowerCase() === normalized || r.id === normalized
  );
  return match?.factor ?? 1.0;
}

export function calculateTradeEstimate(
  tradeId: TradeId,
  rawInput: number,
  countyName = 'Kiambu',
  vatMode: VatMode = 'retail_inclusive',
  tier: FinishTier = 'standard'
): TradeEstimateResult {
  const trade = TRADES.find((t) => t.id === tradeId) ?? TRADES[0];
  const regionFactor = getRegionFactor(countyName);
  const safeInput = Number.isFinite(rawInput) && rawInput > 0 ? rawInput : 0;

  if (safeInput === 0) {
    return {
      trade,
      countyName,
      regionFactor,
      items: [],
      ...calculateVatBreakdown(0, 0, vatMode),
    };
  }

  const rawItems = trade.buildItems(safeInput, tier, regionFactor);
  const items: QuoteLineItem[] = rawItems.map((item) => ({
    ...item,
    estimatedKsh: Number.isFinite(item.estimatedKsh) ? Math.max(0, Math.round(item.estimatedKsh)) : 0,
  }));

  const materialsTotal = items
    .filter((i) => i.category === 'materials')
    .reduce((sum, i) => sum + i.estimatedKsh, 0);
  const labourTotal = items
    .filter((i) => i.category === 'labour')
    .reduce((sum, i) => sum + i.estimatedKsh, 0);

  return {
    trade,
    countyName,
    regionFactor,
    items,
    ...calculateVatBreakdown(materialsTotal, labourTotal, vatMode),
  };
}

export { buildPaystackUrl, PAYSTACK_URLS };
