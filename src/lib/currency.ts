export type CurrencyCode = 'KES' | 'USD' | 'GBP' | 'EUR';

export interface CurrencyInfo {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateToKes: number; // 1 USD = approx 130 KES
}

export const CURRENCIES: Record<CurrencyCode, CurrencyInfo> = {
  KES: { code: 'KES', symbol: 'KSh', name: 'Kenyan Shilling', rateToKes: 1 },
  USD: { code: 'USD', symbol: '$', name: 'US Dollar', rateToKes: 130 },
  GBP: { code: 'GBP', symbol: '£', name: 'British Pound', rateToKes: 165 },
  EUR: { code: 'EUR', symbol: '€', name: 'Euro', rateToKes: 140 },
};

const STORAGE_KEY = 'buildsmart_currency_v1';

export function getStoredCurrency(): CurrencyCode {
  if (typeof window === 'undefined') return 'KES';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw && raw in CURRENCIES) {
      return raw as CurrencyCode;
    }
  } catch {
    // ignore
  }
  return 'KES';
}

export function setStoredCurrency(code: CurrencyCode) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // ignore
  }
}

export function convertFromKes(amountKes: number, currency: CurrencyCode): number {
  const info = CURRENCIES[currency] || CURRENCIES.KES;
  return amountKes / info.rateToKes;
}

export function formatCurrency(amountKes: number, currency: CurrencyCode = 'KES'): string {
  const info = CURRENCIES[currency] || CURRENCIES.KES;
  const converted = convertFromKes(amountKes, currency);
  return `${info.symbol} ${Math.round(converted).toLocaleString()}`;
}
