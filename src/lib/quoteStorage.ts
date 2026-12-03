import type { StoredQuote } from '../types/quote';

const QUOTES_KEY = 'bsk_standalone_quotes_v1';
const PASSCODE_KEY = 'bsk_standalone_owner_passcode_v1';

export function loadStoredQuotes(): StoredQuote[] {
  try {
    const raw = localStorage.getItem(QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStoredQuote(quote: StoredQuote): StoredQuote[] {
  const existing = loadStoredQuotes().filter((q) => q.id !== quote.id);
  const updated = [quote, ...existing].slice(0, 100);
  try {
    localStorage.setItem(QUOTES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function updateStoredQuote(id: string, patch: Partial<StoredQuote>): StoredQuote[] {
  const updated = loadStoredQuotes().map((q) => (q.id === id ? { ...q, ...patch } : q));
  try {
    localStorage.setItem(QUOTES_KEY, JSON.stringify(updated));
  } catch {
    // ignore storage quota errors
  }
  return updated;
}

export function hasOwnerPasscode(): boolean {
  try {
    return Boolean(localStorage.getItem(PASSCODE_KEY));
  } catch {
    return false;
  }
}

export function saveOwnerPasscode(passcode: string): void {
  try {
    localStorage.setItem(PASSCODE_KEY, passcode);
  } catch {
    // ignore
  }
}

export function verifyOwnerPasscode(passcode: string): boolean {
  try {
    const stored = localStorage.getItem(PASSCODE_KEY);
    return stored === passcode;
  } catch {
    return false;
  }
}
