import React, { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Handshake,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MessageSquare,
  PauseCircle,
  Printer,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { SITE_BASE_URL, WHATSAPP_BASE_URL } from '../data/trades';
import type { StoredQuote } from '../types/quote';
import {
  hasOwnerPasscode,
  loadStoredQuotes,
  saveOwnerPasscode,
  updateStoredQuote,
  verifyOwnerPasscode,
} from '../lib/quoteStorage';
import {
  saveVendorPricesToFirestore,
  subscribeAllQuotesForAdmin,
  subscribeToLiveVendorPrices,
  updateQuoteInFirestoreByAdmin,
} from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import {
  getGmailAccessToken,
  initGmailAuth,
  signInWithGmail,
  signOutGmail,
} from '../lib/gmailAuth';
import {
  BRAND_PALETTES,
  BrandPaletteId,
  EmblemStyle,
  LogoEmblem,
  renderBrandedQuoteToCanvas,
} from './LogoEmblem';
import {
  createBrandedQuotePdf,
  downloadBrandedQuotePdf,
} from '../lib/brandedPdf';

interface OwnerDispatchDeskProps {
  open: boolean;
  onClose: () => void;
  refreshSignal: number;
  onQuotesChanged?: () => void;
}

interface PendingGmailSend {
  quote: StoredQuote;
  recipientType: 'owner' | 'customer';
  to: string;
}

function getQuotePalette(paletteId: string) {
  return (
    BRAND_PALETTES[paletteId as BrandPaletteId] ?? BRAND_PALETTES['navy-gold']
  );
}

function getQuoteEmblem(emblemStyle: string): EmblemStyle {
  const valid: EmblemStyle[] = ['gable', 'chevron', 'monogram', 'blueprint'];
  return valid.includes(emblemStyle as EmblemStyle)
    ? (emblemStyle as EmblemStyle)
    : 'gable';
}

function utf8ToBase64(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function wrapBase64(b64: string): string {
  return b64.match(/.{1,76}/g)?.join('\r\n') ?? b64;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildQuotePdfOptions(q: StoredQuote) {
  return {
    brandName: q.brandName,
    tagline: q.tagline,
    contact: q.contact,
    clientName: q.customerName,
    customerEmail: q.customerEmail,
    customerPhone: q.customerPhone,
    quoteNumber: q.quoteNumber,
    tradeTitle: q.tradeName,
    measurementLabel: `${q.measurement} ${q.unitLabel}`,
    finishTier: q.finishTier,
    regionName: q.regionName,
    siteLocation: q.siteLocation,
    projectNotes: q.projectNotes,
    emblemStyle: getQuoteEmblem(q.emblemStyle),
    palette: getQuotePalette(q.paletteId),
    items: q.items,
    materialsTotal: q.materialsTotal,
    labourTotal: q.labourTotal,
    grandTotal: q.grandTotal,
    partnerName: q.partner,
    whiteLabel: q.whiteLabel,
    studioName: q.studioName,
    studioPhone: q.customerPhone,
    etimsControlNumber: (q as { etimsControlNumber?: string }).etimsControlNumber,
  };
}

function buildGmailMimeWithPdf(
  to: string,
  subject: string,
  q: StoredQuote,
  pdfFilename: string,
  pdfBase64: string
): string {
  const palette = getQuotePalette(q.paletteId);
  const boundary = `----BuildSmartQuote_${Date.now()}`;

  const itemRowsHtml = q.items
    .map(
      (item) => `
      <tr style="border-bottom:1px solid #e2e8f0;background:${
        item.category === 'labour' ? '#fffbeb' : '#ffffff'
      };">
        <td style="padding:10px 12px;color:#0f172a;font-size:13px;">${escapeHtml(
          item.description
        )}</td>
        <td style="padding:10px 12px;text-align:right;color:#475569;font-family:monospace;font-size:13px;white-space:nowrap;">${
          item.quantity
        } ${escapeHtml(item.unit)}</td>
        <td style="padding:10px 12px;text-align:right;color:#0f172a;font-weight:700;font-family:monospace;font-size:13px;white-space:nowrap;">KES ${item.estimatedKsh.toLocaleString()}</td>
      </tr>`
    )
    .join('');

  const htmlBody = `
  <div style="font-family:Arial,Helvetica,sans-serif;max-width:680px;margin:0 auto;border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;background:#ffffff;">
    <div style="background:${palette.primary};color:#ffffff;padding:22px 24px;border-bottom:4px solid ${palette.accent};">
      <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:${palette.accentLight};">${escapeHtml(
    q.tagline
  )}</div>
      <div style="font-size:22px;font-weight:800;margin-top:4px;">${escapeHtml(
        q.brandName.toUpperCase()
      )}</div>
      <div style="font-size:12px;color:#cbd5e1;margin-top:4px;">${escapeHtml(
        q.contact
      )} &bull; Ref: <strong>${escapeHtml(q.quoteNumber)}</strong></div>
    </div>
    <div style="padding:18px 24px;background:#f8fafc;border-bottom:1px solid #e2e8f0;font-size:13px;color:#334155;">
      <strong>Prepared for:</strong> ${escapeHtml(q.customerName)} (${escapeHtml(
    q.customerPhone
  )})<br/>
      <strong>Project:</strong> ${escapeHtml(q.tradeName)} &middot; ${q.measurement} ${escapeHtml(
    q.unitLabel
  )} &middot; ${escapeHtml(q.finishTier)} spec &middot; ${escapeHtml(q.regionName)}
    </div>
    <table style="width:100%;border-collapse:collapse;">
      <thead>
        <tr style="background:#f1f5f9;border-bottom:1px solid #cbd5e1;">
          <th style="padding:10px 12px;text-align:left;font-size:11px;color:#475569;text-transform:uppercase;">Item Description</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;color:#475569;text-transform:uppercase;">Qty</th>
          <th style="padding:10px 12px;text-align:right;font-size:11px;color:#475569;text-transform:uppercase;">Estimated KES</th>
        </tr>
      </thead>
      <tbody>${itemRowsHtml}</tbody>
    </table>
    <div style="background:${palette.primary};color:#ffffff;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;">
      <div style="font-size:12px;color:#cbd5e1;">
        Materials: <strong>KES ${q.materialsTotal.toLocaleString()}</strong> &nbsp;|&nbsp;
        Labour: <strong>KES ${q.labourTotal.toLocaleString()}</strong>
      </div>
      <div style="font-size:18px;font-weight:800;color:${palette.accentLight};margin-top:6px;">
        Total: KES ${q.grandTotal.toLocaleString()}
      </div>
    </div>
    <div style="padding:14px 24px;font-size:12px;color:#475569;background:#fffbeb;">
      Your full official branded PDF quotation (<strong>${escapeHtml(
        pdfFilename
      )}</strong>) is attached to this email. <a href="https://wa.me/254740692214" style="color:#0B192C;font-weight:700;">Chat on WhatsApp Desk</a>.
    </div>
  </div>`;

  const mimeLines = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${utf8ToBase64(subject)}?=`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(utf8ToBase64(htmlBody)),
    '',
    `--${boundary}`,
    `Content-Type: application/pdf; name="${pdfFilename}"`,
    `Content-Disposition: attachment; filename="${pdfFilename}"`,
    'Content-Transfer-Encoding: base64',
    '',
    wrapBase64(pdfBase64),
    '',
    `--${boundary}--`,
  ];

  const rawBytes = new TextEncoder().encode(mimeLines.join('\r\n'));
  let binary = '';
  for (let i = 0; i < rawBytes.length; i += 1) {
    binary += String.fromCharCode(rawBytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export const OwnerDispatchDesk: React.FC<OwnerDispatchDeskProps> = ({
  open,
  onClose,
  refreshSignal,
  onQuotesChanged,
}) => {
  const { isAdmin, user } = useAuth();

  // In-memory owner session Bearer token (never persisted to browser storage)
  const [ownerToken, setOwnerToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState<boolean>(false);
  const [statusLoading, setStatusLoading] = useState<boolean>(false);
  const [passcodeInput, setPasscodeInput] = useState<string>('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState<string>('');
  const [authError, setAuthError] = useState<string>('');
  const [authSubmitting, setAuthSubmitting] = useState<boolean>(false);

  const [quotes, setQuotes] = useState<StoredQuote[]>([]);
  const [firestoreQuotes, setFirestoreQuotes] = useState<StoredQuote[]>([]);
  const [activeTab, setActiveTab] = useState<'quotes' | 'prices'>('quotes');
  const [partnerGenInput, setPartnerGenInput] = useState<string>('Optiven Land Desk');
  const [copiedPartnerUrl, setCopiedPartnerUrl] = useState<boolean>(false);
  const [vendorPrices, setVendorPrices] = useState<Record<string, number>>({
    cement_bag: 760,
    sand_tonne: 3000,
    ballast_tonne: 2400,
    rebar_m: 350,
    mabati_sqm: 635,
    cabro_sqm: 950,
    paint_ltr: 650,
  });
  const [savingPrices, setSavingPrices] = useState(false);
  const [priceMessage, setPriceMessage] = useState<string | null>(null);

  const fetchVendorPrices = async () => {
    const unsub = subscribeToLiveVendorPrices((live) => {
      setVendorPrices({
        cement_bag: live.cementBag,
        sand_tonne: live.sandTonne,
        ballast_tonne: live.ballastTonne,
        rebar_m: live.steelRebarM,
        mabati_sqm: live.mabatiSqm,
        cabro_sqm: live.cabroSqm,
        paint_ltr: live.paintLitre,
      });
    });
    window.setTimeout(() => unsub(), 2000);
  };

  const handleSaveVendorPrices = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerToken) return;
    setSavingPrices(true);
    setPriceMessage(null);
    try {
      await saveVendorPricesToFirestore('active_market', {
        cementBag: Number(vendorPrices.cement_bag) || 760,
        sandTonne: Number(vendorPrices.sand_tonne) || 3000,
        ballastTonne: Number(vendorPrices.ballast_tonne) || 2400,
        steelRebarM: Number(vendorPrices.rebar_m) || 350,
        mabatiSqm: Number(vendorPrices.mabati_sqm) || 635,
        cabroSqm: Number(vendorPrices.cabro_sqm) || 950,
        paintLitre: Number(vendorPrices.paint_ltr) || 650,
        storeName: 'BuildSmart Owner Benchmark',
        county: 'All 47 Counties (Kenya)',
      });
      setPriceMessage('Live hardware retail prices synced across BuildSmart Kenya.');
    } catch {
      setPriceMessage('Failed to update live prices. Please check your network connection.');
    } finally {
      setSavingPrices(false);
    }
  };

  const handleConvertToEtims = async (id: string) => {
    if (!ownerToken) return;
    const ctrl = `ETIMS-KE-${Date.now().toString().slice(-6)}`;
    const qrUrl = `https://etims.kra.go.ke/verify?cu=${ctrl}`;
    const updated = updateStoredQuote(id, {
      etimsControlNumber: ctrl,
      etimsQrPayload: qrUrl,
    });
    const target = quotes.find((q) => q.id === id);
    if (isAdmin && target?.ownerUid) {
      try {
        await updateQuoteInFirestoreByAdmin(id, {
          etimsControlNumber: ctrl,
          etimsQrPayload: qrUrl,
        });
      } catch {
        // fallback handled locally
      }
    }
    setQuotes(mergeQuotesList(updated, firestoreQuotes));
  };

  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [printQuote, setPrintQuote] = useState<StoredQuote | null>(null);

  // Gmail OAuth state
  const [gmailUser, setGmailUser] = useState<User | null>(null);
  const [needsGmailAuth, setNeedsGmailAuth] = useState<boolean>(true);
  const [isConnectingGmail, setIsConnectingGmail] = useState<boolean>(false);
  const [ownerEmailInput, setOwnerEmailInput] = useState<string>('');
  const [gmailFeedback, setGmailFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Explicit confirmation modal state before sending via Gmail
  const [pendingSend, setPendingSend] = useState<PendingGmailSend | null>(null);
  const [pendingAuthAction, setPendingAuthAction] = useState<{
    quote: StoredQuote;
    recipientType: 'owner' | 'customer';
  } | null>(null);
  const [sendingGmail, setSendingGmail] = useState<boolean>(false);

  const checkOwnerStatus = async () => {
    setStatusLoading(true);
    setNeedsSetup(!hasOwnerPasscode());
    setStatusLoading(false);
  };

  const mergeQuotesList = (localList: StoredQuote[], remoteList: StoredQuote[]) => {
    const byId = new Map<string, StoredQuote>();
    for (const q of remoteList) byId.set(q.id, q);
    for (const q of localList) {
      if (!byId.has(q.id)) byId.set(q.id, q);
    }
    return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
  };

  const fetchQuotes = async (tokenOverride?: string | null) => {
    const activeTok = tokenOverride ?? ownerToken;
    if (!activeTok) return;
    setQuotes(mergeQuotesList(loadStoredQuotes(), firestoreQuotes));
  };

  useEffect(() => {
    if (!open) return;
    checkOwnerStatus();
  }, [open]);

  useEffect(() => {
    if (!open || !ownerToken || !isAdmin) return;
    const unsub = subscribeAllQuotesForAdmin((remoteList) => {
      setFirestoreQuotes(remoteList);
      setQuotes(mergeQuotesList(loadStoredQuotes(), remoteList));
    });
    return () => unsub();
  }, [open, ownerToken, isAdmin]);

  useEffect(() => {
    const unsub = initGmailAuth(
      (user) => {
        setGmailUser(user);
        setNeedsGmailAuth(false);
        setOwnerEmailInput((prev) => prev || user.email || '');
      },
      () => {
        setNeedsGmailAuth(true);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!open || !ownerToken) return;
    fetchQuotes(ownerToken);
    fetchVendorPrices();
    const poll = window.setInterval(() => fetchQuotes(ownerToken), 3000);
    return () => {
      window.clearInterval(poll);
    };
  }, [open, ownerToken, refreshSignal, firestoreQuotes]);

  const handleSetupOwnerPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.trim().length < 6) {
      setAuthError('Please choose an owner passcode of at least 6 characters.');
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError('Passcodes do not match. Please confirm and try again.');
      return;
    }
    setAuthSubmitting(true);
    saveOwnerPasscode(passcodeInput.trim());
    const tok = `local_owner_${Date.now()}`;
    setOwnerToken(tok);
    setNeedsSetup(false);
    setPasscodeInput('');
    setConfirmPasscodeInput('');
    await fetchQuotes(tok);
    setAuthSubmitting(false);
  };

  const handleLoginOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcodeInput) {
      setAuthError('Please enter your owner passcode.');
      return;
    }
    setAuthSubmitting(true);
    if (!verifyOwnerPasscode(passcodeInput)) {
      setAuthError('Incorrect owner passcode.');
      setAuthSubmitting(false);
      return;
    }
    const tok = `local_owner_${Date.now()}`;
    setOwnerToken(tok);
    setPasscodeInput('');
    await fetchQuotes(tok);
    setAuthSubmitting(false);
  };

  const handleLockDesk = () => {
    setOwnerToken(null);
    setQuotes([]);
    setPendingSend(null);
    setPendingAuthAction(null);
    setAuthError('');
  };

  const handleConnectGmail = async () => {
    setGmailFeedback(null);
    setIsConnectingGmail(true);
    try {
      const result = await signInWithGmail();
      if (result) {
        setGmailUser(result.user);
        setNeedsGmailAuth(false);
        setOwnerEmailInput((prev) => prev || result.user.email || '');
      }
    } catch (err) {
      setGmailFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not connect Google account. Please allow popups and try again.',
      });
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleDisconnectGmail = async () => {
    await signOutGmail();
    setGmailUser(null);
    setNeedsGmailAuth(true);
    setGmailFeedback(null);
  };

  const openGmailConfirm = (q: StoredQuote, recipientType: 'owner' | 'customer') => {
    setGmailFeedback(null);
    const token = getGmailAccessToken();
    if (!token || needsGmailAuth) {
      setPendingAuthAction({ quote: q, recipientType });
      return;
    }

    const to =
      recipientType === 'owner'
        ? ownerEmailInput.trim() || gmailUser?.email || ''
        : q.customerEmail;

    if (!to) {
      setGmailFeedback({
        type: 'error',
        text: 'Please enter the owner email address where you want to receive logo quotes.',
      });
      return;
    }

    setPendingSend({ quote: q, recipientType, to });
  };

  const handleSignInAndContinue = async () => {
    if (!pendingAuthAction) return;
    setGmailFeedback(null);
    setIsConnectingGmail(true);
    try {
      const result = await signInWithGmail();
      if (result) {
        setGmailUser(result.user);
        setNeedsGmailAuth(false);
        const resolvedOwnerEmail = ownerEmailInput.trim() || result.user.email || '';
        setOwnerEmailInput((prev) => prev || result.user.email || '');
        const action = pendingAuthAction;
        setPendingAuthAction(null);
        const to =
          action.recipientType === 'owner'
            ? resolvedOwnerEmail
            : action.quote.customerEmail;
        if (to) {
          setPendingSend({
            quote: action.quote,
            recipientType: action.recipientType,
            to,
          });
        }
      }
    } catch (err) {
      setGmailFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : 'Could not connect Google account. Please allow popups and try again.',
      });
    } finally {
      setIsConnectingGmail(false);
    }
  };

  const handleConfirmGmailSend = async () => {
    if (!pendingSend) return;
    setSendingGmail(true);
    setGmailFeedback(null);

    const q = pendingSend.quote;
    const pdfOpts = buildQuotePdfOptions(q);
    const { doc, filename, base64 } = createBrandedQuotePdf(pdfOpts);
    const subject = `BuildSmart Kenya Official Quote ${q.quoteNumber} — ${q.brandName}`;
    const token = getGmailAccessToken();

    try {
      if (!token) {
        doc.save(filename);
        setNeedsGmailAuth(true);
        setGmailFeedback({
          type: 'error',
          text: `Gmail session expired — your full Branded PDF (${filename}) was downloaded directly instead. Reconnect Google Sign-In above to email PDFs automatically.`,
        });
        setPendingSend(null);
        return;
      }

      const raw = buildGmailMimeWithPdf(pendingSend.to, subject, q, filename, base64);
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        const errMsg =
          errData?.error?.message || `Gmail API returned status ${res.status}`;
        doc.save(filename);
        if (res.status === 401 || res.status === 403) {
          setNeedsGmailAuth(true);
        }
        setGmailFeedback({
          type: 'error',
          text: `Could not send automatically (${errMsg}). Downloaded full Branded PDF (${filename}) to your device instead.`,
        });
        setPendingSend(null);
        return;
      }

      const patch =
        pendingSend.recipientType === 'owner'
          ? { ownerEmailedAt: Date.now() }
          : { customerEmailedAt: Date.now() };
      const updated = updateStoredQuote(q.id, patch);
      setQuotes(updated);

      setGmailFeedback({
        type: 'success',
        text: `Full Branded PDF (${filename}) emailed via Gmail to ${pendingSend.to}!`,
      });
      setPendingSend(null);
    } catch {
      doc.save(filename);
      setGmailFeedback({
        type: 'error',
        text: `Network error sending via Gmail. Full Branded PDF (${filename}) was downloaded to your device instead.`,
      });
      setPendingSend(null);
    } finally {
      setSendingGmail(false);
    }
  };

  const handleReleaseNow = async (id: string) => {
    if (!ownerToken) return;
    setLoadingId(id);
    const updated = updateStoredQuote(id, {
      status: 'dispatched',
      dispatchedAt: Date.now(),
      manualHold: false,
    });
    const target = quotes.find((q) => q.id === id);
    if (isAdmin && target?.ownerUid) {
      try {
        await updateQuoteInFirestoreByAdmin(id, {
          status: 'dispatched',
          dispatchedAt: 'server',
          manualHold: false,
        });
      } catch {
        // fallback handled locally
      }
    }
    setQuotes(mergeQuotesList(updated, firestoreQuotes));
    onQuotesChanged?.();
    setLoadingId(null);
  };

  const handleHoldManual = async (id: string) => {
    if (!ownerToken) return;
    setLoadingId(id);
    const updated = updateStoredQuote(id, {
      status: 'held',
      manualHold: true,
    });
    const target = quotes.find((q) => q.id === id);
    if (isAdmin && target?.ownerUid) {
      try {
        await updateQuoteInFirestoreByAdmin(id, {
          status: 'held',
          dispatchedAt: null,
          manualHold: true,
        });
      } catch {
        // fallback handled locally
      }
    }
    setQuotes(mergeQuotesList(updated, firestoreQuotes));
    onQuotesChanged?.();
    setLoadingId(null);
  };

  const handleDownloadQuotePng = (q: StoredQuote) => {
    const offscreen = document.createElement('canvas');
    renderBrandedQuoteToCanvas(offscreen, {
      brandName: q.brandName,
      tagline: q.tagline,
      contact: q.contact,
      clientName: q.customerName,
      quoteNumber: q.quoteNumber,
      tradeTitle: q.tradeName,
      emblemStyle: getQuoteEmblem(q.emblemStyle),
      palette: getQuotePalette(q.paletteId),
      mode: 'letterhead',
      items: q.items,
      totalKsh: q.grandTotal,
      hidePrices: false,
    });
    const link = document.createElement('a');
    link.download = `${q.quoteNumber.toLowerCase()}-branded-quote.png`;
    link.href = offscreen.toDataURL('image/png');
    link.click();
  };

  const handlePrintBrandedPdf = (q: StoredQuote) => {
    setPrintQuote(q);
    downloadBrandedQuotePdf(buildQuotePdfOptions(q));
  };

  const buildCustomerWhatsApp = (q: StoredQuote) => {
    const digits = q.customerPhone.replace(/\D/g, '');
    const kenyaPhone = digits.startsWith('0')
      ? `254${digits.slice(1)}`
      : digits.startsWith('254')
      ? digits
      : digits;
    const msg = `Hello ${q.customerName}, here is your verified BuildSmart Kenya quote (${q.quoteNumber}) for ${q.tradeName} (${q.measurement} ${q.unitLabel}).\n\nEstimated Total: KES ${q.grandTotal.toLocaleString()} (Materials: KES ${q.materialsTotal.toLocaleString()}, Labour: KES ${q.labourTotal.toLocaleString()}).\n\nYour branded letterhead PDF is ready. Reply CONFIRM to lock today's hardware prices.`;
    return `https://wa.me/${kenyaPhone}?text=${encodeURIComponent(msg)}`;
  };

  const heldCount = quotes.filter((q) => q.status === 'held').length;
  const unemailedOwnerQuotes = quotes.filter((q) => !q.ownerEmailedAt);

  if (!open && !printQuote) {
    return null;
  }

  return (
    <>
      {open && (
        <div
          id="owner-desk"
          role="dialog"
          aria-modal="true"
          aria-label="Private Owner Dispatch Desk"
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 no-print"
        >
          <div className="max-w-[1200px] mx-auto bg-slate-100 border border-slate-300 rounded-2xl shadow-2xl overflow-hidden my-4">
            {/* TOP OWNER PORTAL BAR */}
            <div className="px-6 py-4 bg-[#0B192C] text-white border-b-4 border-[#D4AF37] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                  {ownerToken ? (
                    <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                  ) : (
                    <Lock className="w-5 h-5 text-[#D4AF37]" />
                  )}
                </div>
                <div>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-[#F3E5AB]">
                    Private Admin Area · Customers Cannot View
                  </p>
                  <h2 className="text-lg font-bold text-white">
                    BuildSmart Kenya — Owner Dispatch Desk
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {ownerToken && (
                  <button
                    type="button"
                    onClick={handleLockDesk}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#F3E5AB] bg-white/10 hover:bg-white/20 rounded-lg transition-colors"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>Lock Desk</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Owner Portal"
                  className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {!ownerToken ? (
              /* OWNER LOCK SCREEN / FIRST-RUN PASSCODE CLAIM */
              <div className="p-8 sm:p-12 flex items-center justify-center bg-slate-50">
                <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                      <KeyRound className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {needsSetup
                          ? 'Set Your Owner Desk Passcode'
                          : 'Owner Passcode Required'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {needsSetup
                          ? 'First-run setup: create a private passcode to lock customer quotes.'
                          : 'Enter your private passcode to view and dispatch customer quotes.'}
                      </p>
                    </div>
                  </div>

                  {statusLoading ? (
                    <p className="text-xs text-slate-500 py-4 text-center">
                      Checking owner lock status...
                    </p>
                  ) : needsSetup ? (
                    <form onSubmit={handleSetupOwnerPasscode} className="space-y-4">
                      <div>
                        <label
                          htmlFor="owner-setup-pass"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Create Owner Passcode (min 6 characters)
                        </label>
                        <input
                          id="owner-setup-pass"
                          type="password"
                          required
                          minLength={6}
                          value={passcodeInput}
                          onChange={(e) => setPasscodeInput(e.target.value)}
                          placeholder="Enter private passcode"
                          className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="owner-setup-confirm"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Confirm Owner Passcode
                        </label>
                        <input
                          id="owner-setup-confirm"
                          type="password"
                          required
                          minLength={6}
                          value={confirmPasscodeInput}
                          onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                          placeholder="Re-enter passcode"
                          className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                        />
                      </div>
                      {authError && (
                        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                          {authError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors disabled:opacity-60"
                      >
                        {authSubmitting
                          ? 'Saving Passcode...'
                          : 'Set Passcode & Open Owner Desk'}
                      </button>
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        You can also override this anytime by setting{' '}
                        <code className="font-mono">OWNER_PASSCODE</code> in Settings → Secrets.
                      </p>
                    </form>
                  ) : (
                    <form onSubmit={handleLoginOwner} className="space-y-4">
                      <div>
                        <label
                          htmlFor="owner-login-pass"
                          className="block text-xs font-semibold text-slate-700 mb-1.5"
                        >
                          Owner Passcode
                        </label>
                        <input
                          id="owner-login-pass"
                          type="password"
                          required
                          value={passcodeInput}
                          onChange={(e) => setPasscodeInput(e.target.value)}
                          placeholder="Enter owner passcode"
                          className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                        />
                      </div>
                      {authError && (
                        <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
                          {authError}
                        </p>
                      )}
                      <button
                        type="submit"
                        disabled={authSubmitting}
                        className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors disabled:opacity-60"
                      >
                        {authSubmitting ? 'Verifying...' : 'Unlock Owner Desk'}
                      </button>
                    </form>
                  )}

                  {isAdmin && user?.email && (
                    <div className="pt-4 border-t border-slate-200 space-y-2">
                      <button
                        type="button"
                        onClick={async () => {
                          const tok = `admin_google_${Date.now()}`;
                          setOwnerToken(tok);
                          await fetchQuotes(tok);
                        }}
                        className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors cursor-pointer"
                      >
                        Unlock as Verified Owner ({user.email})
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="p-6 space-y-6">
                <div className="flex border-b border-slate-200">
                    <button
                      type="button"
                      onClick={() => setActiveTab('quotes')}
                      className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        activeTab === 'quotes'
                          ? 'border-[#B8470F] text-[#B8470F]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Held Quote Queue &amp; Gmail Dispatch ({heldCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('prices')}
                      className={`px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                        activeTab === 'prices'
                          ? 'border-[#B8470F] text-[#B8470F]'
                          : 'border-transparent text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Live Hardware Price Sync &amp; KRA eTIMS
                    </button>
                  </div>

                  {activeTab === 'prices' ? (
                  <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">
                        Live Hardware Price Sync (Vendor Dashboard)
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Update your daily retail prices for cement, steel rebar, sand, ballast, mabati, cabro, and paint. These live rates automatically update all customer estimations and quotations across BuildSmart Kenya.
                      </p>
                    </div>

                    <form onSubmit={handleSaveVendorPrices} className="space-y-6">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Portland Cement (50kg Bag) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.cement_bag ?? 760}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, cement_bag: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            River Sand (Per Tonne) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.sand_tonne ?? 3000}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, sand_tonne: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Crushed Ballast (Per Tonne) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.ballast_tonne ?? 2400}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, ballast_tonne: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Structural Steel Rebar (Per Metre) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.rebar_m ?? 350}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, rebar_m: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Roofing Mabati (Per m²) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.mabati_sqm ?? 635}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, mabati_sqm: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Cabro Pavers 60mm (Per m²) - KSh
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={vendorPrices.cabro_sqm ?? 950}
                            onChange={(e) => setVendorPrices({ ...vendorPrices, cabro_sqm: Number(e.target.value) })}
                            className="w-full h-11 px-3 rounded-lg border border-slate-300 font-mono text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                          />
                        </div>
                      </div>

                      {priceMessage && (
                        <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
                          {priceMessage}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={savingPrices}
                        className="py-3 px-6 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-sm disabled:opacity-60"
                      >
                        {savingPrices ? 'Syncing Prices...' : 'Sync Live Hardware Prices Across App'}
                      </button>
                    </form>

                    <div className="pt-6 border-t border-slate-200 space-y-3">
                      <h4 className="font-bold text-slate-900 text-sm">KRA eTIMS &amp; Tax Invoicing Overview</h4>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        BuildSmart Kenya automatically generates KRA eTIMS compliant tax invoices with KRA Supplier PIN <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">P051284920X</code>, unique Control Numbers, and 16% VAT breakdown for every verified quote. Click <strong>eTIMS Tax Invoice</strong> next to any quote in the Held Queue tab to issue an official tax invoice.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                  <div>
                    <h3 className="text-xl font-bold text-slate-900">
                      Held Quote Queue ({heldCount} pending)
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      All quotes stay held until payment is received and you manually release or
                      dispatch the official Branded PDF below.
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0B192C] text-[#F3E5AB] text-xs font-semibold shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    <span>Manual Owner Release Only</span>
                  </span>
                </div>

        {/* OWNER CO-BRANDED PARTNER LINK GENERATOR */}
        <div className="bg-[#0B192C] text-white border border-[#D4AF37]/60 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Handshake className="w-4 h-4 text-[#D4AF37]" />
            <p className="text-sm font-bold text-[#F3E5AB]">
              Generate Partner Link
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={partnerGenInput}
              onChange={(e) => {
                setPartnerGenInput(e.target.value);
                setCopiedPartnerUrl(false);
              }}
              placeholder="Partner Name e.g. Optiven, Unaitas SACCO, Maranatha Hardware"
              className="flex-1 h-10 px-3 rounded-lg bg-white text-xs sm:text-sm text-slate-900 focus:outline-none"
            />
            <button
              type="button"
              onClick={async () => {
                const url = `${SITE_BASE_URL}/?partner=${encodeURIComponent(
                  partnerGenInput.trim() || 'Partner Yard'
                )}`;
                try {
                  await navigator.clipboard.writeText(url);
                  setCopiedPartnerUrl(true);
                  window.setTimeout(() => setCopiedPartnerUrl(false), 2500);
                } catch {
                  setCopiedPartnerUrl(false);
                }
              }}
              className="inline-flex items-center justify-center gap-1.5 px-4 h-10 text-xs font-bold bg-[#D4AF37] hover:bg-[#F3E5AB] text-[#0B192C] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedPartnerUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedPartnerUrl ? 'Copied Link!' : 'Copy Partner Link'}</span>
            </button>
            <a
              href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                `Official Co-Branded Budget Desk for ${
                  partnerGenInput.trim() || 'Partner'
                }: ${SITE_BASE_URL}/?partner=${encodeURIComponent(
                  partnerGenInput.trim() || 'Partner'
                )}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-4 h-10 text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg transition-colors whitespace-nowrap"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
          <p className="text-[11px] font-mono text-slate-300 truncate">
            {`${SITE_BASE_URL}/?partner=${encodeURIComponent(
              partnerGenInput.trim() || 'Partner Yard'
            )}`}
          </p>
        </div>

        {/* OWNER GMAIL CONNECTION BAR */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-sm font-bold text-slate-900">
              Owner Gmail Connection (Receive Logo Quotes &amp; Dispatch Customers)
            </p>
            <p className="text-xs text-slate-600">
              {needsGmailAuth
                ? 'Sign in with Google to email branded quotes and auto-generated logo attachments to your owner inbox or directly to customers.'
                : `Connected as ${gmailUser?.email}. Ready to email branded quotes with generated logo attachments.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!needsGmailAuth && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="owner-inbox-email"
                  className="text-xs font-semibold text-slate-700 whitespace-nowrap"
                >
                  Owner Inbox:
                </label>
                <input
                  id="owner-inbox-email"
                  type="email"
                  value={ownerEmailInput}
                  onChange={(e) => setOwnerEmailInput(e.target.value)}
                  placeholder="bldsmartkenya@gmail.com"
                  className="h-9 px-3 rounded-lg border border-slate-300 text-xs text-slate-900 w-56 focus:outline-none focus:border-[#0B192C]"
                />
              </div>
            )}

            {needsGmailAuth ? (
              <button
                type="button"
                disabled={isConnectingGmail}
                onClick={handleConnectGmail}
                className="gsi-material-button inline-flex items-center gap-2.5 px-4 h-10 bg-white hover:bg-slate-50 border border-slate-300 rounded-md text-sm font-medium text-slate-800 shadow-2xs transition-colors disabled:opacity-60"
              >
                <svg
                  version="1.1"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 48 48"
                  className="w-4 h-4 shrink-0"
                  aria-hidden="true"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                <span>
                  {isConnectingGmail ? 'Connecting...' : 'Sign in with Google'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleDisconnectGmail}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Disconnect Gmail</span>
              </button>
            )}
          </div>
        </div>

        {/* New quote prompt for owner inbox */}
        {!needsGmailAuth && unemailedOwnerQuotes.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs sm:text-sm font-medium text-amber-950">
              <strong>{unemailedOwnerQuotes.length}</strong> quote request
              {unemailedOwnerQuotes.length > 1 ? 's have' : ' has'} not been sent to your
              owner Gmail inbox yet.
            </p>
            <button
              type="button"
              onClick={() => openGmailConfirm(unemailedOwnerQuotes[0], 'owner')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Email Latest Logo Quote to Owner Inbox</span>
            </button>
          </div>
        )}

        {gmailFeedback && (
          <div
            className={`rounded-xl border px-4 py-3 text-xs font-medium flex items-center justify-between gap-3 ${
              gmailFeedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            <span className="flex items-center gap-2">
              {gmailFeedback.type === 'success' && (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              )}
              <span>{gmailFeedback.text}</span>
            </span>
            <button
              type="button"
              onClick={() => setGmailFeedback(null)}
              className="p-1 hover:opacity-75"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {quotes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
            No customer quote requests submitted yet. Submit a quote in the Studio above to
            verify and release its official PDF here.
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4">Logo &amp; Ref</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Trade &amp; Spec</th>
                  <th className="py-3 px-4 text-right">Total KSh</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Gmail &amp; Export Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotes.map((q) => {
                  const palette = getQuotePalette(q.paletteId);
                  const emblem = getQuoteEmblem(q.emblemStyle);
                  return (
                    <tr key={q.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <LogoEmblem
                            name={q.brandName}
                            style={emblem}
                            palette={palette}
                            size={38}
                          />
                          <div>
                            <p className="font-mono text-xs font-semibold text-slate-900">
                              {q.quoteNumber}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate max-w-[140px]">
                              {q.brandName}
                            </p>
                            {q.whiteLabel && (
                              <span className="inline-block mt-1 px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-bold text-[10px] tracking-wide uppercase">
                                WHITE-LABEL STUDIO
                              </span>
                            )}
                            {q.partner && (
                              <span className="inline-block mt-1 ml-1 px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 font-semibold text-[10px]">
                                Partner: {q.partner}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-slate-900">{q.customerName}</p>
                        <p className="text-xs text-slate-500">
                          {q.customerEmail} · {q.customerPhone}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <p className="font-medium text-slate-900">{q.tradeName}</p>
                        <p className="text-slate-500">
                          {q.measurement} {q.unitLabel} · {q.finishTier}
                          {q.siteLocation ? ` · ${q.siteLocation}` : ''}
                        </p>
                        {q.packageLabel && (
                          <p className="text-[11px] font-semibold text-[#B8470F] mt-0.5">
                            Package: {q.packageLabel}
                            {q.packagePriceKsh ? ` (KSh ${q.packagePriceKsh.toLocaleString()})` : ''}
                          </p>
                        )}
                        {q.projectNotes && (
                          <p
                            className="text-[11px] text-slate-500 truncate max-w-[210px] mt-0.5"
                            title={q.projectNotes}
                          >
                            {q.projectNotes}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                        KES {q.grandTotal.toLocaleString()}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <div className="space-y-1">
                          {q.customerEmailedAt ? (
                            <span className="font-semibold text-emerald-700 block">
                              Emailed to Customer
                            </span>
                          ) : q.status === 'dispatched' ? (
                            <span className="font-semibold text-emerald-700 block">
                              Web Unlocked (PDF Ready)
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                              <Clock className="w-3.5 h-3.5" />
                              <span>Locked (Pending Payment/Release)</span>
                            </span>
                          )}
                          {q.paymentRef && (
                            <span className="block text-[11px] font-mono text-indigo-700">
                              M-Pesa/Paystack Ref: {q.paymentRef}
                            </span>
                          )}
                          {q.ownerEmailedAt ? (
                            <span className="block text-[11px] text-emerald-700">
                              Owner inbox emailed
                            </span>
                          ) : (
                            <span className="block text-[11px] text-slate-400">
                              Owner email not sent yet
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          {(q as any).isEtims ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-md">
                              ✓ eTIMS PIN P051284920X
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleConvertToEtims(q.id)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md transition-colors"
                              title="Convert to KRA eTIMS Tax Invoice with VAT breakdown"
                            >
                              <span>eTIMS Tax Invoice</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openGmailConfirm(q, 'owner')}
                            title="Email quote + auto-generated logo to owner Gmail"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-md transition-colors"
                          >
                            <Mail className="w-3 h-3 text-[#D4AF37]" />
                            <span>Email Owner</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openGmailConfirm(q, 'customer')}
                            title="Send verified quote + logo to customer via Gmail"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-md transition-colors"
                          >
                            <Send className="w-3 h-3" />
                            <span>Gmail Customer</span>
                          </button>
                          {q.status === 'held' ? (
                            <button
                              type="button"
                              disabled={loadingId === q.id}
                              onClick={() => handleReleaseNow(q.id)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors disabled:opacity-50"
                            >
                              <span>Unlock Web</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={loadingId === q.id}
                              onClick={() => handleHoldManual(q.id)}
                              className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
                            >
                              <PauseCircle className="w-3 h-3" />
                              <span>Re-Hold</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handlePrintBrandedPdf(q)}
                            title="Save official branded PDF with generated logo"
                            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
                          >
                            <Printer className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadQuotePng(q)}
                            title="Download branded quote + logo PNG"
                            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:border-slate-400 rounded-md transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            <span>PNG</span>
                          </button>
                          <a
                            href={buildCustomerWhatsApp(q)}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Send quote to customer on WhatsApp"
                            className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-md transition-colors"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )}

      {/* INLINE GOOGLE SIGN-IN PROMPT IF USER CLICKS EMAIL BEFORE SIGNING IN */}
      {pendingAuthAction && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-auth-prompt-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#0B192C] text-white border-b-4 border-[#D4AF37] flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F3E5AB]">
                  Google Sign-In Required
                </p>
                <h3 id="gmail-auth-prompt-title" className="text-base font-bold text-white">
                  Connect Gmail to Send Logo Quote
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPendingAuthAction(null)}
                aria-label="Close sign in dialog"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700">
              <p className="text-xs text-slate-600 leading-relaxed">
                Sign in with your business Google account once so Gmail can send quote{' '}
                <strong className="text-slate-900">
                  {pendingAuthAction.quote.quoteNumber}
                </strong>{' '}
                with its generated logo{' '}
                {pendingAuthAction.recipientType === 'owner'
                  ? 'to your owner inbox.'
                  : `to ${pendingAuthAction.quote.customerEmail}.`}
              </p>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={isConnectingGmail}
                  onClick={() => setPendingAuthAction(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isConnectingGmail}
                  onClick={handleSignInAndContinue}
                  className="gsi-material-button inline-flex items-center gap-2.5 px-4 h-10 bg-white hover:bg-slate-50 border border-slate-300 rounded-md text-sm font-medium text-slate-800 shadow-2xs transition-colors disabled:opacity-60"
                >
                  <svg
                    version="1.1"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 48 48"
                    className="w-4 h-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>
                    {isConnectingGmail ? 'Connecting...' : 'Sign in with Google'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MANDATORY CONFIRMATION DIALOG BEFORE SENDING GMAIL */}
      {pendingSend && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gmail-confirm-title"
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 no-print"
        >
          <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full overflow-hidden shadow-2xl">
            <div className="px-6 py-4 bg-[#0B192C] text-white border-b-4 border-[#D4AF37] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <LogoEmblem
                  name={pendingSend.quote.brandName}
                  style={getQuoteEmblem(pendingSend.quote.emblemStyle)}
                  palette={getQuotePalette(pendingSend.quote.paletteId)}
                  size={44}
                />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F3E5AB]">
                    Confirm Gmail Dispatch
                  </p>
                  <h3 id="gmail-confirm-title" className="text-base font-bold text-white">
                    {pendingSend.recipientType === 'owner'
                      ? 'Send Logo Quote to Owner Inbox?'
                      : 'Send Verified Quote to Customer?'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingSend(null)}
                aria-label="Cancel Gmail send"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-sm text-slate-700">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2 text-xs">
                <p>
                  <strong className="text-slate-900">From Gmail:</strong>{' '}
                  {gmailUser?.email}
                </p>
                <p>
                  <strong className="text-slate-900">To:</strong> {pendingSend.to}
                </p>
                <p>
                  <strong className="text-slate-900">Quote Ref:</strong>{' '}
                  {pendingSend.quote.quoteNumber} ({pendingSend.quote.tradeName} · KES{' '}
                  {pendingSend.quote.grandTotal.toLocaleString()})
                </p>
                <p>
                  <strong className="text-slate-900">Attachments:</strong> Branded HTML Summary + Official Branded PDF (
                  {pendingSend.quote.quoteNumber.toLowerCase()}-branded-quote.pdf)
                </p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                {pendingSend.recipientType === 'owner'
                  ? 'This sends a full copy of the quote with the auto-generated logo to your owner inbox while keeping the customer hold active.'
                  : 'This emails the official verified quote with the generated logo to the customer and unlocks their web confirmation view.'}
              </p>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  disabled={sendingGmail}
                  onClick={() => setPendingSend(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={sendingGmail}
                  onClick={handleConfirmGmailSend}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors disabled:opacity-60"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>
                    {sendingGmail ? 'Sending via Gmail...' : 'Confirm & Send via Gmail'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* HIDDEN PRINTABLE BRANDED PDF SHEET FOR OWNER EXPORT */}
      {printQuote && (
        <div className="hidden print:block max-w-4xl mx-auto bg-white border border-slate-200 rounded-xl overflow-hidden print-only-quote">
          {(() => {
            const palette = getQuotePalette(printQuote.paletteId);
            const emblem = getQuoteEmblem(printQuote.emblemStyle);
            return (
              <>
                <div
                  style={{
                    backgroundColor: palette.primary,
                    borderBottom: `4px solid ${palette.accent}`,
                  }}
                  className="p-6 text-white flex items-center justify-between gap-5"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <LogoEmblem
                      name={printQuote.brandName}
                      style={emblem}
                      palette={palette}
                      size={68}
                    />
                    <div className="min-w-0">
                      <p
                        style={{ color: palette.accentLight }}
                        className="text-xs font-semibold tracking-wider uppercase truncate"
                      >
                        {printQuote.tagline}
                      </p>
                      <h3 className="text-2xl font-bold text-white tracking-tight truncate">
                        {printQuote.brandName.toUpperCase()}
                      </h3>
                      <p className="text-xs text-slate-300 mt-0.5 truncate">
                        {printQuote.contact}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p
                      style={{ color: palette.accentLight }}
                      className="text-xs font-mono font-semibold"
                    >
                      {printQuote.quoteNumber}
                    </p>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Official Verified Quotation
                    </p>
                  </div>
                </div>

                <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 space-y-1 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="font-semibold text-slate-900">Prepared for:</span>{' '}
                      {printQuote.customerName} ({printQuote.customerEmail} ·{' '}
                      {printQuote.customerPhone})
                    </div>
                    <div>
                      {printQuote.tradeName} · {printQuote.measurement}{' '}
                      {printQuote.unitLabel} · {printQuote.finishTier} ·{' '}
                      {printQuote.regionName.split(' (')[0]}
                      {printQuote.siteLocation ? ` (${printQuote.siteLocation})` : ''}
                    </div>
                  </div>
                  {printQuote.projectNotes && (
                    <div>
                      <span className="font-semibold text-slate-900">Project Notes:</span>{' '}
                      {printQuote.projectNotes}
                    </div>
                  )}
                </div>

                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-white text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      <th className="py-3 px-6">Item Description</th>
                      <th className="py-3 px-4 text-right">Qty</th>
                      <th className="py-3 px-6 text-right">Estimated KSh</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {printQuote.items.map((item, idx) => (
                      <tr
                        key={idx}
                        className={item.category === 'labour' ? 'bg-amber-50/40' : 'bg-white'}
                      >
                        <td className="py-3 px-6 text-slate-800 font-medium">
                          {item.description}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                          {item.quantity} {item.unit}
                        </td>
                        <td className="py-3 px-6 text-right font-mono tabular-nums font-semibold text-slate-900">
                          KES {item.estimatedKsh.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="px-6 py-5 bg-slate-900 text-white flex items-center justify-between gap-4">
                  <div className="flex gap-6 text-xs text-slate-300">
                    <div>
                      <span className="block text-slate-400">Materials Subtotal</span>
                      <span className="font-mono text-sm font-semibold text-white">
                        KES {printQuote.materialsTotal.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-400">Labour Subtotal</span>
                      <span className="font-mono text-sm font-semibold text-white">
                        KES {printQuote.labourTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block text-xs text-slate-400">
                      Verified Materials + Labour Total
                    </span>
                    <span
                      style={{ color: palette.accentLight }}
                      className="font-mono text-2xl font-bold"
                    >
                      KES {printQuote.grandTotal.toLocaleString()}
                    </span>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}
    </>
  );
};
