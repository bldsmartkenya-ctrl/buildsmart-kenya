import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Check,
  CreditCard,
  FileSpreadsheet,
  Mail,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import {
  DIGITAL_TOOLKITS,
  WHATSAPP_BASE_URL,
  buildPaystackUrl,
} from '../data/trades';

interface ToolkitsPageProps {
  onNavigateStudio: () => void;
}

export const ToolkitsPage: React.FC<ToolkitsPageProps> = ({ onNavigateStudio }) => {
  const [checkoutEmail, setCheckoutEmail] = useState('');

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Navy & Gold Header */}
      <div className="bg-[#0B192C]/90 backdrop-blur-md text-white pt-12 pb-12 border-b-2 border-[#D4AF37]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-4">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB] flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-[#D4AF37]" />
            <span>Offline Builder Toolkits · Reusable Excel, Google Sheets &amp; Word Templates</span>
          </p>
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl leading-tight">
            Builder Toolkits — Stop Fundi Overcharging &amp; Ghost Deliveries
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Own reusable spreadsheets and legal contracts that put you in 100% control of your construction budget. Prevent thousands in material padding and unverified labour advances.
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] mx-auto w-full px-6 py-10 space-y-12">
        {/* Online Calculator vs Offline Toolkits Comparison */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#0B192C] text-white border border-[#D4AF37]/50 rounded-2xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F3E5AB] flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Option 1 · Online Quote Studio</span>
              </p>
              <h2 className="text-lg font-bold text-white">
                Need a custom estimate for one project right now?
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Enter your exact house size and county online to preview material counts and get a verified PDF without editing spreadsheets.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={onNavigateStudio}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold text-[#0B192C] bg-[#F3E5AB] hover:bg-[#D4AF37] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Online Quote Studio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <p className="text-[11px] text-slate-300 mt-1.5">
                What happens next: Takes you back to the live online calculator.
              </p>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between gap-4 shadow-sm">
            <div className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#B8470F] flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Option 2 · Offline Builder Toolkits (Below)</span>
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                Want Excel sheets &amp; Word contracts to keep and reuse?
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Best when you want your own editable files on your phone or laptop—track daily M-Pesa purchases, adjust local hardware rates, and sign clear Fundi agreements.
              </p>
            </div>
            <p className="text-xs font-semibold text-emerald-800">
              One-time payment · Instant download via M-Pesa, Card, or WhatsApp
            </p>
          </div>
        </section>

        {/* WHY EVERY BUILDER NEEDS THIS TOOLKIT */}
        <section className="space-y-6">
          <div className="max-w-3xl space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B8470F]">
              Site Protection &amp; Financial Control
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Why Every Builder Needs This Toolkit
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Building in Kenya exposes your capital to severe site risks if material purchases and labour payouts are not strictly tracked. Here is exactly how our offline toolkits protect your construction budget:
            </p>
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 text-xs font-semibold text-slate-800">
              <li className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>Protection against fundi overcharging &amp; unverified cash advances</span>
              </li>
              <li className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>Preventing ghost hardware deliveries &amp; short-weight cement/steel drops</span>
              </li>
              <li className="bg-blue-50 border border-blue-200 rounded-xl p-3 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
                <span>Eliminating M-Pesa leakage &amp; scattered receipt reconciliation headaches</span>
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bento Card 1: Wide Span */}
            <div className="lg:col-span-2 bg-[#0B192C] text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl border border-slate-800">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#D4AF37]">
                  01. Site Security &amp; Delivery Verification
                </span>
                <h3 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                  Stop Fundi Overcharging &amp; Ghost Material Deliveries
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Unverified hardware drops are the #1 source of budget leakage on Kenyan plots. Our delivery checklist and material tracker ensure every lorry of sand/ballast, every bundle of Gauge 28/30 mabati, and every ton of Y10/Y12 steel rebar is physically counted and signed off against your BOQ before payment is released.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-slate-800 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Catches short-weight cement bags</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Verifies steel rod thickness &amp; lengths</span>
                </div>
              </div>
            </div>

            {/* Bento Card 2: Labour Control */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-sm">
              <div className="space-y-3">
                <span className="text-xs font-mono font-semibold text-[#B8470F]">
                  02. Labour Protection
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  Milestone-Locked M-Pesa &amp; Fundi Contracts
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Never give fundis cash advances before work is inspected. Our signed Word contract template ties fundi labour payouts strictly to physical milestones (Foundation, Wall Plate, Ring Beam, Roofing, Finishes) protecting your deposit.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-[11px] font-semibold text-emerald-800 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
                <span>Prevents mid-build abandonment</span>
              </div>
            </div>

            {/* Bento Card 3: Offline Freedom */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-4 shadow-sm lg:col-span-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                <div className="space-y-2 md:col-span-2">
                  <span className="text-xs font-mono font-semibold text-[#B8470F]">
                    03. Absolute Ownership &amp; Offline Freedom
                  </span>
                  <h3 className="text-lg font-bold text-slate-900">
                    No Subscriptions, No Cloud Lock-In — Own Your Files Forever
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Once downloaded, these Excel workbooks, Google Sheets, and Word agreements live securely on your phone or laptop. Edit unit prices for Kiambu, Thika, Nakuru, or Mombasa instantly, and reuse them across unlimited future projects or client sites without paying monthly fees.
                  </p>
                </div>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col gap-2 text-xs">
                  <span className="font-bold text-slate-900">Compatible With:</span>
                  <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-700">
                    <span className="bg-white border border-slate-200 px-2 py-1 rounded-md font-mono">Microsoft Excel</span>
                    <span className="bg-white border border-slate-200 px-2 py-1 rounded-md font-mono">Google Sheets</span>
                    <span className="bg-white border border-slate-200 px-2 py-1 rounded-md font-mono">Microsoft Word</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* MONEY SAVED VS. TOOLKIT COST COMPARISON TABLE */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#B8470F]">
              Financial Return on Investment
            </span>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Money Saved vs. Toolkit Cost
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-3xl">
              See how a one-time toolkit investment of KSh 750 – KSh 2,500 prevents common Kenyan construction losses that typically cost homeowners tens of thousands of shillings:
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-700 bg-slate-50 font-semibold">
                  <th className="p-3 sm:p-4">Site Risk / Leakage</th>
                  <th className="p-3 sm:p-4 text-red-700">Without Toolkit (Unchecked Risk)</th>
                  <th className="p-3 sm:p-4 text-emerald-800">With BuildSmart Toolkit (Protected)</th>
                  <th className="p-3 sm:p-4 text-right">Typical Loss Prevented</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                <tr>
                  <td className="p-3 sm:p-4 font-bold">Ghost Deliveries &amp; Short Counts</td>
                  <td className="p-3 sm:p-4 text-slate-600">Paying for 100 bags of cement or 50 steel rods when only 88/42 arrived.</td>
                  <td className="p-3 sm:p-4 text-slate-700">Strict physical delivery checklist signed on unloading before truck departs.</td>
                  <td className="p-3 sm:p-4 text-right font-mono tabular-nums font-bold text-emerald-800">KSh 15,000 – 45,000</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-bold">Padded Material Quantities</td>
                  <td className="p-3 sm:p-4 text-slate-600">Guessing timber and mabati measurements, leading to 25% excess stock waste.</td>
                  <td className="p-3 sm:p-4 text-slate-700">Exact formula-driven BOQ calculator tailored for Kenyan house footprints.</td>
                  <td className="p-3 sm:p-4 text-right font-mono tabular-nums font-bold text-emerald-800">KSh 40,000 – 120,000</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-bold">Unverified Labour Advances</td>
                  <td className="p-3 sm:p-4 text-slate-600">Giving fundis cash upfront for foundation work that stalls mid-way.</td>
                  <td className="p-3 sm:p-4 text-slate-700">Milestone-gated contract releases funds strictly after site inspection sign-off.</td>
                  <td className="p-3 sm:p-4 text-right font-mono tabular-nums font-bold text-emerald-800">KSh 30,000 – 90,000</td>
                </tr>
                <tr>
                  <td className="p-3 sm:p-4 font-bold">Unmatched M-Pesa Receipts</td>
                  <td className="p-3 sm:p-4 text-slate-600">Losing track of scattered M-Pesa transaction codes across multiple hardware shops.</td>
                  <td className="p-3 sm:p-4 text-slate-700">Built-in 4-phase transaction ledger reconciling every shilling spent on site.</td>
                  <td className="p-3 sm:p-4 text-right font-mono tabular-nums font-bold text-emerald-800">Complete Audit Trail</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-amber-950">
            <p className="font-medium leading-relaxed">
              <strong>Bottom Line:</strong> Investing in a verified toolkit pays for itself on your very first hardware delivery or fundi agreement.
            </p>
            <span className="font-mono font-bold text-[#B8470F] whitespace-nowrap">
              Toolkit Prices from KSh 750
            </span>
          </div>
        </section>

        {/* Checkout Receipt Email Bar */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <label htmlFor="toolkit-email" className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#B8470F]" />
              <span>Email for your instant download receipt (Optional)</span>
            </label>
            <p className="text-xs text-slate-600">
              Type your email once here and it will pre-fill automatically when you click Buy &amp; Download below.
            </p>
          </div>
          <input
            id="toolkit-email"
            type="email"
            value={checkoutEmail}
            onChange={(e) => setCheckoutEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full md:w-80 h-11 px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
          />
        </section>

        {/* 4 Toolkit Product Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DIGITAL_TOOLKITS.map((kit) => {
            const payHref = buildPaystackUrl(kit.payUrl, checkoutEmail);
            const waHref = `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
              `Hello BuildSmart Kenya, I want to buy "${kit.title}" (KSh ${kit.priceKsh.toLocaleString()}).`
            )}`;
            return (
              <div
                key={kit.id}
                className={`bg-white rounded-2xl p-6 sm:p-7 flex flex-col justify-between space-y-5 shadow-xl ${
                  kit.featured ? 'border-2 border-[#D4AF37]' : 'border border-slate-200'
                }`}
              >
                <div className="space-y-3">
                  {/* Unboxed Typographic Metadata */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-600">
                      {kit.bestFor} · {kit.format}
                    </span>
                    {kit.badge && (
                      <span
                        className={`font-bold uppercase tracking-wider ${
                          kit.featured ? 'text-[#B8470F]' : 'text-emerald-800'
                        }`}
                      >
                        {kit.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-xl font-bold text-slate-900 leading-snug">{kit.title}</h3>
                    <span className="font-mono tabular-nums text-lg font-bold text-[#B8470F] whitespace-nowrap shrink-0">
                      KSh {kit.priceKsh.toLocaleString()}
                    </span>
                  </div>

                  <ul className="space-y-2 pt-3 border-t border-slate-100 text-sm text-slate-700">
                    {kit.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <a
                      href={payHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors"
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <span>{kit.buttonLabel}</span>
                    </a>
                    <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                      What happens next: Opens M-Pesa or Card checkout, then gives you the file download and receipt right after payment.
                    </p>
                  </div>

                  <div>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 rounded-xl transition-colors"
                    >
                      <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                      <span>Order on WhatsApp</span>
                    </a>
                    <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                      What happens next: Opens WhatsApp with this toolkit pre-filled so our desk sends the file directly after M-Pesa.
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom Trust Bar */}
        <div className="bg-[#0B192C] border border-[#D4AF37]/60 rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-6 h-6 text-[#D4AF37] shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-bold text-white">
                Prefer us to calculate your exact house dimensions for you?
              </h3>
              <p className="text-sm text-slate-300 mt-0.5">
                Use the interactive Quote Studio across all 12 structural and interior trades.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onNavigateStudio}
            className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-[#0B192C] bg-[#F3E5AB] hover:bg-[#D4AF37] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Online Quote Studio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </main>
    </div>
  );
};
