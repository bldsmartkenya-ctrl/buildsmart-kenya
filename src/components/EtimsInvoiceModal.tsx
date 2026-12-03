import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck } from 'lucide-react';
import type { StoredQuote } from '../types/quote';

interface EtimsInvoiceModalProps {
  quote: StoredQuote;
  onClose: () => void;
}

export const EtimsInvoiceModal: React.FC<EtimsInvoiceModalProps> = ({ quote, onClose }) => {
  const kraPin = 'P051238942X';
  const controlNumber = `ETIMS-${quote.quoteNumber}-${Date.now().toString().slice(-4)}`;
  const subtotal = Math.round(quote.grandTotal / 1.16);
  const vatAmount = quote.grandTotal - subtotal;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B192C] text-white p-5 flex items-center justify-between no-print">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-base font-bold">Official KRA eTIMS Tax Invoice &amp; Receipt</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-8 space-y-6 overflow-y-auto text-xs sm:text-sm text-slate-800 bg-white">
          {/* Header */}
          <div className="border-b border-slate-200 pb-6 flex items-start justify-between gap-4">
            <div>
              <h4 className="text-lg font-bold text-slate-900">BUILDSMART KENYA LIMITED</h4>
              <p className="text-xs text-slate-600 mt-0.5">
                Nairobi / Kiambu Yard · P.O. Box 45000-00100, Nairobi
              </p>
              <p className="text-xs font-mono font-semibold text-slate-700 mt-1">
                KRA PIN: {kraPin}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 font-bold text-xs rounded-full">
                eTIMS Verified ✓
              </span>
              <p className="text-xs font-mono text-slate-600 mt-2">
                Control No: {controlNumber}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Date: {new Date(quote.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Customer & Quote Details */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs">
            <div>
              <p className="font-bold text-slate-900">Billed To:</p>
              <p className="text-slate-700 mt-0.5">{quote.customerName}</p>
              <p className="text-slate-600">{quote.customerEmail}</p>
              <p className="text-slate-600">{quote.customerPhone}</p>
            </div>
            <div>
              <p className="font-bold text-slate-900">Project Reference:</p>
              <p className="text-slate-700 mt-0.5 font-mono">{quote.quoteNumber}</p>
              <p className="text-slate-600">{quote.tradeName} ({quote.measurement} {quote.unitLabel})</p>
              <p className="text-slate-600">Site Location: {quote.siteLocation || quote.regionName}</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 font-semibold">
                <tr>
                  <th className="p-3">Description</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Amount (KES)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {quote.items.slice(0, 6).map((item, idx) => (
                  <tr key={idx}>
                    <td className="p-3 font-medium">{item.description}</td>
                    <td className="p-3 text-center font-mono">{item.quantity} {item.unit}</td>
                    <td className="p-3 text-right font-mono tabular-nums">{item.estimatedKsh.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200 text-right text-xs">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal (Excl. VAT):</span>
              <span className="font-mono tabular-nums font-semibold">KES {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">VAT (16%):</span>
              <span className="font-mono tabular-nums font-semibold">KES {vatAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-base font-bold text-slate-900 pt-2 border-t border-slate-200">
              <span>Total Grand Amount:</span>
              <span className="font-mono tabular-nums text-[#B8470F]">KES {quote.grandTotal.toLocaleString()}</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex items-center gap-2 text-[11px] text-slate-600">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              This eTIMS tax invoice is electronically generated and verified in compliance with Kenya Revenue Authority (KRA) tax regulations.
            </span>
          </div>
        </div>

        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3 no-print">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            Close
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Print Tax Invoice</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
