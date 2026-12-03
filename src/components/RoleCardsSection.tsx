import React from 'react';
import { ArrowRight, Store, UserCheck, Wrench } from 'lucide-react';
import { UserRole } from '../lib/firebase';

interface RoleCardsSectionProps {
  onSelectRole: (role: UserRole) => void;
}

export const RoleCardsSection: React.FC<RoleCardsSectionProps> = ({ onSelectRole }) => {
  return (
    <section className="py-12 sm:py-14 bg-transparent border-b border-white/10 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB]">
            One Google Account · All 3 Workspaces
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Built for homeowners, hardware yards, and construction professionals
          </h2>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Pick a workspace to track quotes across all 47 counties, publish daily retail yard
            rates, or submit plans for drawing take-offs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {/* Customer / Homeowner */}
          <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl hover:border-[#B8470F] transition-colors">
            <div className="space-y-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#B8470F]">
                  Homeowners &amp; Diaspora
                </p>
                <h3 className="text-xl font-bold text-slate-900">Customer / Homeowner</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Calculate material and labour estimates across 12 structural &amp; interior
                  trades, generate custom logos, and track verified quotes.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                <li>Save &amp; track quotes across all 47 counties</li>
                <li>Download released branded PDFs &amp; letterhead PNGs</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onSelectRole('customer')}
              className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <span>Open Customer Workspace</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </div>

          {/* Hardware Vendor / Shop */}
          <div className="bg-white/95 backdrop-blur-md border-2 border-[#D4AF37] rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-2xl">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8470F]">
                  Live Rate Sync
                </span>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  Shops &amp; Timber Yards
                </p>
                <h3 className="text-xl font-bold text-slate-900">Hardware Vendor / Shop</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Publish daily cement, steel, mabati &amp; MDF board rates in one click and close
                  walk-in or WhatsApp quotes under your own yard logo.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                <li>Live price sync &amp; 30-day volatility charts</li>
                <li>WhatsApp counter desk &amp; branded shop presets</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onSelectRole('vendor')}
              className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors cursor-pointer"
            >
              <span>Open Hardware Vendor Hub</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Contractor / Builder */}
          <div className="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl hover:border-[#B8470F] transition-colors">
            <div className="space-y-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#0B192C] text-[#D4AF37] flex items-center justify-center shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B192C]">
                  Builders, Fundis &amp; Interior Carpenters
                </p>
                <h3 className="text-xl font-bold text-slate-900">Contractor / Builder</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Submit architectural and structural plans for line-by-line take-offs with site
                  wastage allowances and clean white-label client PDFs.
                </p>
              </div>
              <ul className="space-y-1.5 text-xs text-slate-700 pt-2 border-t border-slate-100">
                <li>Professional drawing take-off requests</li>
                <li>Flexible M-Pesa review tiers (KSh 350 – 1,000)</li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => onSelectRole('contractor')}
              className="w-full py-3 px-4 inline-flex items-center justify-center gap-2 text-sm font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <span>Open Contractor Desk</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
