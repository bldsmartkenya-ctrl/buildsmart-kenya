import React from 'react';
import { X } from 'lucide-react';
import { LogoEmblem, BRAND_PALETTES } from './LogoEmblem';

interface SampleQuoteModalProps {
  open: boolean;
  onClose: () => void;
  onRequestQuote: () => void;
}

const SAMPLE_ROWS = [
  {
    item: '28G Pre-painted Box Profile Mabati Sheets (3.0 m, incl. overlap)',
    qty: '54',
    unit: 'sheets',
    cost: 118800,
  },
  {
    item: 'Treated Cypress Truss & Rafter Timber (4×2, incl. 10% wastage)',
    qty: '145',
    unit: 'm',
    cost: 43500,
  },
  {
    item: 'Treated Cypress Purlins / Battens (3×2, incl. 10% wastage)',
    qty: '132',
    unit: 'm',
    cost: 23760,
  },
  {
    item: 'Pre-painted Ridge Caps (1.8 m standard pieces)',
    qty: '11',
    unit: 'pcs',
    cost: 8250,
  },
  {
    item: 'Treated Cypress Fascia Board (8×1)',
    qty: '46',
    unit: 'm',
    cost: 11500,
  },
  {
    item: 'Self-drilling Roofing Screws / Umbrella Nails & Washers',
    qty: '12',
    unit: 'kg',
    cost: 5400,
  },
  {
    item: 'Fundi Roofing Installation & Timber Framing Labour',
    qty: '120',
    unit: 'm²',
    cost: 42000,
  },
];

export const SampleQuoteModal: React.FC<SampleQuoteModalProps> = ({
  open,
  onClose,
  onRequestQuote,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sample-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-3xl w-full overflow-hidden shadow-2xl my-8">
        <div className="px-6 py-3 bg-amber-50 border-b border-amber-200 flex items-center justify-between gap-4">
          <span className="text-xs font-semibold text-amber-900">
            Illustrative Sample Schedule · 120 m² Gable Roof · Kiambu County
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sample quote"
            className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-amber-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-[#0B192C] px-6 py-5 border-b-4 border-[#D4AF37] text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <LogoEmblem
              name="BuildSmart Kenya"
              style="gable"
              palette={BRAND_PALETTES['navy-gold']}
              size={52}
            />
            <div>
              <p className="text-[11px] font-semibold tracking-wider uppercase text-[#F3E5AB]">
                Sample Materials &amp; Labour Schedule
              </p>
              <h3 id="sample-modal-title" className="text-xl font-bold text-white">
                BUILDSMART KENYA
              </h3>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs font-mono font-semibold text-[#F3E5AB]">
              Sample No: SAMPLE-001
            </p>
            <p className="text-xs text-slate-300">120 m² · 28G Box Profile</p>
          </div>
        </div>

        <div className="p-6 overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <th className="py-2.5 pr-4">Item Description</th>
                <th className="py-2.5 px-3 text-right">Sample Qty</th>
                <th className="py-2.5 px-3">Unit</th>
                <th className="py-2.5 pl-3 text-right">Estimated Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SAMPLE_ROWS.map((row, idx) => (
                <tr key={idx}>
                  <td className="py-2.5 pr-4 text-slate-800">{row.item}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                    {row.qty}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500">{row.unit}</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                    KES {row.cost.toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-900 text-white font-bold">
                <td colSpan={3} className="py-3 px-4">
                  SAMPLE ESTIMATED TOTAL (INCL. LABOUR)
                </td>
                <td className="py-3 px-4 text-right font-mono tabular-nums text-[#F3E5AB] whitespace-nowrap">
                  KES 253,210
                </td>
              </tr>
            </tbody>
          </table>

          <p className="mt-4 text-xs text-slate-500 leading-relaxed">
            Figures above show the format of a BuildSmart Kenya full hardware shopping-list
            schedule. Confirm final supplier prices before purchasing.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Close Preview
            </button>
            <button
              type="button"
              onClick={onRequestQuote}
              className="px-4 py-2.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors"
            >
              Request Branded Roofing Quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
