import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  onSnapshot,
  query,
  where,
  limit,
  getDocFromServer,
  serverTimestamp,
  writeBatch,
  Timestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { StoredQuote, StoredQuoteItem } from '../types/quote';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

export const ADMIN_EMAIL = 'bldsmartkenya@gmail.com';

// Startup connection verification
export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase configuration notice: client offline or unreachable.');
    }
  }
}
testConnection();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

function toMillis(val: unknown, fallback = Date.now()): number {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (val && typeof (val as Timestamp).toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  if (typeof val === 'string') {
    const parsed = Date.parse(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

function toIsoString(val: unknown): string {
  if (val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim()) {
    return val;
  }
  return new Date().toISOString();
}

function clampString(val: string | undefined, maxLen: number): string {
  return (val ?? '').trim().slice(0, maxLen);
}

// --- Auth & Role Profile Types ---
export type UserRole = 'customer' | 'vendor' | 'contractor';

export interface UserProfile {
  uid: string;
  role: UserRole;
  displayName: string;
  businessName?: string;
  county: string;
  createdAt?: number;
  updatedAt?: number;
}

export interface UserPrivateContact {
  uid: string;
  email: string;
  whatsappPhone: string;
  updatedAt?: number;
}

const googleSignInProvider = new GoogleAuthProvider();
googleSignInProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogleAccount(): Promise<User> {
  const result = await signInWithPopup(auth, googleSignInProvider);
  return result.user;
}

export async function signOutAccount(): Promise<void> {
  await signOut(auth);
}

export async function createUserProfileAndContact(params: {
  uid: string;
  role: UserRole;
  displayName: string;
  businessName?: string;
  county: string;
  email: string;
  whatsappPhone: string;
}): Promise<void> {
  const cleanDisplayName = clampString(params.displayName, 100);
  const cleanBusinessName = clampString(params.businessName, 120);
  const cleanCounty = clampString(params.county, 60);
  const cleanEmail = clampString(params.email, 160);
  const cleanPhone = clampString(params.whatsappPhone, 24);

  const profilePayload: Record<string, unknown> = {
    uid: params.uid,
    role: params.role,
    displayName: cleanDisplayName,
    county: cleanCounty,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (cleanBusinessName) {
    profilePayload.businessName = cleanBusinessName;
  }

  const contactPayload = {
    uid: params.uid,
    email: cleanEmail,
    whatsappPhone: cleanPhone,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', params.uid), profilePayload);
    batch.set(doc(db, 'users', params.uid, 'private', 'contact'), contactPayload);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${params.uid}`);
  }
}

export async function updateUserProfileAndContact(params: {
  uid: string;
  role?: UserRole;
  displayName: string;
  businessName?: string;
  county: string;
  email: string;
  whatsappPhone: string;
}): Promise<void> {
  const cleanDisplayName = clampString(params.displayName, 100);
  const cleanBusinessName = clampString(params.businessName, 120);
  const cleanCounty = clampString(params.county, 60);
  const cleanEmail = clampString(params.email, 160);
  const cleanPhone = clampString(params.whatsappPhone, 24);

  const profilePatch: Record<string, unknown> = {
    displayName: cleanDisplayName,
    businessName: cleanBusinessName,
    county: cleanCounty,
    updatedAt: serverTimestamp(),
  };
  if (params.role) {
    profilePatch.role = params.role;
  }

  const contactPatch = {
    email: cleanEmail,
    whatsappPhone: cleanPhone,
    updatedAt: serverTimestamp(),
  };

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', params.uid), profilePatch);
    batch.update(doc(db, 'users', params.uid, 'private', 'contact'), contactPatch);
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${params.uid}`);
  }
}

export async function updateUserRole(uid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export function subscribeUserProfile(
  uid: string,
  onProfile: (profile: UserProfile | null) => void,
  onError?: (err: Error) => void
): () => void {
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onProfile(null);
        return;
      }
      const d = snap.data();
      onProfile({
        uid: String(d.uid || uid),
        role: (d.role as UserRole) || 'customer',
        displayName: String(d.displayName || ''),
        businessName: typeof d.businessName === 'string' ? d.businessName : undefined,
        county: String(d.county || 'Nairobi'),
        createdAt: toMillis(d.createdAt),
        updatedAt: toMillis(d.updatedAt),
      });
    },
    (err) => {
      try {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      } catch (wrapped) {
        onError?.(wrapped instanceof Error ? wrapped : new Error(String(wrapped)));
      }
    }
  );
}

export function subscribeUserPrivateContact(
  uid: string,
  onContact: (contact: UserPrivateContact | null) => void
): () => void {
  return onSnapshot(
    doc(db, 'users', uid, 'private', 'contact'),
    (snap) => {
      if (!snap.exists()) {
        onContact(null);
        return;
      }
      const d = snap.data();
      onContact({
        uid: String(d.uid || uid),
        email: String(d.email || ''),
        whatsappPhone: String(d.whatsappPhone || ''),
        updatedAt: toMillis(d.updatedAt),
      });
    },
    (err) => {
      console.warn('Private contact listener notice:', err.message);
      onContact(null);
    }
  );
}

// --- Firestore Quote Persistence ---
function mapDocToStoredQuote(raw: Record<string, unknown>, docId: string): StoredQuote {
  const createdMs = toMillis(raw.createdAt);
  const dispatchedMs = raw.dispatchedAt ? toMillis(raw.dispatchedAt, 0) || null : null;
  const items = Array.isArray(raw.items) ? (raw.items as StoredQuoteItem[]) : [];

  return {
    id: String(raw.id || docId),
    ownerUid: typeof raw.ownerUid === 'string' ? raw.ownerUid : undefined,
    quoteNumber: String(raw.quoteNumber || ''),
    createdAt: createdMs,
    releaseAt: createdMs,
    dispatchedAt: dispatchedMs,
    status: raw.status === 'dispatched' ? 'dispatched' : 'held',
    manualHold: Boolean(raw.manualHold ?? raw.status !== 'dispatched'),
    customerName: String(raw.customerName || ''),
    customerEmail: String(raw.customerEmail || ''),
    customerPhone: String(raw.customerPhone || ''),
    tradeId: String(raw.tradeId || 'roof'),
    tradeName: String(raw.tradeName || 'Roofing'),
    measurement: Number(raw.measurement || 0),
    unitLabel: String(raw.unitLabel || 'm²'),
    finishTier: String(raw.finishTier || 'standard'),
    regionName: String(raw.regionName || 'Nairobi'),
    siteLocation: typeof raw.siteLocation === 'string' ? raw.siteLocation : undefined,
    projectNotes: typeof raw.projectNotes === 'string' ? raw.projectNotes : undefined,
    brandName: String(raw.brandName || 'BuildSmart Kenya'),
    tagline: String(raw.tagline || ''),
    contact: String(raw.contact || ''),
    emblemStyle: String(raw.emblemStyle || 'gable'),
    paletteId: String(raw.paletteId || 'navy-gold'),
    items,
    materialsTotal: Number(raw.materialsTotal || 0),
    labourTotal: Number(raw.labourTotal || 0),
    grandTotal: Number(raw.grandTotal || 0),
    packageId: typeof raw.packageId === 'string' ? raw.packageId : undefined,
    packageLabel: typeof raw.packageLabel === 'string' ? raw.packageLabel : undefined,
    packagePriceKsh:
      typeof raw.packagePriceKsh === 'number' ? raw.packagePriceKsh : undefined,
    paymentRef: typeof raw.paymentRef === 'string' ? raw.paymentRef : undefined,
    partner: typeof raw.partner === 'string' ? raw.partner : undefined,
    whiteLabel: typeof raw.whiteLabel === 'boolean' ? raw.whiteLabel : undefined,
    studioName: typeof raw.studioName === 'string' ? raw.studioName : undefined,
    floorPlanRef: typeof raw.floorPlanRef === 'string' ? raw.floorPlanRef : undefined,
    financingMode: typeof raw.financingMode === 'string' ? raw.financingMode : undefined,
    financingSummary: typeof raw.financingSummary === 'string' ? raw.financingSummary : undefined,
    etimsControlNumber:
      typeof raw.etimsControlNumber === 'string' ? raw.etimsControlNumber : undefined,
    etimsQrPayload: typeof raw.etimsQrPayload === 'string' ? raw.etimsQrPayload : undefined,
  };
}

export async function saveQuoteToFirestore(
  quote: StoredQuote,
  ownerUid: string
): Promise<void> {
  const safeId = quote.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const payload: Record<string, unknown> = {
    id: safeId,
    ownerUid,
    quoteNumber: clampString(quote.quoteNumber, 40),
    status: 'held',
    manualHold: true,
    customerName: clampString(quote.customerName, 120),
    customerEmail: clampString(quote.customerEmail, 160),
    customerPhone: clampString(quote.customerPhone, 24),
    tradeId: clampString(quote.tradeId, 32),
    tradeName: clampString(quote.tradeName, 80),
    measurement: Number(quote.measurement) || 0,
    unitLabel: clampString(quote.unitLabel, 24),
    finishTier: clampString(quote.finishTier, 24),
    regionName: clampString(quote.regionName, 80),
    brandName: clampString(quote.brandName, 120),
    tagline: clampString(quote.tagline, 120),
    contact: clampString(quote.contact, 120),
    emblemStyle: clampString(quote.emblemStyle, 32),
    paletteId: clampString(quote.paletteId, 32),
    items: (quote.items || []).slice(0, 35),
    materialsTotal: Math.max(0, Number(quote.materialsTotal) || 0),
    labourTotal: Math.max(0, Number(quote.labourTotal) || 0),
    grandTotal: Math.max(0, Number(quote.grandTotal) || 0),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (quote.siteLocation?.trim()) {
    payload.siteLocation = clampString(quote.siteLocation, 120);
  }
  if (quote.projectNotes?.trim()) {
    payload.projectNotes = clampString(quote.projectNotes, 600);
  }
  if (quote.packageId?.trim()) {
    payload.packageId = clampString(quote.packageId, 32);
  }
  if (quote.packageLabel?.trim()) {
    payload.packageLabel = clampString(quote.packageLabel, 80);
  }
  if (typeof quote.packagePriceKsh === 'number' && quote.packagePriceKsh >= 0) {
    payload.packagePriceKsh = quote.packagePriceKsh;
  }
  if (quote.paymentRef?.trim()) {
    payload.paymentRef = clampString(quote.paymentRef, 80);
  }
  if (quote.partner?.trim()) {
    payload.partner = clampString(quote.partner, 120);
  }
  if (typeof quote.whiteLabel === 'boolean') {
    payload.whiteLabel = quote.whiteLabel;
  }
  if (quote.studioName?.trim()) {
    payload.studioName = clampString(quote.studioName, 120);
  }
  if (quote.floorPlanRef?.trim()) {
    payload.floorPlanRef = clampString(quote.floorPlanRef, 300);
  }
  if (quote.financingMode?.trim()) {
    payload.financingMode = clampString(quote.financingMode, 40);
  }
  if (quote.financingSummary?.trim()) {
    payload.financingSummary = clampString(quote.financingSummary, 500);
  }

  try {
    await setDoc(doc(db, 'quotes', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `quotes/${safeId}`);
  }
}

export function subscribeUserQuotes(
  ownerUid: string,
  onQuotes: (quotes: StoredQuote[]) => void
): () => void {
  const q = query(
    collection(db, 'quotes'),
    where('ownerUid', '==', ownerUid),
    limit(50)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapDocToStoredQuote(d.data() as Record<string, unknown>, d.id))
        .sort((a, b) => b.createdAt - a.createdAt);
      onQuotes(list);
    },
    (err) => {
      console.warn('User quotes listener notice:', err.message);
      onQuotes([]);
    }
  );
}

export function subscribeAllQuotesForAdmin(
  onQuotes: (quotes: StoredQuote[]) => void
): () => void {
  const q = query(collection(db, 'quotes'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => mapDocToStoredQuote(d.data() as Record<string, unknown>, d.id))
        .sort((a, b) => b.createdAt - a.createdAt);
      onQuotes(list);
    },
    (err) => {
      console.warn('Admin quotes listener notice:', err.message);
    }
  );
}

export async function updateQuoteInFirestoreByAdmin(
  quoteId: string,
  patch: {
    status?: 'held' | 'dispatched';
    manualHold?: boolean;
    dispatchedAt?: 'server' | null;
    paymentRef?: string;
    etimsControlNumber?: string;
    etimsQrPayload?: string;
  }
): Promise<void> {
  const safeId = quoteId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const payload: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.manualHold !== undefined) payload.manualHold = patch.manualHold;
  if (patch.dispatchedAt === 'server') {
    payload.dispatchedAt = serverTimestamp();
  } else if (patch.dispatchedAt === null) {
    payload.dispatchedAt = null;
  }
  if (patch.paymentRef !== undefined) {
    payload.paymentRef = clampString(patch.paymentRef, 80);
  }
  if (patch.etimsControlNumber !== undefined) {
    payload.etimsControlNumber = clampString(patch.etimsControlNumber, 64);
  }
  if (patch.etimsQrPayload !== undefined) {
    payload.etimsQrPayload = clampString(patch.etimsQrPayload, 256);
  }

  try {
    await updateDoc(doc(db, 'quotes', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotes/${safeId}`);
  }
}

export async function updateQuotePaymentRefInFirestore(
  quoteId: string,
  paymentRef: string
): Promise<void> {
  const safeId = quoteId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  try {
    await updateDoc(doc(db, 'quotes', safeId), {
      paymentRef: clampString(paymentRef, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `quotes/${safeId}`);
  }
}

// --- Live Vendor Prices ---
export interface LiveVendorPrices {
  cementBag: number;
  steelRebarM: number;
  sandTonne: number;
  ballastTonne: number;
  mabatiSqm: number;
  cabroSqm: number;
  paintLitre: number;
  storeName?: string;
  county?: string;
  updatedAt?: string;
}

export const DEFAULT_VENDOR_PRICES: LiveVendorPrices = {
  cementBag: 760,
  steelRebarM: 350,
  sandTonne: 3000,
  ballastTonne: 2400,
  mabatiSqm: 635,
  cabroSqm: 950,
  paintLitre: 650,
  storeName: 'Kenya National Hardware Average',
  county: 'National Benchmark',
  updatedAt: new Date().toISOString(),
};

export const TRACKED_MATERIALS = [
  { id: 'cement', name: 'Portland Cement (50kg Bag)', unit: 'KSh / 50kg bag', key: 'cementBag', basePrice: 760, volatility: 25 },
  { id: 'steel', name: 'Structural Steel Rebar D10/D12', unit: 'KSh / metre', key: 'steelRebarM', basePrice: 350, volatility: 18 },
  { id: 'mabati', name: 'Roofing Mabati Gauge 28', unit: 'KSh / m²', key: 'mabatiSqm', basePrice: 635, volatility: 30 },
  { id: 'sand', name: 'Clean River Sand', unit: 'KSh / tonne', key: 'sandTonne', basePrice: 3000, volatility: 120 },
  { id: 'ballast', name: 'Crushed Ballast Aggregate', unit: 'KSh / tonne', key: 'ballastTonne', basePrice: 2400, volatility: 90 },
  { id: 'cabro', name: 'Cabro Paver Blocks 60mm', unit: 'KSh / m²', key: 'cabroSqm', basePrice: 950, volatility: 40 },
  { id: 'paint', name: 'Weatherguard Exterior Paint', unit: 'KSh / litre', key: 'paintLitre', basePrice: 650, volatility: 20 },
] as const;

export type TrackedMaterialId = typeof TRACKED_MATERIALS[number]['id'];

export function generate30DayPriceHistory(materialId: TrackedMaterialId, currentPrice?: number) {
  const meta = TRACKED_MATERIALS.find((m) => m.id === materialId) ?? TRACKED_MATERIALS[0];
  const targetCurrent = currentPrice && currentPrice > 0 ? currentPrice : meta.basePrice;
  const history: { date: string; displayDate: string; price: number; volume: number }[] = [];

  const today = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const dayStr = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
    const fullDate = d.toISOString().split('T')[0];

    const progress = (30 - i) / 30;
    const wave = Math.sin(i * 0.45) * meta.volatility * (1 - progress * 0.3);
    const drift = ((15 - i) / 30) * (meta.volatility * 0.6);
    const pointPrice = i === 0 ? targetCurrent : Math.round(targetCurrent - drift + wave);

    history.push({
      date: fullDate,
      displayDate: dayStr,
      price: Math.max(10, pointPrice),
      volume: Math.round(180 + Math.abs(Math.sin(i)) * 240),
    });
  }

  return history;
}

export function subscribeToLiveVendorPrices(callback: (prices: LiveVendorPrices) => void) {
  const targetDoc = doc(db, 'vendor_prices', 'active_market');

  const unsubscribe = onSnapshot(
    targetDoc,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as Record<string, unknown>;
        callback({
          cementBag: Number(data.cementBag ?? DEFAULT_VENDOR_PRICES.cementBag),
          steelRebarM: Number(data.steelRebarM ?? DEFAULT_VENDOR_PRICES.steelRebarM),
          sandTonne: Number(data.sandTonne ?? DEFAULT_VENDOR_PRICES.sandTonne),
          ballastTonne: Number(data.ballastTonne ?? DEFAULT_VENDOR_PRICES.ballastTonne),
          mabatiSqm: Number(data.mabatiSqm ?? DEFAULT_VENDOR_PRICES.mabatiSqm),
          cabroSqm: Number(data.cabroSqm ?? DEFAULT_VENDOR_PRICES.cabroSqm),
          paintLitre: Number(data.paintLitre ?? DEFAULT_VENDOR_PRICES.paintLitre),
          storeName:
            typeof data.storeName === 'string' && data.storeName
              ? data.storeName
              : DEFAULT_VENDOR_PRICES.storeName,
          county:
            typeof data.county === 'string' && data.county
              ? data.county
              : DEFAULT_VENDOR_PRICES.county,
          updatedAt: toIsoString(data.updatedAt),
        });
      } else {
        callback(DEFAULT_VENDOR_PRICES);
      }
    },
    (err) => {
      console.warn('Live vendor prices fallback active:', err.message);
      callback(DEFAULT_VENDOR_PRICES);
    }
  );

  return unsubscribe;
}

export async function saveVendorPricesToFirestore(
  storeId: string,
  prices: LiveVendorPrices
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in with a verified Vendor or Owner account before publishing rates.');
  }

  const cleanStoreId =
    storeId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '_').slice(0, 128) || 'active_market';
  const baseFields = {
    updatedByUid: uid,
    storeName: clampString(prices.storeName || 'BuildSmart Hardware Vendor', 120),
    county: clampString(prices.county || 'Nairobi', 80),
    cementBag: Math.max(0, Math.min(100000, Number(prices.cementBag) || DEFAULT_VENDOR_PRICES.cementBag)),
    steelRebarM: Math.max(0, Math.min(100000, Number(prices.steelRebarM) || DEFAULT_VENDOR_PRICES.steelRebarM)),
    sandTonne: Math.max(0, Math.min(200000, Number(prices.sandTonne) || DEFAULT_VENDOR_PRICES.sandTonne)),
    ballastTonne: Math.max(0, Math.min(200000, Number(prices.ballastTonne) || DEFAULT_VENDOR_PRICES.ballastTonne)),
    mabatiSqm: Math.max(0, Math.min(100000, Number(prices.mabatiSqm) || DEFAULT_VENDOR_PRICES.mabatiSqm)),
    cabroSqm: Math.max(0, Math.min(100000, Number(prices.cabroSqm) || DEFAULT_VENDOR_PRICES.cabroSqm)),
    paintLitre: Math.max(0, Math.min(100000, Number(prices.paintLitre) || DEFAULT_VENDOR_PRICES.paintLitre)),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'vendor_prices', cleanStoreId), {
      ...baseFields,
      storeId: cleanStoreId,
    });
    if (cleanStoreId !== 'active_market') {
      await setDoc(doc(db, 'vendor_prices', 'active_market'), {
        ...baseFields,
        storeId: 'active_market',
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `vendor_prices/${cleanStoreId}`);
  }
}
