export type UnitSystem = 'metric' | 'imperial';

export interface BrandCurrencyConfig {
  code: string;
  symbol: string;
  locale: string;
}

export interface BrandConfig {
  appName: string;
  tagline: string;
  supportEmail: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  whatsappBaseUrl: string;
  siteUrl: string;
  defaultCurrency: BrandCurrencyConfig;
  unitSystem: UnitSystem;
  complianceBadge: string;
  enableComplianceBadge: boolean;
  appsScriptWebhookUrl: string;
  appsScriptWebhookSecret: string;
  paystackLinks: {
    tier250: string;
    tier350: string;
    tier500: string;
    tier750: string;
    tier1000: string;
    interior350: string;
    interior500: string;
    interior750: string;
  };
}

export const BRAND_CONFIG: BrandConfig = {
  appName: 'BuildSmart Kenya',
  tagline: 'Construction & Interior Cost Studio',
  supportEmail: 'bldsmartkenya@gmail.com',
  whatsappNumber: '254740692214',
  whatsappDisplay: '+254 740 692 214',
  whatsappBaseUrl: 'https://wa.me/254740692214',
  siteUrl: 'https://buildsmartkenya254.netlify.app',
  defaultCurrency: {
    code: 'KES',
    symbol: 'KSh',
    locale: 'en-KE',
  },
  unitSystem: 'metric',
  complianceBadge: 'KRA eTIMS Fiscal QR Verification Seal',
  enableComplianceBadge: true,
  appsScriptWebhookUrl:
    'https://script.google.com/macros/s/AKfycbz9AjutPLF0k_ZQUSnymBmqa681TveAcaZeXlZbKQNo3DmaRiTJvG1UiLbR1fJo8cZMRw/exec',
  appsScriptWebhookSecret: 'bsk_live_2026_kenya_sec_9f4a2c8e',
  paystackLinks: {
    tier250: 'https://paystack.shop/pay/jf4o0u5qll',
    tier350: 'https://paystack.shop/pay/hqopc4i7va',
    tier500: 'https://paystack.shop/pay/15ybf25maj',
    tier750: 'https://paystack.shop/pay/6j4gat54-m',
    tier1000: 'https://paystack.shop/pay/1-a7radhbd',
    interior350: 'https://paystack.shop/pay/1suxw428h-',
    interior500: 'https://paystack.shop/pay/15ybf25maj',
    interior750: 'https://paystack.shop/pay/6j4gat54-m',
  },
};

export function formatMoney(
  amount: number,
  currency: BrandCurrencyConfig = BRAND_CONFIG.defaultCurrency
): string {
  const safeAmount = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `${currency.symbol} ${safeAmount.toLocaleString(currency.locale)}`;
}

export function formatAreaUnit(unitSystem: UnitSystem = BRAND_CONFIG.unitSystem): string {
  return unitSystem === 'imperial' ? 'sq ft' : 'm²';
}

export function formatLinearUnit(unitSystem: UnitSystem = BRAND_CONFIG.unitSystem): string {
  return unitSystem === 'imperial' ? 'linear ft' : 'm';
}
