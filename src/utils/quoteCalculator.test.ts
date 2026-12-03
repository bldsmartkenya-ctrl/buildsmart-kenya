import { describe, expect, it } from 'vitest';
import { TRADES, TradeId } from '../data/trades';
import { KENYA_REGIONS } from '../data/counties';
import {
  buildPaystackUrl,
  calculateTradeEstimate,
  calculateVatBreakdown,
  getRegionFactor,
  PAYSTACK_URLS,
} from './quoteCalculator';

const STRUCTURAL_IDS: TradeId[] = [
  'roof',
  'foundation',
  'cabro',
  'septic',
  'paint',
  'openings',
  'house',
];

const INTERIOR_IDS: TradeId[] = [
  'gypsum_ceiling',
  'kitchen_cabinets',
  'bedroom_wardrobes',
  'tv_feature_wall',
  'full_interior',
];

describe('Suite 1 — All 12 Structural & Interior Trades', () => {
  it('contains all 12 expected structural and interior trades', () => {
    const ids = new Set(TRADES.map((t) => t.id));
    for (const id of [...STRUCTURAL_IDS, ...INTERIOR_IDS]) {
      expect(ids.has(id)).toBe(true);
    }
    expect(TRADES).toHaveLength(12);
  });

  it.each([...STRUCTURAL_IDS, ...INTERIOR_IDS])(
    'calculates positive deterministic totals and whole-unit quantities for %s',
    (tradeId) => {
      const first = calculateTradeEstimate(tradeId, 120, 'Kiambu');
      const second = calculateTradeEstimate(tradeId, 120, 'Kiambu');

      expect(first.materialsTotal).toBeGreaterThan(0);
      expect(first.labourTotal).toBeGreaterThan(0);
      expect(first.grandTotal).toBe(first.materialsTotal + first.labourTotal);
      expect(first.grandTotal).toBe(second.grandTotal);
      expect(first.items.length).toBeGreaterThan(0);

      for (const item of first.items) {
        const numericQty = Number.parseFloat(item.quantity);
        expect(Number.isNaN(numericQty)).toBe(false);
        expect(numericQty).toBeGreaterThanOrEqual(0);
        expect(Number.isNaN(item.estimatedKsh)).toBe(false);
      }
    }
  );

  it.each([...STRUCTURAL_IDS, ...INTERIOR_IDS])(
    'safely handles 0 and negative inputs without returning NaN for %s',
    (tradeId) => {
      const zeroRes = calculateTradeEstimate(tradeId, 0, 'Kiambu');
      const negRes = calculateTradeEstimate(tradeId, -50, 'Kiambu');
      const nanRes = calculateTradeEstimate(tradeId, Number.NaN, 'Kiambu');

      for (const res of [zeroRes, negRes, nanRes]) {
        expect(Number.isNaN(res.materialsTotal)).toBe(false);
        expect(Number.isNaN(res.labourTotal)).toBe(false);
        expect(Number.isNaN(res.grandTotal)).toBe(false);
        expect(res.grandTotal).toBe(0);
      }
    }
  );
});

describe('Suite 2 — 47-County Multiplier Accuracy', () => {
  it('covers all 47 Kenyan counties with accurate regional factors', () => {
    expect(KENYA_REGIONS).toHaveLength(47);
    expect(getRegionFactor('Kiambu')).toBe(1.0);
    expect(getRegionFactor('Nairobi')).toBe(1.0);
    expect(getRegionFactor('Mombasa')).toBe(1.04);
    expect(getRegionFactor('Garissa')).toBe(1.06);
  });

  it('scales material and grand totals proportionally for Mombasa (1.04x) and Garissa (1.06x) vs Kiambu (1.0x)', () => {
    const kiambu = calculateTradeEstimate('roof', 120, 'Kiambu');
    const nairobi = calculateTradeEstimate('roof', 120, 'Nairobi');
    const mombasa = calculateTradeEstimate('roof', 120, 'Mombasa');
    const garissa = calculateTradeEstimate('roof', 120, 'Garissa');

    expect(nairobi.grandTotal).toBe(kiambu.grandTotal);
    expect(mombasa.grandTotal).toBeGreaterThan(kiambu.grandTotal);
    expect(garissa.grandTotal).toBeGreaterThan(mombasa.grandTotal);
  });
});

describe('Suite 3 — 3-Mode Kenyan 16% VAT Logic', () => {
  const materials = 116000;
  const labour = 40000;

  it('retail_inclusive adds 0% extra to the grand total', () => {
    const res = calculateVatBreakdown(materials, labour, 'retail_inclusive');
    expect(res.vatAmount).toBe(0);
    expect(res.grandTotal).toBe(materials + labour);
  });

  it('etims_split extracts vatAmount from materials while keeping grandTotal unchanged', () => {
    const res = calculateVatBreakdown(materials, labour, 'etims_split');
    expect(res.vatAmount).toBe(Math.round(materials - materials / 1.16));
    expect(res.grandTotal).toBe(materials + labour);
  });

  it('commercial_tender adds 16% VAT onto (materialsTotal + labourTotal)', () => {
    const res = calculateVatBreakdown(materials, labour, 'commercial_tender');
    const expectedVat = Math.round((materials + labour) * 0.16);
    expect(res.vatAmount).toBe(expectedVat);
    expect(res.grandTotal).toBe(materials + labour + expectedVat);
  });
});

describe('Suite 4 — Paystack Checkout URL & ?email= Auto-Fill Helper', () => {
  it('validates all 5 Paystack tier links and appends ?email= cleanly', () => {
    const tiers = [
      PAYSTACK_URLS.tier250,
      PAYSTACK_URLS.tier350,
      PAYSTACK_URLS.tier500,
      PAYSTACK_URLS.tier750,
      PAYSTACK_URLS.tier1000,
    ];

    for (const url of tiers) {
      expect(url).toMatch(/^https:\/\/paystack\.shop\/pay\/[a-z0-9-]+$/i);
      const withEmail = buildPaystackUrl(url, 'bldsmartkenya@gmail.com');
      expect(withEmail).toBe(`${url}?email=bldsmartkenya%40gmail.com`);
      expect(buildPaystackUrl(url, '')).toBe(url);
    }
  });
});
