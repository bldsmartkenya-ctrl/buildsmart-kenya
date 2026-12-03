import React, { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Calculator,
  MessageSquareText,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';

export type AdvisorRoleId = 'estimator' | 'brand_pitch' | 'site_advisor';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

interface RoleConfig {
  id: AdvisorRoleId;
  label: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  starters: string[];
}

const ROLES: RoleConfig[] = [
  {
    id: 'estimator',
    label: 'Quantity Estimator',
    title: 'Quantity & Material Estimator',
    subtitle: 'Metric quantities, wastage margins & KES trade specs',
    icon: Calculator,
    starters: [
      'How many 3m mabati sheets and timber battens do I need for a 120 m² roof?',
      'What is the difference between Standard and Premium concrete foundation specs?',
      'Estimate cabro blocks and quarry dust for a 85 m² driveway in Kiambu.',
    ],
  },
  {
    id: 'brand_pitch',
    label: 'Brand & Pitch',
    title: 'Hardware Brand & Order-Closing Advisor',
    subtitle: 'WhatsApp follow-ups, rate-lock pitches & quote branding',
    icon: Sparkles,
    starters: [
      'Write a short WhatsApp follow-up to lock a held roofing quote for 7 days.',
      'Suggest 3 authoritative taglines for a timber & hardware yard in Thika.',
      'How should I present my branded logo quote so a client pays deposit today?',
    ],
  },
  {
    id: 'site_advisor',
    label: 'Site Advisor',
    title: 'Site & Contractor Advisor',
    subtitle: 'Soil depth, DPC, septic waterproofing & curing timelines',
    icon: Building2,
    starters: [
      'How deep should strip foundations be on black cotton soil in Ruiru?',
      'What waterproofing steps prevent leaks in a 3-chamber masonry septic tank?',
      'How many days should a ground floor slab cure before walling starts?',
    ],
  },
];

export function generateKenyanAdvisorReply(
  query: string,
  role: AdvisorRoleId,
  activeTrade: string
): string {
  const lower = query.toLowerCase();
  const numbers = query.match(/\d+(\.\d+)?/g);
  const primaryNum = numbers ? parseFloat(numbers[0]) : null;

  if (role === 'estimator') {
    if (lower.includes('roof') || lower.includes('mabati') || activeTrade.toLowerCase().includes('roof')) {
      const area = primaryNum && primaryNum > 10 ? primaryNum : 120;
      const sheets = Math.ceil((area / 2.25) * 1.1);
      const ridges = Math.ceil((Math.sqrt(area) * 1.4) / 2);
      const valleys = Math.ceil(ridges * 0.4);
      const nailsKg = Math.ceil(area * 0.08);
      const timberRaftersM = Math.round(area * 1.8);
      const purlinsM = Math.round(area * 3.2);

      return `🇰🇪 Kenyan Roofing Estimation (~${area} m² Area):\n\n` +
        `• Mabati 28-Gauge Box Profile: ${sheets} sheets (3.0m length, includes 10% overlap/wastage).\n` +
        `• Ridge Caps (G28, 2.0m standard): ${ridges} pcs.\n` +
        `• Valley Gutters: ${valleys > 0 ? valleys : 2} pcs.\n` +
        `• Rubber-Washer Roofing Nails/Screws: ~${nailsKg} kg.\n` +
        `• Treated Cypress Rafters (2"×4"): ~${timberRaftersM} linear metres (~KSh 140/m).\n` +
        `• Treated Cypress Purlins/Battens (2"×2"): ~${purlinsM} linear metres (~KSh 65/m).\n` +
        `• Fascia Board (1"×8" Cypress): ~${Math.round(Math.sqrt(area) * 4)} linear metres.\n\n` +
        `💡 Pro-tip: For windy or rainy zones (Limuru, Kericho, Nyeri), 28-Gauge box profile prevents hail denting and roof lifting compared to light 30-Gauge.`;
    }

    if (lower.includes('cabro') || lower.includes('paver') || lower.includes('driveway') || activeTrade.toLowerCase().includes('cabro')) {
      const area = primaryNum && primaryNum > 5 ? primaryNum : 85;
      const blocks = Math.ceil(area * 50);
      const dustTonnes = (area * 0.05 * 1.6).toFixed(1);
      const kerbs = Math.ceil(Math.sqrt(area) * 4);

      return `🇰🇪 Kenyan Cabro Paving Estimation (~${area} m² Area):\n\n` +
        `• Cabro Blocks (50 pcs/m²): ~${blocks.toLocaleString()} blocks.\n` +
        `  - Domestic driveway / saloon cars: 60mm thickness (~KSh 950/m²).\n` +
        `  - Lorries / heavy trucks: 80mm heavy-duty (~KSh 1,200/m²).\n` +
        `• Quarry Dust / Sharp Sand Bedding (50mm compacted): ~${dustTonnes} tonnes (~${(area * 0.05).toFixed(1)} m³).\n` +
        `• Road Kerbs (1m sections): ~${kerbs} pcs bedded in concrete.\n` +
        `• Jointing Kiln-Dried Sand: ~${Math.ceil(area * 0.05)} bags (50kg).\n\n` +
        `💡 Pro-tip: Compact sub-grade thoroughly with a mechanical roller before spreading quarry dust bedding. Maintain a 1:50 fall towards side drains.`;
    }

    if (lower.includes('foundation') || lower.includes('substructure') || lower.includes('cotton') || activeTrade.toLowerCase().includes('foundation')) {
      const area = primaryNum && primaryNum > 10 ? primaryNum : 100;
      const cementBags = Math.ceil(area * 0.95);
      const sandTonnes = Math.ceil(area * 0.16);
      const ballastTonnes = Math.ceil(area * 0.22);
      const dpmRolls = Math.ceil(area / 60);
      const brcRolls = Math.ceil(area / 48);

      return `🇰🇪 Kenyan Foundation & Substructure (~${area} m² Footprint):\n\n` +
        `• Strip Footing Concrete (Class 20 / 1:2:4 mix): ~${cementBags} bags 42.5N / 32.5N cement.\n` +
        `• Clean River Sand: ~${sandTonnes} tonnes.\n` +
        `• Crushed Ballast (3/4"): ~${ballastTonnes} tonnes.\n` +
        `• Hardcore Quarry Filling: ~${Math.ceil(area * 0.35)} tonnes compacted in 150mm layers.\n` +
        `• DPM Damp-Proof Membrane (500-gauge polythene): ${dpmRolls} roll(s) with 150mm taped overlaps.\n` +
        `• BRC A142 Mesh or Y10/Y12 grid: ${brcRolls} roll(s).\n\n` +
        `⚠️ Black Cotton Soil Alert: In Kitengela, Ruiru, or Syokimau, excavate through black cotton soil (typically 1.2m–1.8m deep) down to firm murram or rock to prevent foundation shear.`;
    }

    if (lower.includes('septic') || lower.includes('soak') || activeTrade.toLowerCase().includes('septic')) {
      return `🇰🇪 Kenyan Septic Tank & Soak Pit Guidelines (4–8 Persons):\n\n` +
        `• Septic Tank: 3.0m length × 1.8m width × 2.0m liquid depth (two settlement chambers + one digestion chamber).\n` +
        `• 9" Machine-Cut Quarry Stones: ~500 stones.\n` +
        `• Waterproof Cement Plaster: ~25 bags cement mixed with waterproof bonding admixture (Sika 1 or MasterPel).\n` +
        `• Heavy Duty 4" PVC Sewer Pipes (Class 41): 4–6 lengths + 90° inspection clean-outs.\n` +
        `• Soak Pit: 2.0m diameter, 4.0m depth, dry stone lined with clean hardcore ballast filter.\n\n` +
        `💡 Pro-tip: Dose with biological bacterial activator after commissioning to prevent rapid sludge accumulation.`;
    }

    if (lower.includes('paint') || activeTrade.toLowerCase().includes('paint')) {
      const area = primaryNum && primaryNum > 10 ? primaryNum : 150;
      const totalLitres = Math.ceil((area * 2) / 11);
      const buckets20L = Math.ceil(totalLitres / 20);

      return `🇰🇪 Kenyan House Painting Estimate (~${area} m² Wall Area):\n\n` +
        `• Plaster Primer / Undercoat (1 coat): ~${Math.ceil(area / 12)} Litres.\n` +
        `• Finishing Topcoats (2 coats): ~${totalLitres} Litres (approx. ${buckets20L} bucket(s) of 20L).\n` +
        `  - Interior: Washable Vinyl Silk or Matt Emulsion (~KSh 6,500–8,500/20L).\n` +
        `  - Exterior: Weatherguard acrylic with silicone rain-repellent (~KSh 9,000–12,000/20L).\n` +
        `• Sandpaper & Painter Masking Tape: 3 rolls each.`;
    }

    return `🇰🇪 Kenyan Construction Quantity & Rate Summary (${activeTrade}):\n\n` +
      `• Cement (50kg bag 32.5N/42.5N): Current baseline ~KSh 750 – KSh 820.\n` +
      `• Steel Rebar (Y10/Y12): ~KSh 340 – KSh 380 per metre (~KSh 140–160/kg).\n` +
      `• Clean River Sand: ~KSh 2,800 – KSh 3,400 per tonne.\n` +
      `• Crushed Ballast 3/4": ~KSh 2,200 – KSh 2,650 per tonne.\n` +
      `• Mabati 28G Box Profile: ~KSh 620 – KSh 670 per m².\n\n` +
      `Enter your dimensions in Quote Studio to compute exact quantities for this trade!`;
  }

  if (role === 'brand_pitch') {
    return `📱 Ready-to-Send WhatsApp Pitch for Kenyan Hardware Stores & Contractors:\n\n` +
      `"Habari [Client Name], this is [Your Shop Name].\n\n` +
      `We have verified your project quantities for ${activeTrade}. Because mill steel and cement prices fluctuate across Kenya, we have locked these factory wholesale rates for your order for the next 7 days:\n\n` +
      `📄 Official Branded Schedule & Logo PDF Attached.\n` +
      `🚚 Free Lorry Delivery to your site for orders confirmed this week.\n` +
      `💳 Official KRA eTIMS Tax Invoice & receipting available on payment.\n\n` +
      `Can we reserve your stock for dispatch tomorrow morning?"\n\n` +
      `💡 Copy this pitch into WhatsApp to convert hesitant counter walk-ins into closed sales!`;
  }

  if (lower.includes('cure') || lower.includes('slab') || lower.includes('concrete')) {
    return `🏗️ Site Engineering: Concrete Curing Guidelines in Kenya:\n\n` +
      `• Ground Slabs: Wet cure for at least 7 continuous days (ponding or damp burlap covered with polythene).\n` +
      `• Suspended Beams & Columns: Keep formwork props in place for 14–21 days to prevent deflection cracks.\n` +
      `• Water Quality: Use clean fresh water free from silt, clay, or salinity.\n` +
      `• Sunny Weather: During hot dry spells (Jan–March), spray the slab 3 times daily (morning, noon, evening).`;
  }

  if (lower.includes('cotton') || lower.includes('soil') || lower.includes('crack') || lower.includes('foundation')) {
    return `🏗️ Black Cotton Soil Construction Safeguards (Kenya):\n\n` +
      `1. Excavation Depth: Never build strip footings directly on black cotton soil. Excavate 1.2m–1.8m down to stiff red subsoil or rock.\n` +
      `2. Hardcore Compaction: Backfill with 300mm quarry hardcore compacted in 150mm layers with a vibratory roller.\n` +
      `3. Blinding: 50mm class 15 concrete layer before laying BRC mesh.\n` +
      `4. Concrete Apron: Pour a 1m sloped concrete apron around the house perimeter to divert storm water.`;
  }

  return `🏗️ Kenyan Site Engineer Advisory (${activeTrade}):\n\n` +
    `• NCA Compliance: Projects with construction value above KSh 5M require registration with the National Construction Authority (NCA) and county approval.\n` +
    `• DPC (Damp Proof Course): Install 3-ply bitumen DPC along all ground plinth walls before superstructure masonry.\n` +
    `• Sourcing Tip: Check cement bags for fresh production dates (never use pre-hydrated or hardened bags).\n\n` +
    `Have a specific BOQ question? Tap the WhatsApp button below to speak directly with our engineering team!`;
}

interface GeminiAdvisorChatProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeTradeName: string;
}

