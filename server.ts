import 'dotenv/config';
import crypto from 'crypto';
import express, { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface StoredQuoteItem {
  description: string;
  quantity: string;
  unit: string;
  estimatedKsh: number;
  category: 'materials' | 'labour';
}

export interface StoredQuote {
  id: string;
  quoteNumber: string;
  createdAt: number;
  releaseAt: number;
  dispatchedAt: number | null;
  status: 'held' | 'dispatched';
  manualHold: boolean;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  tradeId: string;
  tradeName: string;
  measurement: number;
  unitLabel: string;
  finishTier: string;
  regionName: string;
  siteLocation?: string;
  projectNotes?: string;
  brandName: string;
  tagline: string;
  contact: string;
  emblemStyle: string;
  paletteId: string;
  items: StoredQuoteItem[];
  materialsTotal: number;
  labourTotal: number;
  grandTotal: number;
  ownerEmailedAt?: number | null;
  customerEmailedAt?: number | null;
  paymentRef?: string;
  partner?: string;
  whiteLabel?: boolean;
  studioName?: string;
  floorPlanRef?: string;
  financingMode?: string;
  financingSummary?: string;
}

interface DispatchSettings {
  autoSendAfterHold: boolean;
  holdSeconds: number;
}

const DATA_DIR = path.join('/tmp', 'buildsmart-kenya');
const DATA_FILE = path.join(DATA_DIR, 'quotes-store.json');

interface OwnerAuthRecord {
  salt: string;
  hash: string;
  claimedAt: number;
}

interface StoreData {
  settings: DispatchSettings;
  quotes: StoredQuote[];
  ownerAuth?: OwnerAuthRecord | null;
  vendorPrices: Record<string, number>;
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && Array.isArray(parsed.quotes) && parsed.settings) {
        return {
          ...parsed,
          vendorPrices: parsed.vendorPrices || {
            cement_bag: 760,
            sand_tonne: 3000,
            ballast_tonne: 2400,
            rebar_m: 350,
            mabati_sqm: 635,
            cabro_sqm: 950,
            paint_ltr: 650,
          },
        };
      }
    }
  } catch {
    // Fall through to clean initial state
  }
  return {
    settings: {
      autoSendAfterHold: true,
      holdSeconds: 120,
    },
    quotes: [],
    ownerAuth: null,
    vendorPrices: {
      cement_bag: 760,
      sand_tonne: 3000,
      ballast_tonne: 2400,
      rebar_m: 350,
      mabati_sqm: 635,
      cabro_sqm: 950,
      paint_ltr: 650,
    },
  };
}

function saveStore(data: StoreData) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch {
    // Keep operating in memory if filesystem write fails
  }
}

const store: StoreData = loadStore();

// Server-side signing secret for Owner Desk session Bearer tokens
const OWNER_SESSION_SECRET =
  process.env.OWNER_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const OWNER_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

function scryptHash(passcode: string, salt: string): string {
  return crypto.scryptSync(passcode, salt, 64).toString('hex');
}

function safeEqualString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function isOwnerPasscodeConfigured(): boolean {
  return Boolean(
    process.env.OWNER_PASSCODE?.trim() ||
      (store.ownerAuth?.hash && store.ownerAuth?.salt)
  );
}

function verifyOwnerPasscode(candidate: string): boolean {
  const envPass = process.env.OWNER_PASSCODE?.trim();
  if (envPass) {
    return safeEqualString(candidate, envPass);
  }
  if (store.ownerAuth?.hash && store.ownerAuth?.salt) {
    const derived = scryptHash(candidate, store.ownerAuth.salt);
    const bufA = Buffer.from(derived, 'hex');
    const bufB = Buffer.from(store.ownerAuth.hash, 'hex');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
  }
  return false;
}

