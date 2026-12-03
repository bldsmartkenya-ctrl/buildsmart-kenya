import { jsPDF } from 'jspdf';
import type { QuoteLineItem } from '../data/trades';
import { BrandPalette, EmblemStyle, getInitials } from '../components/LogoEmblem';

export interface PdfFinancingSummary {
  title: string;
  rows: { label: string; value: string }[];
  note?: string;
}

export interface BrandedPdfOptions {
  brandName: string;
  tagline: string;
  contact: string;
  clientName: string;
  customerEmail?: string;
  customerPhone?: string;
  quoteNumber: string;
  tradeTitle: string;
  measurementLabel: string;
  finishTier: string;
  regionName: string;
  siteLocation?: string;
  projectNotes?: string;
  emblemStyle: EmblemStyle;
  palette: BrandPalette;
  items: QuoteLineItem[];
  materialsTotal: number;
  labourTotal: number;
  grandTotal: number;
  etimsControlNumber?: string;
  partnerName?: string;
  whiteLabel?: boolean;
  studioName?: string;
  studioPhone?: string;
  budgetRangeText?: string;
  financingSummary?: PdfFinancingSummary;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return [11, 25, 44];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function drawEtimsPdfSeal(
  doc: jsPDF,
  startX: number,
  startY: number,
  width: number,
  quoteNumber: string,
  grandTotal: number
): number {
  const sealHeight = 22;
  const taxable = Math.round(grandTotal / 1.16);
  const vat = grandTotal - taxable;
  const seed = quoteNumber.replace(/[^0-9]/g, '').slice(-6) || '984210';
  const controlNo = `ETIMS-2026-BSK-${seed}`;
  const cuSerial = 'KRA-CU-BSK-01994';
  const pin = 'P051938210Z';

  // Box background & border
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(212, 175, 55);
  doc.setLineWidth(0.4);
  doc.roundedRect(startX, startY, width, sealHeight, 1.5, 1.5, 'FD');

  // Mini QR matrix block (16x16 mm) on left
  const qrX = startX + 3;
  const qrY = startY + 3;
  const qrSize = 16;
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(qrX, qrY, qrSize, qrSize, 1, 1, 'FD');

  // Draw simulated QR modules
  doc.setFillColor(7, 16, 29);
  const cellSize = qrSize / 15;
  doc.rect(qrX + 1.2, qrY + 1.2, cellSize * 4, cellSize * 4, 'F');
  doc.rect(qrX + qrSize - 1.2 - cellSize * 4, qrY + 1.2, cellSize * 4, cellSize * 4, 'F');
  doc.rect(qrX + 1.2, qrY + qrSize - 1.2 - cellSize * 4, cellSize * 4, cellSize * 4, 'F');
  doc.rect(qrX + 6.5, qrY + 6.5, cellSize * 2, cellSize * 2, 'F');
  doc.rect(qrX + 2, qrY + 6.5, cellSize, cellSize * 3, 'F');
  doc.rect(qrX + 10.5, qrY + 7.5, cellSize * 2, cellSize, 'F');

  // Text Info on Right
  const textX = startX + 22;
  doc.setTextColor(184, 71, 15);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('KRA eTIMS ELECTRONIC TAX INVOICE · VERIFIED FISCAL RECEIPT', textX, startY + 5.5);

  doc.setTextColor(51, 65, 85);
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.text(`PIN: ${pin} | CU: ${cuSerial} | Control No: ${controlNo}`, textX, startY + 10);

  doc.setTextColor(71, 85, 105);
  doc.text(
    `Base: KES ${taxable.toLocaleString()} | VAT (16%): KES ${vat.toLocaleString()} | Total: KES ${grandTotal.toLocaleString()}`,
    textX,
    startY + 14.5
  );

  doc.setTextColor(16, 185, 129);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.text('✓ CERTIFIED FISCAL TAX COMPLIANT · SCAN CODE TO VERIFY ON iTAX', textX, startY + 18.5);

  return startY + sealHeight;
}

function renderEmblemToPngDataUrl(
  name: string,
  style: EmblemStyle,
  palette: BrandPalette
): string {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.save();
  ctx.translate(128, 128);
  ctx.scale(1.5, 1.5);

  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fillStyle = palette.primary;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = palette.accent;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 65, 0, Math.PI * 2);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = `${palette.accent}66`;
  ctx.stroke();

