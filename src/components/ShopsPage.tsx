import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Store } from 'lucide-react';
import { BUSINESS_EMAIL, KENYA_REGIONS, WHATSAPP_BASE_URL } from '../data/trades';
import { postAppsScriptLead } from '../lib/paystackClient';

interface ShopsPageProps {
  onApplyShopPreset: (name: string, tagline: string, contact: string) => void;
  onNavigateHome: () => void;
  onNavigateVendor?: () => void;
}

const SHOP_PRESETS = [
  {
    name: 'MARANATHA HARDWARE & TIMBER',
    tagline: 'ROOFING · CEMENT · STRUCTURAL STEEL',
    contact: 'KIAMBU ROAD · KIAMBU COUNTY',
  },
  {
    name: 'RIFT VALLEY MABATI & STEEL',
    tagline: 'GAUGE 28 MABATI · TRUSS TIMBER · NAILS',
    contact: 'NAKURU TOWN · TEL: 0722 814 390',
  },
  {
    name: 'ATHI CABRO, GYPSUM & MDF DEPOT',
    tagline: '60MM CABRO · GYPSUM BOARDS · 18MM MDF',
    contact: 'MOMBASA RD · TEL: 0711 405 920',
  },
];

export const ShopsPage: React.FC<ShopsPageProps> = ({
  onApplyShopPreset,
  onNavigateHome,
  onNavigateVendor,
}) => {
  const [yardName, setYardName] = useState('');
  const [yardCounty, setYardCounty] = useState('Kiambu / Thika / Ruiru');
  const [yardSpecialty, setYardSpecialty] = useState('General Hardware, Mabati & Timber');
  const [yardContact, setYardContact] = useState('');
  const [yardEmail, setYardEmail] = useState('');
  const [submittingYard, setSubmittingYard] = useState(false);
  const [yardSubmitted, setYardSubmitted] = useState(false);

  const handleSubmitPartnerYard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!yardName.trim() || !yardContact.trim()) return;
    setSubmittingYard(true);
    await postAppsScriptLead({
      quoteNumber: `BSK-YARD-${Date.now().toString().slice(-4)}`,
      name: yardName.trim(),
      businessName: yardName.trim(),
      email: yardEmail.trim(),
      whatsapp: yardContact.trim(),
      county: yardCounty,
      trade: `Hardware Yard Listing (${yardSpecialty})`,
      partner: yardName.trim(),
    });
    setSubmittingYard(false);
    setYardSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Header Banner */}
      <div className="bg-[#0B192C]/65 backdrop-blur-[2px] text-white pt-14 sm:pt-16 pb-14 border-b-2 border-[#D4AF37]/70">
        <div className="max-w-[1200px] mx-auto px-6 space-y-4">
          <div>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3E5AB] hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer"
            >
              <span>← Back to Home / Quote Studio</span>
            </button>
          </div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-[#F3E5AB]">
            <Store className="w-3.5 h-3.5" />
            <span>Hardware Shops, Timber Merchants, Gypsum &amp; MDF/Board Yards</span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Never lose a counter sale when a customer brings a handwritten sketch.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            Built for hardware yards, timber depots, Gypsum installers, carpenters, and MDF/board
            stockists. Send walk-in sketches on WhatsApp—within 15 minutes we return an official
            PDF schedule carrying your shop’s logo and retail prices so clients pay immediately.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                'Hello BuildSmart Kenya, I want to claim my first free branded hardware shop quote.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-lg"
            >
              <span>Claim Free Shop Quote on WhatsApp</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            {onNavigateVendor && (
              <button
                type="button"
                onClick={onNavigateVendor}
                className="px-5 py-3.5 text-sm font-semibold text-[#0B192C] bg-[#F3E5AB] hover:bg-[#D4AF37] rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Live Vendor Price Desk</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] mx-auto px-6 py-16 space-y-16">
        {/* Presets & Workflow */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB] mb-2">
                Instant Brand Integration
              </p>
              <h2 className="text-2xl font-bold text-white">
                Test your shop branding in our interactive studio instantly
              </h2>
              <p className="text-sm text-slate-200 mt-2 leading-relaxed">
                Click any hardware, timber, or MDF/gypsum yard profile below to load their company
                name, tagline, and contact line into the Quote &amp; Logo Studio.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {SHOP_PRESETS.map((preset) => (
                <div
                  key={preset.name}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4 shadow-xs hover:border-[#B8470F] transition-colors"
                >
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{preset.name}</h3>
                    <p className="text-[11px] text-slate-500 mt-1">{preset.tagline}</p>
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">{preset.contact}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyShopPreset(preset.name, preset.tagline, preset.contact);
                      onNavigateHome();
                    }}
                    className="w-full py-2 px-3 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Load in Studio
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B192C] text-white border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl">
            <h3 className="text-lg font-bold text-[#F3E5AB]">
              How Counter Quoting Works
            </h3>
            <ol className="space-y-4 text-sm text-slate-300">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <strong className="text-white block">Snap &amp; Send</strong>
                  <span className="text-xs text-slate-400">
                    Your store attendant takes a photo of the client’s handwritten list or blueprint
                    and sends it directly to our WhatsApp Desk.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <strong className="text-white block">Stamped With Your Logo</strong>
                  <span className="text-xs text-slate-400">
                    We calculate exact quantities with wastage and insert your shop’s custom
                    architectural logo and retail rates.
                  </span>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] flex items-center justify-center font-mono text-xs font-bold shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <strong className="text-white block">Close the Sale Fast</strong>
                  <span className="text-xs text-slate-400">
                    Within ~15 minutes, you receive an official PDF to print or forward on
                    WhatsApp. The client sees professional pricing and pays immediately.
                  </span>
                </div>
              </li>
            </ol>
          </div>
        </div>

        {/* Pricing & Plans */}
        <div className="space-y-8 pt-10 border-t border-white/15">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB] mb-1">
              Flexible Partnership Plans
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Choose how your hardware yard operates with us
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border-2 border-[#B8470F] rounded-2xl p-7 flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-semibold">
                  First Quote Free
                </span>
                <h3 className="text-xl font-bold text-slate-900">Trial Shop Quote</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Send your first customer’s list on WhatsApp and receive a complete itemized
                  schedule with your shop logo at zero cost.
                </p>
              </div>
              <a
                href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                  'Hello BuildSmart Kenya, claiming my free shop quote.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors"
              >
                Claim Free Trial
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-semibold">
                  Counter Desk · KSh 2,500/mo
                </span>
                <h3 className="text-xl font-bold text-slate-900">WhatsApp Desk</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Priority 15-minute turnaround Monday–Saturday for all walk-in customer lists
                  and WhatsApp quotation requests.
                </p>
              </div>
              <a
                href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                  'Hello BuildSmart Kenya, we want to subscribe our hardware shop to the WhatsApp Desk.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Subscribe via WhatsApp
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between shadow-sm">
              <div className="space-y-3">
                <span className="inline-block px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-semibold">
                  Custom Software
                </span>
                <h3 className="text-xl font-bold text-slate-900">White-Label Portal</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Equip your own website with an instant quotation calculator carrying your brand,
                  colours, and live inventory pricing.
                </p>
              </div>
              <a
                href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                  'Hello BuildSmart Kenya, let us discuss a white-label quoting portal for our hardware chain.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center justify-center px-4 py-3 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Request Demo
              </a>
            </div>
          </div>
        </div>

        {/* List My Hardware Yard Registration Anchor */}
        <section
          id="partner-yard-form"
          className="bg-white border-2 border-[#D4AF37] rounded-2xl p-7 sm:p-10 shadow-xl scroll-mt-24 space-y-6"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8470F]">
              Partner Hardware &amp; MDF Directory
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1">
              List Your Hardware, Timber, Gypsum or MDF Board Yard on BuildSmart
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Get featured in the Quote Studio yard dropdown and receive co-branded customer orders across your county.
            </p>
          </div>

          <form onSubmit={handleSubmitPartnerYard} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="yard-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Hardware / Timber / MDF Yard Name *
              </label>
              <input
                id="yard-name"
                type="text"
                required
                value={yardName}
                onChange={(e) => setYardName(e.target.value)}
                placeholder="e.g. Kiambu Ridge Mabati & MDF"
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
            </div>

            <div>
              <label htmlFor="yard-county" className="block text-xs font-semibold text-slate-700 mb-1.5">
                County / Zone *
              </label>
              <select
                id="yard-county"
                value={yardCounty}
                onChange={(e) => setYardCounty(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              >
                {KENYA_REGIONS.map((r) => (
                  <option key={r.id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="yard-specialty" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Primary Yard Specialty
              </label>
              <select
                id="yard-specialty"
                value={yardSpecialty}
                onChange={(e) => setYardSpecialty(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              >
                <option value="General Hardware, Mabati & Timber">General Hardware, Mabati &amp; Timber</option>
                <option value="Gypsum Boards & Interior Fit-Out">Gypsum Boards &amp; Interior Fit-Out</option>
                <option value="MDF, Marine Boards & Cabinetry">MDF, Marine Boards &amp; Cabinetry</option>
                <option value="Cabro, Sand, Ballast & Cement">Cabro, Sand, Ballast &amp; Cement</option>
              </select>
            </div>

            <div>
              <label htmlFor="yard-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Counter WhatsApp / Phone *
              </label>
              <input
                id="yard-phone"
                type="tel"
                required
                value={yardContact}
                onChange={(e) => setYardContact(e.target.value)}
                placeholder="0712 345 678"
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="yard-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Shop Email (Optional)
              </label>
              <input
                id="yard-email"
                type="email"
                value={yardEmail}
                onChange={(e) => setYardEmail(e.target.value)}
                placeholder="sales@yourhardwareyard.co.ke"
                className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-3 pt-1">
              <button
                type="submit"
                disabled={submittingYard}
                className="px-6 py-3 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
              >
                {submittingYard ? 'Submitting Yard Listing...' : 'Submit Hardware Yard for Listing'}
              </button>
              <a
                href={`mailto:${BUSINESS_EMAIL}?subject=Partner%20Hardware%20Yard%20Listing`}
                className="text-xs font-semibold text-slate-600 hover:underline"
              >
                Or email {BUSINESS_EMAIL}
              </a>
            </div>
          </form>

          {yardSubmitted && (
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Partner yard listing logged for <strong>{yardName}</strong>! Our desk will verify and add your shop preset.
              </span>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
