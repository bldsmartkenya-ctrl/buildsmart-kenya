import { APPS_SCRIPT_WEBHOOK_URL, buildPaystackUrl } from '../data/trades';
import { BRAND_CONFIG } from '../config/brand';

export interface PaystackConfigResponse {
  autoVerifyAvailable: boolean;
}

export interface PaystackInitResult {
  fallbackShop: boolean;
  authorizationUrl: string;
  reference: string;
  message?: string;
}

export interface PaystackVerifyResult {
  verified: boolean;
  autoVerifyAvailable: boolean;
  reference?: string;
  amountKsh?: number;
  paidAt?: string;
  channel?: string;
  quoteId?: string | null;
  status?: string;
  message?: string;
  error?: string;
}

let cachedConfig: PaystackConfigResponse | null = null;

export async function getPaystackConfig(): Promise<PaystackConfigResponse> {
  if (cachedConfig) return cachedConfig;
  try {
    const res = await fetch('/api/paystack/config');
    if (!res.ok) return { autoVerifyAvailable: false };
    const data = (await res.json()) as PaystackConfigResponse;
    cachedConfig = { autoVerifyAvailable: Boolean(data.autoVerifyAvailable) };
    return cachedConfig;
  } catch {
    return { autoVerifyAvailable: false };
  }
}

export async function initializePaystackTransaction(params: {
  email: string;
  amountKsh: number;
  reference: string;
  quoteId?: string;
  label: string;
  fallbackPayUrl: string;
}): Promise<PaystackInitResult> {
  const fallbackUrl = buildPaystackUrl(params.fallbackPayUrl, params.email);
  try {
    const cfg = await getPaystackConfig();
    if (!cfg.autoVerifyAvailable) {
      return {
        fallbackShop: true,
        authorizationUrl: fallbackUrl,
        reference: params.reference,
      };
    }

    const callbackUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}?quote_id=${encodeURIComponent(
            params.quoteId || ''
          )}`
        : '';

    const res = await fetch('/api/paystack/initialize', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: params.email.trim(),
        amountKsh: params.amountKsh,
        reference: params.reference,
        quoteId: params.quoteId || '',
        label: params.label,
        callbackUrl,
      }),
    });
    const data = (await res.json()) as {
      fallbackShop?: boolean;
      authorizationUrl?: string;
      reference?: string;
      message?: string;
    };

    if (!res.ok || data.fallbackShop || !data.authorizationUrl) {
      return {
        fallbackShop: true,
        authorizationUrl: fallbackUrl,
        reference: params.reference,
        message: data.message,
      };
    }

    return {
      fallbackShop: false,
      authorizationUrl: data.authorizationUrl,
      reference: data.reference || params.reference,
    };
  } catch {
    return {
      fallbackShop: true,
      authorizationUrl: fallbackUrl,
      reference: params.reference,
    };
  }
}

export async function verifyPaystackTransaction(
  reference: string,
  quoteId?: string
): Promise<PaystackVerifyResult> {
  const cleanRef = reference.trim();
  if (!cleanRef) {
    return {
      verified: false,
      autoVerifyAvailable: false,
      error: 'Please enter a Paystack transaction reference.',
    };
  }

  try {
    const qs = new URLSearchParams({ reference: cleanRef });
    if (quoteId) qs.set('quoteId', quoteId);
    const res = await fetch(`/api/paystack/verify?${qs.toString()}`);
    const data = (await res.json()) as PaystackVerifyResult;
    return data;
  } catch {
    return {
      verified: false,
      autoVerifyAvailable: false,
      error: 'Network error verifying Paystack transaction.',
    };
  }
}

export async function postAppsScriptLead(payload: Record<string, unknown>): Promise<void> {
  try {
    await fetch(APPS_SCRIPT_WEBHOOK_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        ...payload,
        secret: BRAND_CONFIG.appsScriptWebhookSecret,
      }),
    });
  } catch {
    // Opaque no-cors request or offline; UI handles fallback gracefully
  }
}
