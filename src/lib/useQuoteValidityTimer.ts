import { useCallback, useEffect, useState } from 'react';
import { fetchLiveRatesFromAppsScript } from './liveRates';

export const QUOTE_VALIDITY_DURATION_SECONDS = 30 * 60; // 30 minutes
export const QUOTE_VALIDITY_WARNING_SECONDS = 5 * 60; // Final 5 minutes warning
const STORAGE_KEY = 'buildsmart_quote_offer_expires_at_v1';

let sharedExpiresAt: number | null = null;
let sharedLastRefreshedAt: number | null = null;
const expiryListeners = new Set<() => void>();

function readInitialExpiresAt(): number {
  if (sharedExpiresAt !== null) return sharedExpiresAt;
  const now = Date.now();
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) {
          // Restore existing deadline if still valid or recently expired within this session
          sharedExpiresAt = parsed;
          return sharedExpiresAt;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  const fresh = now + QUOTE_VALIDITY_DURATION_SECONDS * 1000;
  sharedExpiresAt = fresh;
  persistExpiresAt(fresh);
  return fresh;
}

function persistExpiresAt(ts: number) {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, String(ts));
  } catch {
    // ignore storage errors
  }
}

function notifyExpiryListeners() {
  expiryListeners.forEach((fn) => fn());
}

export function formatCountdownMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface QuoteValidityTimerState {
  remainingSeconds: number;
  formattedTime: string;
  isExpired: boolean;
  isWarning: boolean;
  isRefreshing: boolean;
  lastRefreshedAt: number | null;
  refreshQuote: () => Promise<void>;
}

export function useQuoteValidityTimer(isPaidUnlocked = false): QuoteValidityTimerState {
  const [expiresAt, setExpiresAt] = useState<number>(() => readInitialExpiresAt());
  const [now, setNow] = useState<number>(() => Date.now());
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number | null>(
    () => sharedLastRefreshedAt
  );

  useEffect(() => {
    const syncFromShared = () => {
      if (sharedExpiresAt !== null) {
        setExpiresAt(sharedExpiresAt);
      }
      setLastRefreshedAt(sharedLastRefreshedAt);
      setNow(Date.now());
    };

    expiryListeners.add(syncFromShared);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        setNow(Date.now());
      }
    };

    const intervalId = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      expiryListeners.delete(syncFromShared);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, []);

  const rawRemainingSeconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const isExpired = false;
  const isWarning =
    !isPaidUnlocked &&
    rawRemainingSeconds > 0 &&
    rawRemainingSeconds <= QUOTE_VALIDITY_WARNING_SECONDS;

  const refreshQuote = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await fetchLiveRatesFromAppsScript(5000);
    } finally {
      const refreshedNow = Date.now();
      const nextExpiry = refreshedNow + QUOTE_VALIDITY_DURATION_SECONDS * 1000;
      sharedExpiresAt = nextExpiry;
      sharedLastRefreshedAt = refreshedNow;
      persistExpiresAt(nextExpiry);
      setExpiresAt(nextExpiry);
      setLastRefreshedAt(refreshedNow);
      setNow(refreshedNow);
      setIsRefreshing(false);
      notifyExpiryListeners();
    }
  }, []);

  return {
    remainingSeconds: rawRemainingSeconds,
    formattedTime: formatCountdownMMSS(rawRemainingSeconds),
    isExpired,
    isWarning,
    isRefreshing,
    lastRefreshedAt,
    refreshQuote,
  };
}