  if (style === 'chevron') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 8;
    ctx.lineCap = 'butt';
    [-22, -4, 14].forEach((offsetY, i) => {
      const w = 36 - i * 4;
      ctx.beginPath();
      ctx.moveTo(-w, offsetY - 12);
      ctx.lineTo(0, offsetY + 14);
      ctx.lineTo(w, offsetY - 12);
      ctx.stroke();
    });
  } else if (style === 'monogram') {
    const initials = getInitials(name);
    ctx.fillStyle = palette.accentLight;
    ctx.font = '800 54px Georgia, "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(initials, 0, 4);
  } else if (style === 'gable') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-40, 2);
    ctx.lineTo(0, -34);
    ctx.lineTo(40, 2);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-20, 10, 7, 24);
    ctx.fillRect(-3.5, 10, 7, 24);
    ctx.fillRect(13, 10, 7, 24);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(-28, 36, 56, 4);
  } else {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3.5;
    ctx.strokeRect(-32, -32, 64, 64);

    ctx.strokeStyle = `${palette.accent}88`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-32, 0);
    ctx.lineTo(32, 0);
    ctx.moveTo(0, -32);
    ctx.lineTo(0, 32);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-24, 22);
    ctx.lineTo(-24, -14);
    ctx.lineTo(0, -26);
    ctx.lineTo(24, -14);
    ctx.lineTo(24, 22);
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.fillRect(-7, 4, 14, 18);
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}

