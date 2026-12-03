import React from 'react';
import { QuoteLineItem } from '../data/trades';

export type EmblemStyle = 'chevron' | 'monogram' | 'gable' | 'blueprint';
export type BrandPaletteId = 'navy-gold' | 'obsidian-terracotta' | 'forest-brass' | 'slate-copper';

export interface BrandPalette {
  id: BrandPaletteId;
  name: string;
  primary: string;
  deep: string;
  accent: string;
  accentLight: string;
  onPrimary: string;
}

export const BRAND_PALETTES: Record<BrandPaletteId, BrandPalette> = {
  'navy-gold': {
    id: 'navy-gold',
    name: 'Navy & Gold',
    primary: '#0B192C',
    deep: '#07101D',
    accent: '#D4AF37',
    accentLight: '#F3E5AB',
    onPrimary: '#FFFFFF',
  },
  'obsidian-terracotta': {
    id: 'obsidian-terracotta',
    name: 'Charcoal & Terracotta',
    primary: '#1C1917',
    deep: '#12100E',
    accent: '#D97706',
    accentLight: '#FDE68A',
    onPrimary: '#FAF8F5',
  },
  'forest-brass': {
    id: 'forest-brass',
    name: 'Forest & Brass',
    primary: '#0F291E',
    deep: '#091A13',
    accent: '#C9A227',
    accentLight: '#F5E7B2',
    onPrimary: '#FFFFFF',
  },
  'slate-copper': {
    id: 'slate-copper',
    name: 'Slate & Copper',
    primary: '#1E293B',
    deep: '#0F172A',
    accent: '#E07A5F',
    accentLight: '#F9C5B5',
    onPrimary: '#FFFFFF',
  },
};

export function getInitials(name: string): string {
  const clean = name.replace(/[^a-zA-Z0-9\s]/g, '').trim();
  if (!clean) return 'BK';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

interface LogoEmblemProps {
  name: string;
  style: EmblemStyle;
  palette: BrandPalette;
  size?: number;
}

export const LogoEmblem: React.FC<LogoEmblemProps> = ({
  name,
  style,
  palette,
  size = 64,
}) => {
  const initials = getInitials(name);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      fill="none"
      aria-label={`${name} generated emblem`}
      className="shrink-0"
    >
      <circle cx="80" cy="80" r="74" fill={palette.primary} stroke={palette.accent} strokeWidth="4" />
      <circle
        cx="80"
        cy="80"
        r="65"
        stroke={palette.accent}
        strokeOpacity="0.4"
        strokeWidth="1.4"
      />

      {style === 'chevron' && (
        <g stroke={palette.accent} strokeWidth="8" strokeLinecap="square">
          <polyline points="44,46 80,72 116,46" />
          <polyline points="48,64 80,90 112,64" />
          <polyline points="52,82 80,108 108,82" />
        </g>
      )}

      {style === 'monogram' && (
        <text
          x="80"
          y="96"
          textAnchor="middle"
          fill={palette.accentLight}
          fontFamily="Georgia, 'Times New Roman', serif"
          fontWeight="800"
          fontSize="54"
          letterSpacing="2"
        >
          {initials}
        </text>
      )}

      {style === 'gable' && (
        <g>
          <polyline
            points="40,82 80,46 120,82"
            stroke={palette.accent}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="60" y="90" width="7" height="24" fill="#FFFFFF" />
          <rect x="76.5" y="90" width="7" height="24" fill="#FFFFFF" />
          <rect x="93" y="90" width="7" height="24" fill="#FFFFFF" />
          <rect x="52" y="116" width="56" height="4" fill={palette.accent} />
        </g>
      )}

      {style === 'blueprint' && (
        <g>
          <rect
            x="48"
            y="48"
            width="64"
            height="64"
            stroke={palette.accent}
            strokeWidth="3.5"
          />
          <line x1="48" y1="80" x2="112" y2="80" stroke={palette.accent} strokeOpacity="0.55" strokeWidth="2" />
          <line x1="80" y1="48" x2="80" y2="112" stroke={palette.accent} strokeOpacity="0.55" strokeWidth="2" />
          <path d="M56 102 L56 66 L80 54 L104 66 L104 102" stroke="#FFFFFF" strokeWidth="4" strokeLinejoin="round" />
          <rect x="73" y="84" width="14" height="18" fill={palette.accent} />
        </g>
      )}
    </svg>
  );
};