function issueOwnerToken(): string {
  const payload = Buffer.from(
    JSON.stringify({ role: 'owner', exp: Date.now() + OWNER_TOKEN_TTL_MS }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', OWNER_SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyOwnerToken(token: string | undefined): boolean {
  if (!token || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', OWNER_SESSION_SECRET)
    .update(payload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf-8')
    ) as { role?: string; exp?: number };
    return (
      parsed.role === 'owner' &&
      typeof parsed.exp === 'number' &&
      Date.now() < parsed.exp
    );
  } catch {
    return false;
  }
}

function extractOwnerToken(req: Request, allowAuthHeader: boolean): string | undefined {
  const ownerHeader = req.headers['x-owner-authorization'];
  if (typeof ownerHeader === 'string' && ownerHeader.startsWith('Bearer ')) {
    return ownerHeader.slice('Bearer '.length).trim();
  }
  if (allowAuthHeader) {
    const authHeader = req.headers.authorization;
    if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
      return authHeader.slice('Bearer '.length).trim();
    }
  }
  return undefined;
}

function requireOwnerAuth(allowAuthHeader = true) {
  return (req: Request, res: Response, next: NextFunction) => {
    const token = extractOwnerToken(req, allowAuthHeader);
    if (!verifyOwnerToken(token)) {
      res.status(401).json({
        error: 'Owner authentication required to access the Dispatch Desk.',
      });
      return;
    }
    next();
  };
}

function processDueQuotes() {
  if (!store.settings.autoSendAfterHold) return;
  const now = Date.now();
  let changed = false;
  for (const q of store.quotes) {
    if (q.status === 'held' && !q.manualHold && now >= q.releaseAt) {
      q.status = 'dispatched';
      q.dispatchedAt = now;
      changed = true;
    }
  }
  if (changed) {
    saveStore(store);
  }
}

// Run 2-minute hold release check every 2 seconds
setInterval(processDueQuotes, 2000);

function sanitizeQuoteForCustomer(q: StoredQuote) {
  processDueQuotes();
  if (q.status === 'dispatched') {
    return q;
  }
  // While held, redact individual KSh line totals so customer waits for release
  return {
    ...q,
    items: q.items.map((item) => ({
      ...item,
      estimatedKsh: 0,
    })),
    materialsTotal: 0,
    labourTotal: 0,
    grandTotal: 0,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function stripXss(value: unknown, maxLength = 250): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/\bon\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength);
}

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function extractCleanBase64Png(dataUrl: unknown): string | null {
  if (typeof dataUrl !== 'string' || !dataUrl) return null;
  const match = dataUrl.match(/^data:image\/png;base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  // Cap attachment at ~2.5 MB decoded
  if (match[1].length > 3_500_000) return null;
  return match[1];
}

function wrapBase64Lines(b64: string): string {
  return b64.replace(/.{1,76}/g, '$&\r\n').trimEnd();
}

function buildQuoteHtmlEmail(q: StoredQuote, hasInlineLogo: boolean, recipientType: 'owner' | 'customer'): string {
  const rows = q.items
    .map(
      (item) => `
      <tr style="border-bottom:1px solid #e2e8f0;background:${item.category === 'labour' ? '#fffbeb' : '#ffffff'};">
        <td style="padding:10px 14px;color:#1e293b;font-size:13px;">${escapeHtml(item.description)}</td>
        <td style="padding:10px 14px;text-align:right;color:#475569;font-size:13px;white-space:nowrap;">${escapeHtml(item.quantity)} ${escapeHtml(item.unit)}</td>
        <td style="padding:10px 14px;text-align:right;color:#0f172a;font-weight:700;font-size:13px;white-space:nowrap;">KES ${Number(item.estimatedKsh).toLocaleString()}</td>
      </tr>`
    )
    .join('');

  const bannerNote =
    recipientType === 'owner'
      ? `<div style="background:#fef3c7;border:1px solid #f59e0b;border-radius:8px;padding:12px 16px;margin-bottom:16px;color:#78350f;font-size:13px;">
           <strong>New Customer Quote Request (Owner Copy):</strong> Customer <strong>${escapeHtml(q.customerName)}</strong> (${escapeHtml(q.customerEmail)} · ${escapeHtml(q.customerPhone)}) submitted this request. Their quote is held for review in your Owner Dispatch Desk.
         </div>`
      : `<div style="background:#ecfdf5;border:1px solid #10b981;border-radius:8px;padding:12px 16px;margin-bottom:16px;color:#065f46;font-size:13px;">
           <strong>Official Verified Quotation:</strong> Thank you for choosing BuildSmart Kenya. Your branded quote and custom architectural logo are enclosed below.
         </div>`;

  return `<!doctype html>
<html>
<body style="margin:0;padding:24px;background:#f8fafc;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
  <div style="max-width:680px;margin:0 auto;">
    ${bannerNote}
    <div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:12px;overflow:hidden;">
      <div style="background:#0B192C;border-bottom:4px solid #D4AF37;padding:20px 24px;color:#ffffff;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="vertical-align:middle;">
              ${
                hasInlineLogo
                  ? `<img src="cid:brandlogo" alt="${escapeHtml(q.brandName)} Logo" width="60" height="60" style="display:inline-block;vertical-align:middle;margin-right:14px;border-radius:50%;" />`
                  : ''
              }
              <div style="display:inline-block;vertical-align:middle;">
                <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#F3E5AB;">${escapeHtml(q.tagline || 'OFFICIAL MATERIALS & LABOUR QUOTATION')}</div>
                <div style="font-size:20px;font-weight:800;color:#ffffff;margin-top:2px;">${escapeHtml(q.brandName.toUpperCase())}</div>
                <div style="font-size:12px;color:#cbd5e1;margin-top:2px;">${escapeHtml(q.contact || 'KENYA · OFFICIAL ESTIMATE')}</div>
              </div>
            </td>
            <td style="text-align:right;vertical-align:middle;">
              <div style="font-size:12px;font-weight:700;color:#F3E5AB;">${escapeHtml(q.quoteNumber)}</div>
              <div style="font-size:11px;color:#cbd5e1;margin-top:3px;">${escapeHtml(q.tradeName)}</div>
            </td>
          </tr>
        </table>
      </div>

      <div style="padding:14px 24px;background:#f1f5f9;border-bottom:1px solid #e2e8f0;font-size:12px;color:#475569;line-height:1.6;">
        <div><strong>Prepared for:</strong> ${escapeHtml(q.customerName)} (${escapeHtml(q.customerEmail)} · ${escapeHtml(q.customerPhone)})</div>
        <div><strong>Scope:</strong> ${q.measurement} ${escapeHtml(q.unitLabel)} (${escapeHtml(q.finishTier)}) · ${escapeHtml(q.regionName)}${q.siteLocation ? ` — ${escapeHtml(q.siteLocation)}` : ''}</div>
        ${q.projectNotes ? `<div><strong>Project Notes:</strong> ${escapeHtml(q.projectNotes)}</div>` : ''}
      </div>

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
        <thead>
          <tr style="background:#ffffff;border-bottom:2px solid #e2e8f0;font-size:11px;text-transform:uppercase;color:#64748b;">
            <th style="padding:10px 14px;text-align:left;">Item Description</th>
            <th style="padding:10px 14px;text-align:right;">Qty</th>
            <th style="padding:10px 14px;text-align:right;">Estimated KSh</th>
          </tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>

      <div style="background:#0f172a;color:#ffffff;padding:18px 24px;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="font-size:12px;color:#cbd5e1;">
              Materials: <strong style="color:#ffffff;">KES ${q.materialsTotal.toLocaleString()}</strong>
              &nbsp;&nbsp;|&nbsp;&nbsp;
              Labour: <strong style="color:#ffffff;">KES ${q.labourTotal.toLocaleString()}</strong>
            </td>
            <td style="text-align:right;">
              <div style="font-size:11px;color:#94a3b8;text-transform:uppercase;">Estimated Total</div>
              <div style="font-size:20px;font-weight:800;color:#F3E5AB;">KES ${q.grandTotal.toLocaleString()}</div>
            </td>
          </tr>
        </table>
      </div>
    </div>
    <p style="font-size:12px;color:#64748b;margin-top:14px;">
      Attached: High-resolution Branded Quote &amp; Generated Logo sheet (${escapeHtml(q.quoteNumber)}). Reply to this email or <a href="https://wa.me/254740692214" style="color:#0B192C;font-weight:700;">message us on WhatsApp</a> to confirm dispatch.
    </p>
  </div>
</body>
</html>`;
}

type AdvisorRoleId = 'estimator' | 'brand_pitch' | 'site_advisor';

const ADVISOR_SYSTEM_INSTRUCTIONS: Record<AdvisorRoleId, string> = {
  estimator: `You are the BuildSmart Kenya Quantity & Material Estimator. You help homeowners, contractors, and Kenyan hardware shops estimate construction materials, quantities, wastage margins, and Kenyan Shilling (KES) budgeting across 7 trades: Roofing, Foundation & Slab, Cabro Paving, Septic & Biodigester, Painting & Finishes, Doors & Windows, and Full House Builds.
- Always use metric units (m², linear metres, bags of 50kg cement, 12m rebar lengths, 3m mabati sheets) and Kenyan Shillings (KES).
- Explain practical Kenyan trade specs clearly (e.g. 28G vs 30G box-profile mabati, 1:2:4 structural concrete, Y10/Y12 D12 steel, quarry dust & 60mm vs 80mm cabro blocks).
- Keep answers structured, concise, and practical. Remind users that formal verified quotes are submitted through the BuildSmart Kenya Quote Studio form and held briefly before PDF dispatch.`,
  brand_pitch: `You are the BuildSmart Kenya Hardware Brand & Order-Closing Specialist. You help hardware shop owners, timber yards, and building contractors present professional branded quotations with auto-generated architectural logos so clients finalize orders immediately.
- Help users craft high-trust, concise WhatsApp and email follow-up messages, company taglines, and 7-day rate-lock pitches in Kenyan business English.
- Emphasize transparent itemized KES pricing, M-Pesa/bank confirmation steps, and same-day or next-day hardware dispatch across Kenyan counties.
- Keep responses crisp and ready to copy-paste.`,
  site_advisor: `You are the BuildSmart Kenya Site & Contractor Advisor. You advise Kenyan builders and site supervisors on practical execution details: foundation trench depths, damp-proof course (DPC) and membrane placement, septic tank & soak-pit waterproofing, concrete curing schedules, roof truss spacing, and reasonable fundi/labour timelines.
- Tailor advice to Kenyan site conditions (black cotton soil vs red volcanic soil, coastal humidity in Mombasa, highland rains in Kiambu/Nyeri).
- Keep guidance actionable, concise, and focused on preventing material waste and rework.`,
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  // 1. HTTP Security Headers (keep HTML embeddable in preview iframes; lock down /api routes)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use('/api', (_req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  app.use(
    express.json({
      limit: '4mb',
      verify: (req, _res, buf) => {
        (req as Request & { rawBody?: Buffer }).rawBody = buf;
      },
    })
  );

  // 2. Sliding-Window In-Memory Rate Limiting
  interface RateLimitRecord {
    count: number;
    resetAt: number;
  }
  const rateLimitStore = new Map<string, RateLimitRecord>();

  // Prune expired buckets every 3 minutes
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of rateLimitStore.entries()) {
      if (val.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }, 3 * 60 * 1000);

  function rateLimiter(options: { windowMs: number; max: number; message?: string }) {
    const {
      windowMs,
      max,
      message = 'Too many requests. Please wait a moment before trying again.',
    } = options;
    return (req: Request, res: Response, next: NextFunction) => {
      const forwarded = req.headers['x-forwarded-for'];
      const ip =
        (typeof forwarded === 'string' ? forwarded.split(',')[0] : req.socket.remoteAddress) ||
        'unknown';
      const key = `${req.baseUrl || req.path}:${ip}`;
      const now = Date.now();
      const record = rateLimitStore.get(key);

      if (!record || record.resetAt <= now) {
        rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
        return next();
      }

      record.count += 1;
      if (record.count > max) {
        const retryAfterSeconds = Math.max(1, Math.ceil((record.resetAt - now) / 1000));
        res.setHeader('Retry-After', String(retryAfterSeconds));
        res.status(429).json({
          error: message,
          retryAfter: retryAfterSeconds,
        });
        return;
      }

      next();
    };
  }

  // Global API Rate Limiter: 120 req / 60 seconds
  const apiLimiter = rateLimiter({ windowMs: 60 * 1000, max: 120 });
  // Strict Rate Limiter for Sensitive Actions (Payments, Quote Posting, Login): 30 req / 60 seconds
  const sensitiveLimiter = rateLimiter({
    windowMs: 60 * 1000,
    max: 30,
    message: 'Too many requests for this operation. Please slow down and try again shortly.',
  });
  // Brute-force protection on Owner Login: 10 attempts / 60 seconds
  const loginLimiter = rateLimiter({
    windowMs: 60 * 1000,
    max: 10,
    message: 'Too many login attempts. Please wait 60 seconds before trying again.',
  });

  app.use('/api', apiLimiter);

  // Paystack API status & automated verification endpoints
  app.get('/api/paystack/config', (_req, res) => {
    const hasSecret = Boolean(process.env.PAYSTACK_SECRET_KEY?.trim());
    res.json({
      autoVerifyAvailable: hasSecret,
    });
  });

  app.post('/api/paystack/initialize', sensitiveLimiter, async (req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    if (!secretKey) {
      res.json({ fallbackShop: true });
      return;
    }

    const body = req.body ?? {};
    const email = String(body.email ?? '').trim();
    const amountKsh = Number(body.amountKsh);
    const quoteId = String(body.quoteId ?? '').trim();
    const label = String(body.label ?? 'BuildSmart Kenya Schedule').trim().slice(0, 120);
    const callbackUrl = String(body.callbackUrl ?? '').trim();
    const reference =
      String(body.reference ?? '')
        .trim()
        .replace(/[^a-zA-Z0-9._-]/g, '-') || `BSK-${Date.now()}`;

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address before paying.' });
      return;
    }
    if (!Number.isFinite(amountKsh) || amountKsh < 50 || amountKsh > 500000) {
      res.status(400).json({ error: 'Invalid payment amount.' });
      return;
    }

    try {
      const initPayload: Record<string, unknown> = {
        email,
        amount: Math.round(amountKsh * 100),
        currency: 'KES',
        reference,
        channels: ['mobile_money', 'card'],
        metadata: {
          quoteId,
          label,
        },
      };
      if (callbackUrl && callbackUrl.startsWith('http')) {
        initPayload.callback_url = callbackUrl;
      }

      const psRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${secretKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(initPayload),
      });

      const psData = (await psRes.json()) as {
        status?: boolean;
        message?: string;
        data?: { authorization_url?: string; reference?: string };
      };

      if (!psRes.ok || !psData.status || !psData.data?.authorization_url) {
        res.json({
          fallbackShop: true,
          message: psData.message || 'Falling back to Paystack Shop checkout.',
        });
        return;
      }

      res.json({
        fallbackShop: false,
        authorizationUrl: psData.data.authorization_url,
        reference: psData.data.reference || reference,
      });
    } catch {
      res.json({ fallbackShop: true });
    }
  });

  app.get('/api/paystack/verify', sensitiveLimiter, async (req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    const reference = String(req.query.reference ?? '').trim();
    const quoteId = String(req.query.quoteId ?? '').trim();

    if (!reference || reference.length > 100) {
      res.status(400).json({ error: 'Missing or invalid Paystack reference.' });
      return;
    }

    if (!secretKey) {
      res.status(200).json({
        verified: false,
        autoVerifyAvailable: false,
        error: 'Paystack automatic API verification requires PAYSTACK_SECRET_KEY in server secrets.',
      });
      return;
    }

    try {
      const verifyRes = await fetch(
        `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
        {
          headers: {
            Authorization: `Bearer ${secretKey}`,
          },
        }
      );

      const verifyData = (await verifyRes.json()) as {
        status?: boolean;
        message?: string;
        data?: {
          status?: string;
          reference?: string;
          amount?: number;
          paid_at?: string;
          channel?: string;
          metadata?: { quoteId?: string };
        };
      };

      if (!verifyRes.ok || !verifyData.status || verifyData.data?.status !== 'success') {
        res.json({
          verified: false,
          autoVerifyAvailable: true,
          status: verifyData.data?.status || 'pending',
          message: verifyData.message || 'Payment not yet completed on Paystack.',
        });
        return;
      }

      const targetQuoteId = quoteId || verifyData.data?.metadata?.quoteId || '';
      const matched = store.quotes.find(
        (q) =>
          (targetQuoteId && q.id === targetQuoteId) ||
          q.quoteNumber === reference ||
          q.paymentRef === reference
      );

      if (matched) {
        matched.status = 'dispatched';
        matched.manualHold = false;
        matched.dispatchedAt = Date.now();
        matched.paymentRef = verifyData.data.reference || reference;
        saveStore(store);
      }

      res.json({
        verified: true,
        autoVerifyAvailable: true,
        reference: verifyData.data.reference || reference,
        amountKsh: Number(verifyData.data.amount || 0) / 100,
        paidAt: verifyData.data.paid_at || new Date().toISOString(),
        channel: verifyData.data.channel || 'paystack',
        quoteId: matched?.id || targetQuoteId || null,
      });
    } catch {
      res.status(502).json({ error: 'Could not reach Paystack verification API.' });
    }
  });

  app.post('/api/paystack/webhook', (req, res) => {
    const secretKey = process.env.PAYSTACK_SECRET_KEY?.trim();
    const signature = String(req.headers['x-paystack-signature'] ?? '');
    const rawBody = (req as Request & { rawBody?: Buffer }).rawBody;

    if (!secretKey || !rawBody || !signature) {
      res.status(401).json({ error: 'Unauthorized webhook request.' });
      return;
    }

    const expectedSig = crypto
      .createHmac('sha512', secretKey)
      .update(rawBody)
      .digest('hex');

    if (!safeEqualString(signature, expectedSig)) {
      res.status(401).json({ error: 'Invalid Paystack webhook signature.' });
      return;
    }

    const event = req.body as {
      event?: string;
      data?: {
        status?: string;
        reference?: string;
        metadata?: { quoteId?: string };
      };
    };

    if (event?.event === 'charge.success' && event.data?.status === 'success') {
      const ref = String(event.data.reference ?? '').trim();
      const quoteId = String(event.data.metadata?.quoteId ?? '').trim();
      const matched = store.quotes.find(
        (q) => (quoteId && q.id === quoteId) || (ref && q.quoteNumber === ref)
      );
      if (matched) {
        matched.status = 'dispatched';
        matched.manualHold = false;
        matched.dispatchedAt = Date.now();
        if (ref) matched.paymentRef = ref;
        saveStore(store);
      }
    }

    res.json({ received: true });
  });

  // Multi-turn Gemini chatbot endpoint (server-side proxy using gemini-4-hydrogen)
  app.post('/api/chat', async (req, res) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Please check your GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = req.body ?? {};
    const message = String(body.message ?? '').trim();
    const rawRole = String(body.role ?? 'estimator');
    const role: AdvisorRoleId =
      rawRole === 'brand_pitch' || rawRole === 'site_advisor'
        ? rawRole
        : 'estimator';
    const activeTrade = String(body.activeTrade ?? '').trim().slice(0, 80);

    if (!message) {
      res.status(400).json({ error: 'Please enter a message before sending.' });
      return;
    }
    if (message.length > 4000) {
      res.status(400).json({ error: 'Message is too long (maximum 4,000 characters).' });
      return;
    }

    const rawHistory: unknown[] = Array.isArray(body.history) ? body.history : [];
    const formattedHistory = rawHistory
      .slice(-20)
      .filter(
        (turn: unknown): turn is { role: 'user' | 'model'; text: string } =>
          Boolean(
            turn &&
              typeof turn === 'object' &&
              ((turn as { role?: unknown }).role === 'user' ||
                (turn as { role?: unknown }).role === 'model') &&
              typeof (turn as { text?: unknown }).text === 'string' &&
              (turn as { text: string }).text.trim().length > 0
          )
      )
      .map((turn: { role: 'user' | 'model'; text: string }) => ({
        role: turn.role,
        parts: [{ text: turn.text.slice(0, 4000) }],
      }));

    const systemInstruction = activeTrade
      ? `${ADVISOR_SYSTEM_INSTRUCTIONS[role]}\n\nCurrent trade selected by the user in Quote Studio: ${activeTrade}.`
      : ADVISOR_SYSTEM_INSTRUCTIONS[role];

    try {
      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history: formattedHistory,
        config: {
          systemInstruction,
        },
      });

      const response = await chat.sendMessage({ message });
      const reply = response.text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'The assistant returned an empty response. Please try again.',
        });
        return;
      }

      res.json({
        reply,
        model: 'gemini-4-hydrogen',
        role,
      });
    } catch (err: unknown) {
      const errMessage =
        err instanceof Error ? err.message : 'Unable to reach Gemini API.';
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      res.status(status >= 400 && status < 600 ? status : 500).json({
        error: errMessage,
      });
    }
  });

  // Owner authentication status, first-run claim, and login endpoints
  app.get('/api/owner/status', (req, res) => {
    const token = extractOwnerToken(req, true);
    res.json({
      needsSetup: !isOwnerPasscodeConfigured(),
      envControlled: Boolean(process.env.OWNER_PASSCODE?.trim()),
      authenticated: verifyOwnerToken(token),
    });
  });

  app.post('/api/owner/setup', (req, res) => {
    if (isOwnerPasscodeConfigured()) {
      res.status(409).json({
        error: 'Owner passcode has already been set. Please sign in instead.',
      });
      return;
    }
    const passcode = String(req.body?.passcode ?? '');
    if (passcode.trim().length < 6 || passcode.length > 128) {
      res.status(400).json({
        error: 'Owner passcode must be between 6 and 128 characters.',
      });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = scryptHash(passcode, salt);
    store.ownerAuth = { salt, hash, claimedAt: Date.now() };
    saveStore(store);
    res.status(201).json({ token: issueOwnerToken() });
  });

  app.post('/api/owner/login', loginLimiter, (req, res) => {
    if (!isOwnerPasscodeConfigured()) {
      res.status(409).json({
        error: 'Owner passcode is not configured yet. Complete first-run setup.',
      });
      return;
    }
    const passcode = String(req.body?.passcode ?? '');
    if (!verifyOwnerPasscode(passcode)) {
      res.status(401).json({ error: 'Incorrect owner passcode.' });
      return;
    }
    res.json({ token: issueOwnerToken() });
  });

  // Owner desk: list all quotes + current dispatch settings (protected)
  app.get('/api/quotes', requireOwnerAuth(true), (_req, res) => {
    processDueQuotes();
    res.json({
      settings: store.settings,
      quotes: [...store.quotes].sort((a, b) => b.createdAt - a.createdAt),
    });
  });

  // Customer submits a new quote request -> held for 2 minutes (120s)
  app.post('/api/quotes', sensitiveLimiter, (req, res) => {
    const body = req.body ?? {};
    const customerName = stripXss(body.customerName, 120);
    const customerEmail = String(body.customerEmail ?? '').trim().slice(0, 160);
    const customerPhone = stripXss(body.customerPhone, 30);
    const siteLocation = stripXss(body.siteLocation, 120);
    const projectNotes = stripXss(body.projectNotes, 600);
    const measurement = Number(body.measurement);
    const tradeId = String(body.tradeId ?? 'roof');

    if (!customerName || !customerEmail || !customerPhone || !siteLocation) {
      res.status(400).json({
        error: 'Please enter your name, email, WhatsApp phone, and site location.',
      });
      return;
    }

    if (!Number.isFinite(measurement) || (tradeId !== 'openings' && measurement <= 0) || measurement < 0) {
      res.status(400).json({
        error: 'Please enter your project measurement/size before submitting.',
      });
      return;
    }

    const now = Date.now();
    const holdMs = store.settings.holdSeconds * 1000;
    const id = `q_${crypto.randomUUID()}`;

    const quote: StoredQuote = {
      id,
      quoteNumber: String(body.quoteNumber ?? `BSK-${now.toString().slice(-6)}`),
      createdAt: now,
      releaseAt: now + holdMs,
      dispatchedAt: null,
      status: 'held',
      manualHold: !store.settings.autoSendAfterHold,
      customerName,
      customerEmail,
      customerPhone,
      tradeId: stripXss(body.tradeId ?? 'roof', 32),
      tradeName: stripXss(body.tradeName ?? 'Roofing', 80),
      measurement,
      unitLabel: stripXss(body.unitLabel ?? 'm²', 24),
      finishTier: stripXss(body.finishTier ?? 'standard', 24),
      regionName: stripXss(body.regionName ?? 'Nairobi & Kiambu', 80),
      siteLocation,
      projectNotes,
      brandName: stripXss(body.brandName ?? 'BuildSmart Kenya', 120),
      tagline: stripXss(body.tagline ?? '', 120),
      contact: stripXss(body.contact ?? '', 120),
      emblemStyle: stripXss(body.emblemStyle ?? 'gable', 32),
      paletteId: stripXss(body.paletteId ?? 'navy-gold', 32),
      items: Array.isArray(body.items) ? body.items : [],
      materialsTotal: Number(body.materialsTotal ?? 0),
      labourTotal: Number(body.labourTotal ?? 0),
      grandTotal: Number(body.grandTotal ?? 0),
      paymentRef: body.paymentRef ? stripXss(body.paymentRef, 80) : undefined,
      partner: body.partner ? stripXss(body.partner, 120) : undefined,
      whiteLabel: Boolean(body.whiteLabel),
      studioName: body.studioName ? stripXss(body.studioName, 120) : undefined,
      floorPlanRef: body.floorPlanRef ? stripXss(body.floorPlanRef, 300) : undefined,
      financingMode: body.financingMode ? stripXss(body.financingMode, 40) : undefined,
      financingSummary: body.financingSummary ? stripXss(body.financingSummary, 500) : undefined,
    };

    store.quotes.unshift(quote);
    if (store.quotes.length > 100) {
      store.quotes = store.quotes.slice(0, 100);
    }
    saveStore(store);

    res.status(201).json({
      quote: sanitizeQuoteForCustomer(quote),
      settings: store.settings,
    });
  });

  // Customer polls status of their quote request
  app.get('/api/quotes/:id', (req, res) => {
    const found = store.quotes.find((q) => q.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    res.json({
      quote: sanitizeQuoteForCustomer(found),
      settings: store.settings,
    });
  });

  // Owner manually approves and sends quote immediately (protected)
  app.post('/api/quotes/:id/release', requireOwnerAuth(true), (req, res) => {
    const found = store.quotes.find((q) => q.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    found.status = 'dispatched';
    found.manualHold = false;
    found.dispatchedAt = Date.now();
    saveStore(store);
    res.json({ quote: found });
  });

  // Owner holds a quote manually (pauses 2-minute auto-release) (protected)
  app.post('/api/quotes/:id/hold', requireOwnerAuth(true), (req, res) => {
    const found = store.quotes.find((q) => q.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    found.status = 'held';
    found.manualHold = true;
    found.dispatchedAt = null;
    saveStore(store);
    res.json({ quote: found });
  });

  // Owner updates global dispatch mode (auto after 2-min hold vs manual send) (protected)
  app.patch('/api/settings', requireOwnerAuth(true), (req, res) => {
    const { autoSendAfterHold, holdSeconds } = req.body ?? {};
    if (typeof autoSendAfterHold === 'boolean') {
      store.settings.autoSendAfterHold = autoSendAfterHold;
    }
    if (typeof holdSeconds === 'number' && holdSeconds >= 30 && holdSeconds <= 600) {
      store.settings.holdSeconds = Math.round(holdSeconds);
    }
    saveStore(store);
    res.json({ settings: store.settings });
  });

  // Get vendor prices
  app.get('/api/vendor/prices', (_req, res) => {
    res.json({ vendorPrices: store.vendorPrices });
  });

  // Update vendor prices (protected)
  app.post('/api/vendor/prices', requireOwnerAuth(true), (req, res) => {
    const prices = req.body?.vendorPrices;
    if (prices && typeof prices === 'object') {
      for (const [k, v] of Object.entries(prices)) {
        const num = Number(v);
        if (Number.isFinite(num) && num >= 0) {
          store.vendorPrices[k] = num;
        }
      }
      saveStore(store);
    }
    res.json({ vendorPrices: store.vendorPrices });
  });

  // Convert quote to KRA eTIMS Tax Invoice
  app.post('/api/quotes/:id/etims', requireOwnerAuth(true), (req, res) => {
    const found = store.quotes.find((q) => q.id === req.params.id);
    if (!found) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }
    const subtotal = found.grandTotal;
    const vatAmount = Number((subtotal * (16 / 116)).toFixed(2));
    const taxableAmount = Number((subtotal - vatAmount).toFixed(2));
    const controlNo = `ETIMS-KRA-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    const kraPin = 'P051284920X';

    (found as any).isEtims = true;
    (found as any).kraPin = kraPin;
    (found as any).etimsControlNo = controlNo;
    (found as any).taxableAmount = taxableAmount;
    (found as any).vatAmount = vatAmount;
    (found as any).totalInclVat = subtotal;

    saveStore(store);
    res.json({ quote: found });
  });

  // Send branded quote + generated logo via connected Gmail OAuth token (protected by owner session + Gmail OAuth)
  app.post('/api/gmail/send', requireOwnerAuth(false), async (req, res) => {
    const authHeader = req.headers.authorization ?? '';
    if (!authHeader.startsWith('Bearer ') || authHeader.length < 20) {
      res.status(401).json({ error: 'Please sign in with Google to send via Gmail.' });
      return;
    }
    const accessToken = authHeader.slice('Bearer '.length).trim();

    const body = req.body ?? {};
    const quoteId = String(body.quoteId ?? '');
    const recipientType = body.recipientType === 'owner' ? 'owner' : 'customer';
    const to = sanitizeHeaderValue(String(body.to ?? ''));

    if (!isValidEmail(to)) {
      res.status(400).json({ error: 'Please provide a valid recipient email address.' });
      return;
    }

    const found = store.quotes.find((q) => q.id === quoteId);
    if (!found) {
      res.status(404).json({ error: 'Quote request not found.' });
      return;
    }

    const logoB64 = extractCleanBase64Png(body.logoPngBase64);
    const sheetB64 = extractCleanBase64Png(body.quoteSheetPngBase64);

    const subject = sanitizeHeaderValue(
      recipientType === 'owner'
        ? `[Owner Copy + Logo] New Quote ${found.quoteNumber} — ${found.customerName} (KES ${found.grandTotal.toLocaleString()})`
        : `Your Branded Quote (${found.quoteNumber}) — ${found.brandName}`
    );

    const htmlBody = buildQuoteHtmlEmail(found, Boolean(logoB64), recipientType);
    const mixedBoundary = `bsk_mix_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const relatedBoundary = `bsk_rel_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    const mimeParts: string[] = [
      `To: ${to}`,
      `Subject: ${subject}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/mixed; boundary="${mixedBoundary}"`,
      '',
      `--${mixedBoundary}`,
      `Content-Type: multipart/related; boundary="${relatedBoundary}"`,
      '',
      `--${relatedBoundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      wrapBase64Lines(Buffer.from(htmlBody, 'utf-8').toString('base64')),
    ];

    if (logoB64) {
      mimeParts.push(
        `--${relatedBoundary}`,
        'Content-Type: image/png; name="brand-logo.png"',
        'Content-Transfer-Encoding: base64',
        'Content-ID: <brandlogo>',
        'Content-Disposition: inline; filename="brand-logo.png"',
        '',
        wrapBase64Lines(logoB64)
      );
    }

    mimeParts.push(`--${relatedBoundary}--`);

    if (sheetB64) {
      const safeFileRef = found.quoteNumber.replace(/[^a-zA-Z0-9_-]/g, '');
      mimeParts.push(
        `--${mixedBoundary}`,
        `Content-Type: image/png; name="${safeFileRef}-branded-quote-logo.png"`,
        'Content-Transfer-Encoding: base64',
        `Content-Disposition: attachment; filename="${safeFileRef}-branded-quote-logo.png"`,
        '',
        wrapBase64Lines(sheetB64)
      );
    }

    mimeParts.push(`--${mixedBoundary}--`);

    const rawMime = mimeParts.join('\r\n');
    const rawUrlSafe = Buffer.from(rawMime, 'utf-8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    try {
      const gmailRes = await fetch(
        'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ raw: rawUrlSafe }),
        }
      );

      const gmailData = (await gmailRes.json()) as { id?: string; error?: { message?: string } };
      if (!gmailRes.ok) {
        res.status(gmailRes.status).json({
          error:
            gmailData?.error?.message ||
            'Gmail could not send this email. Please reconnect your Google account and try again.',
        });
        return;
      }

      const now = Date.now();
      if (recipientType === 'owner') {
        found.ownerEmailedAt = now;
      } else {
        found.customerEmailedAt = now;
        found.status = 'dispatched';
        found.manualHold = false;
        found.dispatchedAt = now;
      }
      saveStore(store);

      res.json({
        ok: true,
        messageId: gmailData.id ?? null,
        quote: found,
      });
    } catch {
      res.status(502).json({ error: 'Network error reaching Gmail API.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });

    // Prevent Vite 8's @vite/client from attempting an unused HMR WebSocket
    // connection when HMR is disabled in Express middlewareMode behind a proxy.
    app.get('/@vite/client', async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest('/@vite/client');
        if (!transformed?.code) {
          next();
          return;
        }
        const safeCode = transformed.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res.type('application/javascript').send(safeCode);
      } catch {
        next();
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`BuildSmart Kenya server running on http://0.0.0.0:${port}`);
  });
}

startServer();
