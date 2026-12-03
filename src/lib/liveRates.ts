import { useEffect, useState } from 'react';
import { APPS_SCRIPT_WEBHOOK_URL } from '../data/trades';

export const LIVE_RATES_CACHE_KEY = 'buildsmart_live_rates_v1';

export type LiveRatesMap = Record<string, Record<string, number>>;

interface StoredRatesEnvelope {
  rates: LiveRatesMap;
  syncedAt: number;
}

interface ListenerPayload {
  rates: LiveRatesMap | null;
  synced: boolean;
}

let inMemoryRates: LiveRatesMap | null = null;
let inMemorySynced = false;
let fetchPromise: Promise<LiveRatesMap | null> | null = null;
const listeners = new Set<(state: ListenerPayload) => void>();

function normalizeRatesPayload(raw: unknown): LiveRatesMap | null {
  if (!raw || typeof raw !== 'object') return null;

  const obj = raw as Record<string, unknown>;
  const candidate =
    obj.rates && typeof obj.rates === 'object'
      ? (obj.rates as Record<string, unknown>)
      : obj.data && typeof obj.data === 'object'
      ? (obj.data as Record<string, unknown>)
      : obj;

  const normalized: LiveRatesMap = {};
  let validTradeCount = 0;

  for (const [tradeKey, tradeVal] of Object.entries(candidate)) {
    if (!tradeVal || typeof tradeVal !== 'object' || Array.isArray(tradeVal)) continue;
    const rateEntries: Record<string, number> = {};
    let hasNumericKey = false;

    for (const [rateKey, rateVal] of Object.entries(tradeVal as Record<string, unknown>)) {
      const parsed = typeof rateVal === 'number' ? rateVal : Number(rateVal);
      if (Number.isFinite(parsed) && parsed >= 0) {
        rateEntries[rateKey] = parsed;
        hasNumericKey = true;
      }
    }

    if (hasNumericKey) {
      normalized[tradeKey] = rateEntries;
      validTradeCount += 1;
    }
  }

  return validTradeCount > 0 ? normalized : null;
}

export function loadCachedLiveRates(): { rates: LiveRatesMap | null; fromCache: boolean } {
  if (inMemoryRates) {
    return { rates: inMemoryRates, fromCache: true };
  }
  if (typeof window === 'undefined') {
    return { rates: null, fromCache: false };
  }
  try {
    const raw = window.localStorage.getItem(LIVE_RATES_CACHE_KEY);
    if (!raw) return { rates: null, fromCache: false };
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === 'object' && 'rates' in (parsed as Record<string, unknown>)) {
      const envelope = parsed as StoredRatesEnvelope;
      const valid = normalizeRatesPayload(envelope.rates);
      if (valid) {
        inMemoryRates = valid;
        inMemorySynced = true;
        return { rates: valid, fromCache: true };
      }
    } else {
      const valid = normalizeRatesPayload(parsed);
      if (valid) {
        inMemoryRates = valid;
        inMemorySynced = true;
        return { rates: valid, fromCache: true };
      }
    }
  } catch {
    // ignore storage / parse errors
  }
  return { rates: null, fromCache: false };
}

function notifyListeners() {
  const payload: ListenerPayload = { rates: inMemoryRates, synced: inMemorySynced };
  listeners.forEach((cb) => cb(payload));
}

export async function fetchLiveRatesFromAppsScript(timeoutMs = 5000): Promise<LiveRatesMap | null> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') return null;
  if (fetchPromise) return fetchPromise;

  fetchPromise = (async () => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeoutMs);

    try {
      const sep = APPS_SCRIPT_WEBHOOK_URL.includes('?') ? '&' : '?';
      const url = `${APPS_SCRIPT_WEBHOOK_URL}${sep}action=rates`;
      const res = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });

      if (!res.ok) return null;
      const json = (await res.json()) as unknown;
      const valid = normalizeRatesPayload(json);
      if (!valid) return null;

      inMemoryRates = valid;
      inMemorySynced = true;

      try {
        const envelope: StoredRatesEnvelope = {
          rates: valid,
          syncedAt: Date.now(),
        };
        window.localStorage.setItem(LIVE_RATES_CACHE_KEY, JSON.stringify(envelope));
      } catch {
        // ignore quota errors
      }

      notifyListeners();
      return valid;
    } catch {
      // Offline, timeout, or unreachable — preserve cached rates or built-in defaults
      return null;
    } finally {
      window.clearTimeout(timer);
      fetchPromise = null;
    }
  })();

  return fetchPromise;
}

export function getLiveRate(
  liveRates: LiveRatesMap | null | undefined,
  tradeKeys: string[],
  rateKeys: string[],
  fallback: number,
  allowZero = false
): number {
  if (!liveRates) return fallback;
  for (const tKey of tradeKeys) {
    const bucket = liveRates[tKey];
    if (!bucket) continue;
    for (const rKey of rateKeys) {
      const val = bucket[rKey];
      if (typeof val === 'number' && Number.isFinite(val)) {
        if (allowZero ? val >= 0 : val > 0) {
          return val;
        }
      }
    }
  }
  return fallback;
}

export function useLiveCalcRates(): {
  liveRates: LiveRatesMap | null;
  isRatesSynced: boolean;
} {
  const [state, setState] = useState<ListenerPayload>(() => {
    const cached = loadCachedLiveRates();
    return {
      rates: cached.rates,
      synced: inMemorySynced || cached.fromCache,
    };
  });

  useEffect(() => {
    const handler = (next: ListenerPayload) => setState(next);
    listeners.add(handler);
    void fetchLiveRatesFromAppsScript(5000);
    return () => {
      listeners.delete(handler);
    };
  }, []);

  return {
    liveRates: state.rates,
    isRatesSynced: state.synced,
  };
}