function drawCanvasEmblem(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  style: EmblemStyle,
  name: string,
  palette: BrandPalette
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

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
  ctx.strokeStyle = palette.accent + '66';
  ctx.stroke();

  if (style === 'chevron') {
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 8;
    ctx.lineCap = 'butt';
    const offsets = [-22, -4, 14];
    offsets.forEach((offsetY, i) => {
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

    ctx.strokeStyle = palette.accent + '88';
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
}

export interface CanvasRenderOptions {
  brandName: string;
  tagline: string;
  contact: string;
  clientName: string;
  quoteNumber: string;
  tradeTitle: string;
  emblemStyle: EmblemStyle;
  palette: BrandPalette;
  mode: 'letterhead' | 'logo-only' | 'banner';
  items: QuoteLineItem[];
  totalKsh: number;
  hidePrices?: boolean;
}

export function renderBrandedQuoteToCanvas(
  canvas: HTMLCanvasElement,
  opts: CanvasRenderOptions
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const name = (opts.brandName || 'YOUR HARDWARE & TIMBER').trim().toUpperCase();
  const tag = (opts.tagline || 'ROOFING • CEMENT • STRUCTURAL STEEL').trim().toUpperCase();
  const contact = (opts.contact || 'KENYA • OFFICIAL ESTIMATE').trim().toUpperCase();
  const client = (opts.clientName || 'VALUED CLIENT').trim().toUpperCase();
  const { palette } = opts;

  if (opts.mode === 'logo-only') {
    canvas.width = 760;
    canvas.height = 760;
    ctx.fillStyle = palette.deep;
    ctx.fillRect(0, 0, 760, 760);
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(36, 36, 688, 688);

    drawCanvasEmblem(ctx, 380, 290, 1.85, opts.emblemStyle, name, palette);

    ctx.textAlign = 'center';
    let fs = 36;
    ctx.font = `800 ${fs}px Georgia, serif`;
    while (ctx.measureText(name).width > 600 && fs > 20) {
      fs -= 1;
      ctx.font = `800 ${fs}px Georgia, serif`;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(name, 380, 495);

    ctx.fillStyle = palette.accent;
    ctx.fillRect(290, 520, 180, 3);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 15px sans-serif';
    ctx.fillText(tag, 380, 560, 620);

    ctx.fillStyle = palette.accent;
    ctx.font = '700 15px sans-serif';
    ctx.fillText(contact, 380, 648, 620);
    return;
  }

  if (opts.mode === 'banner') {
    canvas.width = 1200;
    canvas.height = 360;
    ctx.fillStyle = palette.primary;
    ctx.fillRect(0, 0, 1200, 360);
    ctx.fillStyle = palette.accent;
    ctx.fillRect(0, 344, 1200, 16);

    drawCanvasEmblem(ctx, 185, 174, 1.28, opts.emblemStyle, name, palette);

    ctx.textAlign = 'left';
    let fs = 42;
    ctx.font = `800 ${fs}px Georgia, serif`;
    while (ctx.measureText(name).width > 800 && fs > 22) {
      fs -= 1;
      ctx.font = `800 ${fs}px Georgia, serif`;
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(name, 320, 155);

    ctx.fillStyle = palette.accent;
    ctx.font = '700 16px sans-serif';
    ctx.fillText(tag, 320, 196, 800);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 15px sans-serif';
    ctx.fillText(contact, 320, 240, 800);
    return;
  }

  // Full Branded Quote Letterhead (1200 x 820)
  canvas.width = 1200;
  canvas.height = 820;

  ctx.fillStyle = palette.deep;
  ctx.fillRect(0, 0, 1200, 820);

  ctx.strokeStyle = palette.accent + '24';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 180);
  ctx.lineTo(420, 0);
  ctx.moveTo(780, 820);
  ctx.lineTo(1200, 560);
  ctx.stroke();

  ctx.fillStyle = palette.accent;
  ctx.font = '700 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    'OFFICIAL BRANDED QUOTATION & GENERATED LOGO IDENTITY PREVIEW',
    600,
    40
  );

  // Left Brand Identity Card
  ctx.fillStyle = palette.primary;
  ctx.fillRect(60, 72, 420, 688);
  ctx.strokeStyle = palette.accent;
  ctx.lineWidth = 3;
  ctx.strokeRect(60, 72, 420, 688);

  drawCanvasEmblem(ctx, 270, 260, 1.35, opts.emblemStyle, name, palette);

  ctx.textAlign = 'center';
  let fs = 28;
  ctx.font = `800 ${fs}px Georgia, serif`;
  while (ctx.measureText(name).width > 360 && fs > 17) {
    fs -= 1;
    ctx.font = `800 ${fs}px Georgia, serif`;
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(name, 270, 412);

  ctx.fillStyle = palette.accent;
  ctx.fillRect(200, 434, 140, 3);

  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 13px sans-serif';
  ctx.fillText(tag, 270, 470, 360);

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fillRect(92, 520, 356, 120);
  ctx.fillStyle = palette.accentLight;
  ctx.font = '700 12px sans-serif';
  ctx.fillText('LOCK THIS QUOTE TODAY', 270, 554);
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '500 12.5px sans-serif';
  ctx.fillText('Valid 7 days · Branded PDF ready', 270, 582);
  ctx.fillText('Confirm dispatch via WhatsApp or M-Pesa', 270, 606);

  ctx.fillStyle = palette.accent;
  ctx.font = '700 13px sans-serif';
  ctx.fillText(contact, 270, 712, 360);

  // Right Official Quote Sheet
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(516, 72, 624, 688);

  ctx.fillStyle = palette.primary;
  ctx.fillRect(516, 72, 624, 126);
  ctx.fillStyle = palette.accent;
  ctx.fillRect(516, 194, 624, 5);

  drawCanvasEmblem(ctx, 590, 134, 0.58, opts.emblemStyle, name, palette);

  ctx.textAlign = 'left';
  let hfs = 23;
  ctx.font = `800 ${hfs}px Georgia, serif`;
  while (ctx.measureText(name).width > 450 && hfs > 15) {
    hfs -= 1;
    ctx.font = `800 ${hfs}px Georgia, serif`;
  }
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(name, 652, 128);

  ctx.fillStyle = palette.accent;
  ctx.font = '600 12px sans-serif';
  ctx.fillText(tag, 652, 154, 450);

  ctx.fillStyle = palette.primary;
  ctx.font = '700 16px sans-serif';
  ctx.fillText(`OFFICIAL QUOTATION — ${opts.tradeTitle.toUpperCase()}`, 548, 238);

  ctx.fillStyle = '#64748B';
  ctx.font = '600 12px sans-serif';
  ctx.fillText(
    `QUOTE NO: ${opts.quoteNumber}   •   PREPARED FOR: ${client}`,
    548,
    262
  );

  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(548, 282, 560, 34);
  ctx.fillStyle = palette.primary;
  ctx.font = '700 11.5px sans-serif';
  ctx.fillText('ITEM DESCRIPTION', 562, 303);
  ctx.fillText('QTY', 870, 303);
  ctx.textAlign = 'right';
  ctx.fillText('ESTIMATED KSh', 1094, 303);

  const visibleRows = opts.items.slice(0, 6);
  if (visibleRows.length === 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#64748B';
    ctx.font = '500 13px sans-serif';
    ctx.fillText(
      'Enter your project dimensions, spec level, and county in the form',
      562,
      368
    );
    ctx.fillText(
      'to generate your itemized materials & labour schedule.',
      562,
      392
    );
  } else {
    visibleRows.forEach((row, idx) => {
      const y = 344 + idx * 44;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#334155';
      ctx.font = '500 12.5px sans-serif';
      const desc =
        row.description.length > 44
          ? row.description.slice(0, 42) + '…'
          : row.description;
      ctx.fillText(desc, 562, y);
      ctx.fillText(`${row.quantity} ${row.unit}`, 870, y);
      ctx.textAlign = 'right';
      ctx.fillStyle = opts.hidePrices ? '#B45309' : '#0F172A';
      ctx.font = '700 12.5px sans-serif';
      ctx.fillText(
        opts.hidePrices ? 'Ready in PDF' : `KES ${row.estimatedKsh.toLocaleString()}`,
        1094,
        y
      );

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(548, y + 14);
      ctx.lineTo(1108, y + 14);
      ctx.stroke();
    });
  }

  // Total Footer inside Quote Sheet
  ctx.fillStyle = palette.primary;
  ctx.fillRect(548, 636, 560, 56);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '700 13px sans-serif';
  ctx.fillText('ESTIMATED TOTAL (MATERIALS + LABOUR)', 568, 669);
  ctx.textAlign = 'right';
  ctx.fillStyle = palette.accentLight;
  ctx.font = opts.hidePrices ? '700 14px sans-serif' : '800 19px sans-serif';
  ctx.fillText(
    opts.hidePrices ? 'DISPATCHING IN ~2 MIN' : `KES ${opts.totalKsh.toLocaleString()}`,
    1088,
    670
  );

  ctx.textAlign = 'left';
  ctx.fillStyle = '#64748B';
  ctx.font = '500 11px sans-serif';
  ctx.fillText(
    'Generated via BuildSmart Kenya · Confirm local hardware stock & dispatch schedule to lock rates.',
    548,
    724
  );
}