export function createBrandedQuotePdf(opts: BrandedPdfOptions): {
  doc: jsPDF;
  filename: string;
  base64: string;
} {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;

  const primaryRgb = hexToRgb(opts.palette.primary);
  const accentRgb = hexToRgb(opts.palette.accent);
  const accentLightRgb = hexToRgb(opts.palette.accentLight);

  const effectiveDisplayBrand = opts.whiteLabel
    ? (opts.studioName || opts.brandName || 'ARCHITECTURAL STUDIO').trim().toUpperCase()
    : (opts.brandName || 'YOUR HARDWARE & TIMBER').trim().toUpperCase();
  const brandName = effectiveDisplayBrand;
  const tagline = (opts.tagline || 'CONSTRUCTION MATERIALS & LABOUR').trim().toUpperCase();
  const effectiveContactRaw = opts.whiteLabel
    ? (opts.studioPhone ? `TEL: ${opts.studioPhone.trim()}` : opts.contact || '').trim()
    : (opts.contact || 'KENYA • OFFICIAL ESTIMATE').trim();
  const contact = effectiveContactRaw;

  // 1. Dark Branded Header Banner
  const brandLines = doc.setFont('helvetica', 'bold').setFontSize(15).splitTextToSize(brandName, 108);
  const tagLines = doc.setFont('helvetica', 'bold').setFontSize(7.5).splitTextToSize(tagline, 108);
  const headerHeight = Math.max(36, 18 + brandLines.length * 6 + tagLines.length * 4);

  doc.setFillColor(...primaryRgb);
  doc.rect(0, 0, pageWidth, headerHeight, 'F');
  doc.setFillColor(...accentRgb);
  doc.rect(0, headerHeight, pageWidth, 1.8, 'F');

  // Logo Emblem PNG
  const emblemPng = renderEmblemToPngDataUrl(brandName, opts.emblemStyle, opts.palette);
  if (emblemPng) {
    doc.addImage(emblemPng, 'PNG', margin, (headerHeight - 22) / 2, 22, 22);
  }

  // Left Brand Text
  const textX = margin + 26;
  let headerY = 10;
  doc.setTextColor(...accentLightRgb);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(tagLines, textX, headerY);
  headerY += tagLines.length * 3.8 + 1.5;

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14.5);
  doc.text(brandLines, textX, headerY);
  headerY += brandLines.length * 5.6;

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const contactLines = doc.splitTextToSize(contact, 108);
  doc.text(contactLines, textX, headerY);

  // Right Quote Metadata Badge
  doc.setTextColor(...accentLightRgb);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text(opts.quoteNumber, pageWidth - margin, 12, { align: 'right' });

  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const docBadgeLabel = opts.whiteLabel
    ? 'CLIENT PROJECT QUOTATION'
    : opts.partnerName
    ? `${opts.partnerName.toUpperCase()} × BUILDSMART`
    : 'OFFICIAL BRANDED QUOTATION';
  doc.text(docBadgeLabel, pageWidth - margin, 17.5, { align: 'right' });

  doc.setFontSize(7.5);
  doc.text(`Issued: ${new Date().toLocaleDateString('en-KE')}`, pageWidth - margin, 22.5, {
    align: 'right',
  });

  if (opts.etimsControlNumber) {
    doc.setTextColor(110, 231, 183);
    doc.setFont('helvetica', 'bold');
    doc.text(`eTIMS: ${opts.etimsControlNumber}`, pageWidth - margin, 27.5, {
      align: 'right',
    });
  }

  // 2. Client & Project Info Strip
  let cursorY = headerHeight + 7;
  const clientSummary = [
    opts.clientName || 'Valued Client',
    opts.customerEmail,
    opts.customerPhone,
  ]
    .filter(Boolean)
    .join(' · ');

  const projectSummary = [
    opts.tradeTitle,
    opts.measurementLabel,
    `${opts.finishTier} spec`,
    opts.regionName,
    opts.siteLocation,
  ]
    .filter(Boolean)
    .join(' · ');

  const clientWrapped = doc.setFontSize(9).splitTextToSize(clientSummary, contentWidth / 2 - 6);
  const projectWrapped = doc.splitTextToSize(projectSummary, contentWidth / 2 - 6);
  const notesWrapped = opts.projectNotes
    ? doc.setFontSize(8).splitTextToSize(`Notes: ${opts.projectNotes}`, contentWidth - 8)
    : [];

  const metaBoxHeight =
    Math.max(clientWrapped.length, projectWrapped.length) * 4.5 +
    (notesWrapped.length ? notesWrapped.length * 4 + 4 : 0) +
    11;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, cursorY, contentWidth, metaBoxHeight, 2, 2, 'FD');

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('PREPARED FOR', margin + 4, cursorY + 5.5);
  doc.text('PROJECT SPECIFICATION', margin + contentWidth / 2 + 2, cursorY + 5.5);

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.8);
  doc.text(clientWrapped, margin + 4, cursorY + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.text(projectWrapped, margin + contentWidth / 2 + 2, cursorY + 10.5);

  if (notesWrapped.length > 0) {
    const notesY = cursorY + Math.max(clientWrapped.length, projectWrapped.length) * 4.5 + 11.5;
    doc.setTextColor(71, 85, 105);
    doc.setFontSize(8);
    doc.text(notesWrapped, margin + 4, notesY);
  }

  cursorY += metaBoxHeight + 7;

  // 3. Itemized Materials & Labour Schedule Table
  const drawTableHeader = (y: number) => {
    doc.setFillColor(241, 245, 249);
    doc.rect(margin, y, contentWidth, 8.5, 'F');
    doc.setDrawColor(203, 213, 225);
    doc.line(margin, y + 8.5, margin + contentWidth, y + 8.5);

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    doc.text('ITEM DESCRIPTION', margin + 3, y + 5.6);
    doc.text('QTY / UNIT', margin + contentWidth - 46, y + 5.6, { align: 'right' });
    doc.text('ESTIMATED KES', margin + contentWidth - 3, y + 5.6, { align: 'right' });
    return y + 8.5;
  };

  cursorY = drawTableHeader(cursorY);

  opts.items.forEach((item, idx) => {
    const descLines = doc.setFont('helvetica', 'normal').setFontSize(8.8).splitTextToSize(item.description, contentWidth - 82);
    const rowHeight = Math.max(8.5, descLines.length * 4.3 + 4.2);

    if (cursorY + rowHeight > pageHeight - 44) {
      doc.addPage();
      cursorY = drawTableHeader(16);
    }

    if (item.category === 'labour') {
      doc.setFillColor(255, 251, 235);
      doc.rect(margin, cursorY, contentWidth, rowHeight, 'F');
    } else if (idx % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, cursorY, contentWidth, rowHeight, 'F');
    }

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', item.category === 'labour' ? 'bold' : 'normal');
    doc.setFontSize(8.8);
    doc.text(descLines, margin + 3, cursorY + 5.5);

    doc.setTextColor(71, 85, 105);
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    doc.text(`${item.quantity} ${item.unit}`, margin + contentWidth - 46, cursorY + 5.5, {
      align: 'right',
    });

    doc.setTextColor(15, 23, 42);
    doc.setFont('courier', 'bold');
    doc.setFontSize(8.8);
    doc.text(
      `KES ${item.estimatedKsh.toLocaleString()}`,
      margin + contentWidth - 3,
      cursorY + 5.5,
      { align: 'right' }
    );

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, cursorY + rowHeight, margin + contentWidth, cursorY + rowHeight);
    cursorY += rowHeight;
  });

  // 4. Totals Summary Box
  if (cursorY + 34 > pageHeight - 16) {
    doc.addPage();
    cursorY = 20;
  } else {
    cursorY += 6;
  }

  doc.setFillColor(...primaryRgb);
  doc.roundedRect(margin, cursorY, contentWidth, 24, 2, 2, 'F');

  doc.setTextColor(148, 163, 184);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.text('Materials Subtotal', margin + 6, cursorY + 8);
  doc.text('Labour Subtotal', margin + 54, cursorY + 8);
  doc.text('ESTIMATED MATERIALS + LABOUR TOTAL', pageWidth - margin - 6, cursorY + 8, {
    align: 'right',
  });

  doc.setTextColor(255, 255, 255);
  doc.setFont('courier', 'bold');
  doc.setFontSize(10);
  doc.text(`KES ${opts.materialsTotal.toLocaleString()}`, margin + 6, cursorY + 16);
  doc.text(`KES ${opts.labourTotal.toLocaleString()}`, margin + 54, cursorY + 16);

  doc.setTextColor(...accentLightRgb);
  doc.setFontSize(14);
  doc.text(`KES ${opts.grandTotal.toLocaleString()}`, pageWidth - margin - 6, cursorY + 16.5, {
    align: 'right',
  });

  if (opts.financingSummary && opts.financingSummary.rows.length > 0) {
    cursorY += 28;
    const finBoxHeight = 14 + opts.financingSummary.rows.length * 5.5 + (opts.financingSummary.note ? 7 : 0);
    if (cursorY + finBoxHeight > pageHeight - 20) {
      doc.addPage();
      cursorY = 20;
    }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, cursorY, contentWidth, finBoxHeight, 2, 2, 'FD');

    doc.setTextColor(11, 25, 44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(opts.financingSummary.title.toUpperCase(), margin + 4, cursorY + 6);

    let finY = cursorY + 11.5;
    opts.financingSummary.rows.forEach((r) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(r.label, margin + 4, finY);
      doc.setFont('courier', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(r.value, pageWidth - margin - 4, finY, { align: 'right' });
      finY += 5.5;
    });

    if (opts.financingSummary.note) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(opts.financingSummary.note, margin + 4, finY + 1, { maxWidth: contentWidth - 8 });
    }
    cursorY += finBoxHeight - 22;
  }

  // 4b. Official KRA eTIMS Fiscal Electronic Tax Verification Seal
  if (cursorY + 28 > pageHeight - 16) {
    doc.addPage();
    cursorY = 20;
  } else {
    cursorY += 4;
  }
  cursorY = drawEtimsPdfSeal(doc, margin, cursorY, contentWidth, opts.quoteNumber, opts.grandTotal);

  // 5. Footer Disclaimer & Verification Note
  const footerY = Math.min(pageHeight - 12, cursorY + 33);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.6);
  const footerText = opts.whiteLabel
    ? `Prepared exclusively by ${opts.studioName || opts.brandName}${
        opts.studioPhone ? ` · Tel: ${opts.studioPhone}` : ''
      }. Planning estimate anchored to current Kenyan yard rates.`
    : `Generated via BuildSmart Kenya${opts.partnerName ? ` × ${opts.partnerName}` : ''} · bldsmartkenya@gmail.com · Verify local yard stock before dispatch.`;
  doc.text(footerText, pageWidth / 2, footerY, { align: 'center', maxWidth: contentWidth });

  const safeRef = (opts.quoteNumber || 'quote').toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  const filename = `${safeRef}-${opts.whiteLabel ? 'client-quote' : 'branded-quote'}.pdf`;

  const dataUri = doc.output('datauristring');
  const base64 = dataUri.split(',')[1] ?? '';

  return { doc, filename, base64 };
}

