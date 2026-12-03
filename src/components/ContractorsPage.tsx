import React, { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, MessageSquare, Wrench } from 'lucide-react';
import {
  BUSINESS_EMAIL,
  MPESA_TIERS,
  WHATSAPP_BASE_URL,
  buildPaystackUrl,
} from '../data/trades';
import { DualBrandingFields } from './DualBrandingFields';
import { postAppsScriptLead } from '../lib/paystackClient';
import { useAuth } from '../context/AuthContext';

interface ContractorsPageProps {
  partnerName?: string;
  onNavigateHome: () => void;
  onNavigateShops?: () => void;
}

export const ContractorsPage: React.FC<ContractorsPageProps> = ({
  partnerName = '',
  onNavigateHome,
  onNavigateShops,
}) => {
  const { user, privateContact } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState(privateContact?.email || user?.email || '');
  const [phone, setPhone] = useState(privateContact?.whatsappPhone || '');
  const [projectType, setProjectType] = useState('Residential');
  const [scope, setScope] = useState('');
  const [brandInput, setBrandInput] = useState('');
  const [selectedYardId, setSelectedYardId] = useState('benchmark');
  const [whiteLabel, setWhiteLabel] = useState(false);
  const [studioName, setStudioName] = useState('');
  const [studioPhone, setStudioPhone] = useState('');
  const [floorPlanRef, setFloorPlanRef] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const whatsappBriefHref = useMemo(() => {
    const activeBrand = whiteLabel
      ? studioName.trim() || name.trim()
      : brandInput.trim() || name.trim();
    const msg =
      `Hello BuildSmart Kenya, I would like a contractor take-off from my drawings.\n` +
      `Name/Company: ${name.trim() || activeBrand}\n` +
      `Phone: ${phone.trim()}\n` +
      (email.trim() ? `Email: ${email.trim()}\n` : '') +
      `Project type: ${projectType}\n` +
      (partnerName ? `Co-Brand Partner: ${partnerName}\n` : '') +
      (whiteLabel ? `Mode: White-Label Client PDF (${studioName.trim() || name.trim()})\n` : '') +
      (floorPlanRef.trim() ? `Floor Plan Ref: ${floorPlanRef.trim()}\n` : '') +
      `Scope: ${scope.trim()}\nI will attach the drawings in this chat.`;
    return `${WHATSAPP_BASE_URL}?text=${encodeURIComponent(msg)}`;
  }, [name, phone, email, projectType, scope, brandInput, whiteLabel, studioName, floorPlanRef, partnerName]);

  const handleContractorSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !scope.trim()) return;
    setSubmitting(true);
    await postAppsScriptLead({
      quoteNumber: `BSK-CTR-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      businessName: brandInput.trim() || studioName.trim() || name.trim(),
      email: email.trim(),
      whatsapp: phone.trim(),
      trade: `Contractor Plan Take-Off (${projectType})`,
      projectNotes: scope.trim(),
      partner: partnerName || '',
      whiteLabel,
      studioName: studioName.trim(),
      floorPlanRef: floorPlanRef.trim(),
    });
    setSubmitting(false);
    setSubmitted(true);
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
            <Wrench className="w-3.5 h-3.5" />
            <span>
              Builders, Fundis, Gypsum Installers, Carpenters &amp; MDF/Board Yards
            </span>
          </div>
          <h1 className="text-3xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl">
            Too many sites and not enough hours? Send us your architectural drawings.
          </h1>
          <p className="text-base text-slate-300 max-w-2xl leading-relaxed">
            We measure structural, roofing, gypsum ceiling, cabinetry, and MDF fit-out plans
            line by line with accurate wastage margins and return an itemized material &amp;
            labour schedule PDF within 24–48 hours.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <a
              href="#takeoff-form"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-lg"
            >
              <span>Request Drawing Take-Off</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1200px] mx-auto px-6 py-16 space-y-16">
        {/* M-Pesa / Paystack Review Tiers */}
        <div>
          <div className="max-w-2xl mb-8">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB] mb-1">
              Manual Plan Take-Offs · Paystack M-Pesa &amp; Card
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white">
              Select a professional review tier
            </h2>
            <p className="mt-2 text-sm text-slate-200">
              Our interactive Quote &amp; Logo Studio on the home page is free for self-serve
              estimates. When you need manual measurement from floor plans or structural/interior
              drawings, choose a review tier below.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MPESA_TIERS.map((tier) => (
              <div
                key={tier.id}
                className={`bg-white rounded-2xl p-7 flex flex-col justify-between border shadow-sm ${
                  tier.featured ? 'border-[#B8470F] shadow-md' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-[#B8470F]">
                    <span>{tier.label}</span>
                    <span className="font-mono tabular-nums text-sm font-bold">
                      KSh {tier.priceKsh.toLocaleString()}
                    </span>
                  </div>
                  <h3 className="mt-2 text-xl font-bold text-slate-900">{tier.title}</h3>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    {tier.description}
                  </p>
                </div>
                <div className="mt-8 space-y-2">
                  <a
                    href={buildPaystackUrl(tier.payUrl, email || user?.email || '')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-3 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors shadow-xs"
                  >
                    <span>Pay KSh {tier.priceKsh.toLocaleString()} on Paystack</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                  <a
                    href={`${WHATSAPP_BASE_URL}?text=${encodeURIComponent(
                      `Hello BuildSmart Kenya, I want to order ${tier.label} (KSh ${tier.priceKsh.toLocaleString()}) via WhatsApp.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-xl transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Order on WhatsApp</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Take-Off Scope & Form */}
        <div
          id="takeoff-form"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-10 border-t border-white/15"
        >
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F3E5AB] mb-1">
                For Contractors, Fundis &amp; Interior Fit-Out Teams
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-white">
                Detailed take-offs built for Kenyan construction sites
              </h2>
              <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                We measure architectural, structural, and interior fit-out plans line by line with
                waste margins and return an itemized schedule PDF within 24–48 hours.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-2">What we measure</h3>
                <ul className="space-y-2 text-slate-600 text-xs leading-relaxed">
                  <li>· Excavation, footings &amp; ground floor slabs</li>
                  <li>· Concrete volumes, D8–D16 rebar &amp; formwork</li>
                  <li>· Machine-cut stone, blockwork &amp; plaster</li>
                  <li>· Roof trusses, cypress timber &amp; mabati sheets</li>
                  <li>· Gypsum ceilings, MDF wardrobes &amp; kitchen boards</li>
                </ul>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-2">5-Step Process</h3>
                <ol className="space-y-2 text-slate-600 text-xs leading-relaxed">
                  <li>01. Send PDFs or attach floor plan reference</li>
                  <li>02. Confirm structural or interior fit-out trades</li>
                  <li>03. Choose Standard or White-Label client PDF</li>
                  <li>04. Line-by-line take-off with wastage</li>
                  <li>05. Optional pricing with your MDF/hardware yard rates</li>
                </ol>
              </div>
            </div>

            <p className="text-xs text-slate-500 bg-white border border-slate-200 rounded-2xl p-5 leading-relaxed">
              <strong className="text-slate-800">Professional Scope (Cap 525 / BORAQS):</strong>{' '}
              BuildSmart Kenya provides preliminary material take-offs and cost estimates for
              private budgeting, internal contractor costing, and hardware ordering. Schedules
              are not stamped Bills of Quantities (BOQs) for statutory approvals, bank
              valuations, or formal tender submissions.
            </p>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 shadow-sm">
            <h3 className="text-xl font-bold text-slate-900">Quick Take-Off Request</h3>
            <p className="mt-1 text-sm text-slate-600">
              Submit your drawing scope below (logged to our desk) and forward your plan PDF directly on WhatsApp.
            </p>

            <form onSubmit={handleContractorSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contractor-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Your name or company *
                  </label>
                  <input
                    id="contractor-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Kamau Builders Ltd"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contractor-email"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Email (for Paystack receipt)
                  </label>
                  <input
                    id="contractor-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contractor-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Phone or WhatsApp number *
                  </label>
                  <input
                    id="contractor-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contractor-type"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Project type
                  </label>
                  <select
                    id="contractor-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  >
                    <option value="Residential">Residential (Bungalow / Maisonette)</option>
                    <option value="Interior Fit-Out (Gypsum / Kitchen / MDF)">
                      Interior Fit-Out (Gypsum / Kitchen / MDF)
                    </option>
                    <option value="Commercial">Commercial / Shops / Offices</option>
                    <option value="Industrial or Warehouse">Industrial or Warehouse</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="contractor-scope"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  What do you need estimated? *
                </label>
                <textarea
                  id="contractor-scope"
                  rows={3}
                  required
                  maxLength={350}
                  value={scope}
                  onChange={(e) => setScope(e.target.value)}
                  placeholder="Example: roofing and walling for a 4-bedroom maisonette in Ruiru, or kitchen MDF + gypsum ceiling fit-out"
                  className="w-full p-3 rounded-lg border border-slate-300 text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                />
              </div>

              <DualBrandingFields
                brandInput={brandInput}
                onBrandInputChange={setBrandInput}
                selectedYardId={selectedYardId}
                onSelectYardId={setSelectedYardId}
                whiteLabel={whiteLabel}
                onWhiteLabelChange={setWhiteLabel}
                studioName={studioName}
                onStudioNameChange={setStudioName}
                studioPhone={studioPhone}
                onStudioPhoneChange={setStudioPhone}
                floorPlanRef={floorPlanRef}
                onFloorPlanRefChange={setFloorPlanRef}
                onNavigateShops={onNavigateShops}
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-5 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] disabled:opacity-60 rounded-xl transition-colors shadow-sm cursor-pointer"
              >
                {submitting ? 'Logging Take-Off Request...' : 'Log Take-Off Request & Prepare WhatsApp'}
              </button>

              {submitted && (
                <div className="space-y-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>
                      Request logged! Click below to send your floor plan PDF or photos on WhatsApp.
                    </span>
                  </div>
                  <a
                    href={whatsappBriefHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span>Open WhatsApp &amp; Attach Drawings →</span>
                  </a>
                </div>
              )}

              <p className="text-xs text-center text-slate-500 pt-1">
                Prefer email? Send drawings to{' '}
                <a
                  href={`mailto:${BUSINESS_EMAIL}?subject=Contractor%20Take-Off%20Request`}
                  className="text-[#B8470F] font-medium hover:underline"
                >
                  {BUSINESS_EMAIL}
                </a>
              </p>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};
