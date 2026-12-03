import type { BrandConfig } from './brand';

/**
 * Preset A: FitOutSmart Kenya
 * Focused on interior gypsum ceilings, kitchen cabinetry, wardrobes, and feature walls.
 */
export const FITOUTSMART_KENYA_PRESET: BrandConfig = {
  appName: 'FitOutSmart Kenya',
  tagline: 'Interior Gypsum, Cabinetry & Fit-Out Studio',
  supportEmail: 'hello@fitoutsmart.co.ke',
  whatsappNumber: '254740692214',
  whatsappDisplay: '+254 740 692 214',
  whatsappBaseUrl: 'https://wa.me/254740692214',
  siteUrl: 'https://fitoutsmart.netlify.app',
  defaultCurrency: {
    code: 'KES',
    symbol: 'KSh',
    locale: 'en-KE',
  },
  unitSystem: 'metric',
  complianceBadge: 'KRA eTIMS Fiscal QR Verification Seal',
  enableComplianceBadge: true,
  appsScriptWebhookUrl: 'https://script.google.com/macros/s/YOUR_SCRIPT_ID/exec',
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

/**
 * Preset B: QuoteSnap Global SaaS (US / UK / CA / AU Trade Contractors)
 * Uses USD and Imperial (sq ft / linear ft) with compliance badge disabled.
 */
export const QUOTESNAP_GLOBAL_PRESET: BrandConfig = {
  appName: 'QuoteSnap Pro',
  tagline: 'Contractor Material & Labor Estimating Studio',
  supportEmail: 'support@quotesnappro.com',
  whatsappNumber: '15550199999',
  whatsappDisplay: '+1 (555) 019-9999',
  whatsappBaseUrl: 'https://wa.me/15550199999',
  siteUrl: 'https://quotesnappro.com',
  defaultCurrency: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
  },
  unitSystem: 'imperial',
  complianceBadge: 'Verified Contractor Estimate',
  enableComplianceBadge: false,
  appsScriptWebhookUrl: 'https://script.google.com/macros/s/YOUR_GLOBAL_WEBHOOK/exec',
  paystackLinks: {
    tier250: 'https://checkout.stripe.com/pay/tier-basic',
    tier350: 'https://checkout.stripe.com/pay/tier-standard',
    tier500: 'https://checkout.stripe.com/pay/tier-pro',
    tier750: 'https://checkout.stripe.com/pay/tier-commercial',
    tier1000: 'https://checkout.stripe.com/pay/tier-enterprise',
    interior350: 'https://checkout.stripe.com/pay/interior-standard',
    interior500: 'https://checkout.stripe.com/pay/interior-pro',
    interior750: 'https://checkout.stripe.com/pay/interior-commercial',
  },
};