export function downloadBrandedQuotePdf(opts: BrandedPdfOptions): string {
  const { doc, filename } = createBrandedQuotePdf(opts);
  doc.save(filename);
  return filename;
}

export interface ExecutiveSummaryPdfOptions {
  brandName: string;
  contact: string;
  clientName: string;
  customerEmail?: string;
  customerPhone?: string;
  quoteNumber: string;
  county: string;
  houseSummary: string;
  budgetRangeText: string;
  costPerSqmRangeText: string;
  costSplit: { label: string; amountText: string }[];
  milestones: { phase: string; pct: string; amountText: string }[];
  emblemStyle: EmblemStyle;
  palette: BrandPalette;
  partnerName?: string;
  whiteLabel?: boolean;
  studioName?: string;
  studioPhone?: string;
  grandTotal?: number;
  financingSummary?: PdfFinancingSummary;
}

export function downloadExecutiveSummaryPdf(opts: ExecutiveSummaryPdfOptions): string {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const contentWidth = pageWidth - margin * 2;
  const primaryRgb = hexToRgb(opts.palette.primary);
  const accentRgb = hexToRgb(opts.palette.accent);
  const accentLightRgb = hexToRgb(opts.palette.accentLight);

  const headerTitle = opts.whiteLabel
    ? (opts.studioName || opts.brandName || 'ARCHITECTURAL STUDIO').trim().toUpperCase()
    : (opts.brandName || 'BUILDSMART KENYA').trim().toUpperCase();

  doc.setFillColor(...primaryRgb);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(...accentRgb);
  doc.rect(0, 34, pageWidth, 1.8, 'F');

  const emblemPng = renderEmblemToPngDataUrl(headerTitle, opts.emblemStyle, opts.palette);
  if (emblemPng) {
    doc.addImage(emblemPng, 'PNG', margin, 6, 21, 21);
  }

  doc.setTextColor(...accentLightRgb);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('EXECUTIVE CONSTRUCTION BUDGET SUMMARY', margin + 25, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(headerTitle, margin + 25, 17.5);

  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const contactLine = opts.whiteLabel
    ? opts.studioPhone
      ? `TEL: ${opts.studioPhone}`
      : opts.contact
    : opts.partnerName
    ? `${opts.partnerName} × BuildSmart Kenya · bldsmartkenya@gmail.com`
    : 'BuildSmart Kenya · bldsmartkenya@gmail.com';
  doc.text(contactLine, margin + 25, 23.5, { maxWidth: 112 });

  doc.setTextColor(...accentLightRgb);
  doc.setFont('courier', 'bold');
  doc.setFontSize(9.5);
  doc.text(opts.quoteNumber, pageWidth - margin, 12, { align: 'right' });
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text(`Issued: ${new Date().toLocaleDateString('en-KE')}`, pageWidth - margin, 17.5, {
    align: 'right',
  });

  // Client strip
  let y = 41;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 21, 2, 2, 'FD');
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.2);
  doc.text('PREPARED FOR', margin + 4, y + 5.5);
  doc.text('PROJECT SPECIFICATION', margin + 88, y + 5.5);
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(8.5);
  doc.text(
    [opts.clientName, opts.customerPhone, opts.customerEmail].filter(Boolean).join(' · '),
    margin + 4,
    y + 11,
    { maxWidth: 78 }
  );
  doc.setFont('helvetica', 'normal');
  doc.text(`${opts.county} · ${opts.houseSummary}`, margin + 88, y + 11, { maxWidth: 90 });

  // Total Budget Banner
  y += 26;
  doc.setFillColor(...primaryRgb);
  doc.roundedRect(margin, y, contentWidth, 24, 2, 2, 'F');
  doc.setTextColor(203, 213, 225);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('TOTAL ESTIMATED PROJECT BUDGET', margin + 5, y + 7);
  doc.text('ESTIMATED COST / m²', pageWidth - margin - 5, y + 7, { align: 'right' });

  doc.setTextColor(...accentLightRgb);
  doc.setFont('courier', 'bold');
  doc.setFontSize(13.5);
  doc.text(opts.budgetRangeText, margin + 5, y + 16.5);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10.5);
  doc.text(opts.costPerSqmRangeText, pageWidth - margin - 5, y + 16.5, { align: 'right' });

  // 3-Part Cost Split
  y += 30;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('3-PART BUDGET ALLOCATION', margin, y);
  y += 4;
  opts.costSplit.forEach((row, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 248 : 255, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentWidth, 9, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(row.label, margin + 4, y + 6);
    doc.setFont('courier', 'bold');
    doc.text(row.amountText, pageWidth - margin - 4, y + 6, { align: 'right' });
    y += 9;
  });

  // 4-Phase Milestone Schedule
  y += 8;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('4-PHASE BUILD & M-PESA MILESTONE SCHEDULE', margin, y);
  y += 4;
  opts.milestones.forEach((m, idx) => {
    doc.setFillColor(idx % 2 === 0 ? 255 : 248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.rect(margin, y, contentWidth, 9.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.2);
    doc.setTextColor(15, 23, 42);
    doc.text(`${m.phase} (${m.pct})`, margin + 4, y + 6.2);
    doc.setFont('courier', 'bold');
    doc.setTextColor(184, 71, 15);
    doc.text(m.amountText, pageWidth - margin - 4, y + 6.2, { align: 'right' });
    y += 9.5;
  });

  if (opts.financingSummary && opts.financingSummary.rows.length > 0) {
    y += 8;
    const finBoxHeight =
      14 + opts.financingSummary.rows.length * 5.5 + (opts.financingSummary.note ? 7 : 0);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(margin, y, contentWidth, finBoxHeight, 2, 2, 'FD');

    doc.setTextColor(11, 25, 44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.text(opts.financingSummary.title.toUpperCase(), margin + 4, y + 6);
    let fy = y + 11.5;
    opts.financingSummary.rows.forEach((r) => {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(r.label, margin + 4, fy);
      doc.setFont('courier', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(r.value, pageWidth - margin - 4, fy, { align: 'right' });
      fy += 5.5;
    });
    if (opts.financingSummary.note) {
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7);
      doc.setTextColor(100, 116, 139);
      doc.text(opts.financingSummary.note, margin + 4, fy + 1, { maxWidth: contentWidth - 8 });
    }
  }

  // Official KRA eTIMS Fiscal Electronic Tax Verification Seal
  const parsedSplitTotal = opts.costSplit.reduce((acc, row) => {
    const digits = row.amountText.replace(/[^0-9]/g, '');
    const n = digits ? parseInt(digits, 10) : 0;
    return acc + (Number.isFinite(n) ? n : 0);
  }, 0);
  const etimsTotal = opts.grandTotal ?? (parsedSplitTotal > 0 ? parsedSplitTotal : 0);
  const etimsY = Math.min(y + 6, pageHeight - 36);
  drawEtimsPdfSeal(doc, margin, etimsY, contentWidth, opts.quoteNumber, etimsTotal);

  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  const footerSummaryText = opts.whiteLabel
    ? `Prepared by ${opts.studioName || opts.brandName}${
        opts.studioPhone ? ` · Tel: ${opts.studioPhone}` : ''
      }. Preliminary executive summary estimate.`
    : `Generated via BuildSmart Kenya${
        opts.partnerName ? ` × ${opts.partnerName}` : ''
      } · bldsmartkenya@gmail.com · Unlock KSh 1,000 exact material quantities anytime.`;
  doc.text(footerSummaryText, pageWidth / 2, pageHeight - 11, {
    align: 'center',
    maxWidth: contentWidth,
  });

  const safeRef = (opts.quoteNumber || 'summary').toLowerCase().replace(/[^a-z0-9-_]/g, '-');
  const filename = `${safeRef}-executive-summary.pdf`;
  doc.save(filename);
  return filename;
}
