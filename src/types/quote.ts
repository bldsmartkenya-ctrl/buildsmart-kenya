export interface StoredQuoteItem {
  description: string;
  quantity: string;
  unit: string;
  estimatedKsh: number;
  category: 'materials' | 'labour';
}

export interface StoredQuote {
  id: string;
  ownerUid?: string;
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
  etimsControlNumber?: string;
  etimsQrPayload?: string;
  ownerEmailedAt?: number | null;
  customerEmailedAt?: number | null;
  paymentRef?: string;
  releaseCode?: string;
  packageId?: string;
  packageLabel?: string;
  packagePriceKsh?: number;
  partner?: string;
  whiteLabel?: boolean;
  studioName?: string;
  floorPlanRef?: string;
  financingMode?: string;
  financingSummary?: string;
}