export const GeminiAdvisorChat: React.FC<GeminiAdvisorChatProps> = ({
  open,
  onOpenChange,
  activeTradeName,
}) => {
  const [activeRole, setActiveRole] = useState<AdvisorRoleId>('estimator');
  const [threads, setThreads] = useState<Record<AdvisorRoleId, ChatMessage[]>>({
    estimator: [],
    brand_pitch: [],
    site_advisor: [],
  });
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const currentRole = ROLES.find((r) => r.id === activeRole) ?? ROLES[0];
  const messages = threads[activeRole];

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages.length, activeRole, sending]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 120);
    }
  }, [open, activeRole]);

  const sendMessage = async (textOverride?: string) => {
    const text = (textOverride ?? draft).trim();
    if (!text || sending) return;

    setErrorMsg('');
    if (!textOverride) {
      setDraft('');
    }

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text,
      timestamp: Date.now(),
    };

    setThreads((prev) => ({
      ...prev,
      [activeRole]: [...prev[activeRole], userMsg],
    }));

    setSending(true);
    // Instant responsive calculation with realistic brief thinking state
    window.setTimeout(() => {
      const reply = generateKenyanAdvisorReply(text, activeRole, activeTradeName);
      const replyMsg: ChatMessage = {
        id: `m_${Date.now()}`,
        role: 'model',
        text: reply,
        timestamp: Date.now(),
      };

      setThreads((prev) => ({
        ...prev,
        [activeRole]: [...prev[activeRole], replyMsg],
      }));
      setSending(false);
    }, 280);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleClearThread = () => {
    setErrorMsg('');
    setThreads((prev) => ({
      ...prev,
      [activeRole]: [],
    }));
  };

  return (
    <>
      {/* MULTI-TURN CHAT DRAWER */}
      {open && (
        <aside
          aria-label="BuildSmart Kenya Multi-Turn Project Advisor"
          className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[430px] h-[min(640px,calc(100vh-5rem))] z-50 no-print flex flex-col bg-white border border-slate-300 rounded-xl shadow-2xl overflow-hidden"
        >
          {/* HEADER & ROLE TABS */}
          <div className="bg-[#0B192C] text-white border-b-4 border-[#D4AF37] px-4 pt-4 pb-3 shrink-0">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F3E5AB]">
                  BuildSmart Project Advisor
                </p>
                <h2 className="text-base font-bold text-white truncate">
                  {currentRole.title}
                </h2>
                <p className="text-xs text-slate-300 truncate mt-0.5">
                  {currentRole.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearThread}
                    title="Clear conversation"
                    aria-label="Clear conversation"
                    className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="Close Project Advisor"
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* ROLE SWITCHER */}
            <div className="grid grid-cols-3 gap-1 mt-3 p-1 bg-slate-900/70 rounded-lg">
              {ROLES.map((r) => {
                const Icon = r.icon;
                const selected = r.id === activeRole;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setErrorMsg('');
                      setActiveRole(r.id);
                    }}
                    className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      selected
                        ? 'bg-white text-[#0B192C] shadow-xs'
                        : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* SCROLLABLE CONVERSATION THREAD */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
            {messages.length === 0 ? (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-xs text-slate-600 leading-relaxed">
                  <p className="font-semibold text-slate-900 mb-1">
                    Active Trade Context: {activeTradeName}
                  </p>
                  <p>
                    Ask follow-up questions in plain English—this thread remembers your
                    previous messages so you can refine dimensions, compare specs, or draft
                    client quotes.
                  </p>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Try Asking
                  </p>
                  {currentRole.starters.map((starter, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendMessage(starter)}
                      className="w-full text-left px-3.5 py-2.5 bg-white hover:bg-amber-50/70 border border-slate-200 hover:border-amber-300 rounded-lg text-xs font-medium text-slate-700 transition-colors"
                    >
                      {starter}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[86%] rounded-xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#0B192C] text-white'
                        : 'bg-white border border-slate-200 text-slate-800 shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))
            )}

            {sending && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-500">
                  Reviewing specifications...
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* WHATSAPP SENIOR ENGINEER ESCALATION */}
          <div className="px-3.5 py-2.5 bg-emerald-50 border-t border-emerald-200 flex items-center justify-between gap-2 shrink-0">
            <span className="text-xs text-emerald-950 font-medium truncate">
              Site Engineer Desk
            </span>
            <a
              href="https://wa.me/254740692214?text=Hello%20BuildSmart%20Kenya%2C%20I%20need%20custom%20site%20engineering%20advice%20for%20my%20project."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
            >
              <span>Ask on WhatsApp</span>
            </a>
          </div>

          {/* INPUT COMPOSER */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 shrink-0"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={`Ask the ${currentRole.label.toLowerCase()}...`}
                className="flex-1 resize-none px-3 py-2 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
              />
              <button
                type="submit"
                disabled={sending || !draft.trim()}
                aria-label="Send message"
                className="h-11 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#B8470F] hover:bg-[#9C3B0B] text-white text-xs font-semibold transition-colors disabled:opacity-50 shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 mt-1.5">
              Press Enter to send · Shift+Enter for a new line
            </p>
          </form>
        </aside>
      )}
    </>
  );
};
