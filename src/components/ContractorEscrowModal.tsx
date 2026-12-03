import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  DollarSign,
  FileCheck2,
  Lock,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { StoredQuote } from '../types/quote';

interface ContractorEscrowModalProps {
  open: boolean;
  onClose: () => void;
  quote: StoredQuote | null;
}

interface Milestone {
  id: number;
  stage: string;
  name: string;
  percentage: number;
  description: string;
  deliverables: string[];
  inspectionRequirement: string;
}

const MILESTONES: Milestone[] = [
  {
    id: 1,
    stage: 'Stage 1',
    name: 'Site Mobilization & Setting Out',
    percentage: 20,
    description: 'Initial site clearance, professional surveyor boundary set-out, and bulk excavation to sub-base formation.',
    deliverables: [
      'Approved structural drawings and NCA compliance board mounted',
      'Bulk excavation to firm ground inspected',
      'Anti-termite chemical soil treatment applied',
    ],
    inspectionRequirement: 'Site survey and excavation depth verified by Clerk of Works or Lead Engineer.',
  },
  {
    id: 2,
    stage: 'Stage 2',
    name: 'Substructure & Foundation Ring Slab',
    percentage: 30,
    description: 'Foundation strip footing, Y-bar reinforcement steel cage, hardcore compaction, DPM 1000g, and ground slab concrete pour.',
    deliverables: [
      'Reinforcement steel cage verified before casting',
      'Class 20/25 ready-mix or on-site mixed concrete cube test certificates',
      '7-day wet hessian curing completed',
    ],
    inspectionRequirement: 'Pre-pour rebar inspection signed off before concrete casting.',
  },
  {
    id: 3,
    stage: 'Stage 3',
    name: 'Superstructure Walling & Roof Trussing',
    percentage: 30,
    description: 'Load-bearing machine-cut stone walling, ring beam casting, timber/light-gauge steel trusses, and roofing sheets with gutters.',
    deliverables: [
      'Hoop iron wire ties every alternate walling course',
      'Lintels and ring beam concrete casting verified',
      'Roof structure tied down with hurricane clips and inspected against wind lift',
    ],
    inspectionRequirement: 'Roof truss tie-down and masonry plumb verification.',
  },
  {
    id: 4,
    stage: 'Stage 4',
    name: 'Practical Handover & Key Finishes',
    percentage: 15,
    description: 'Plastering, floor tiling, electrical wiring, sanitaryware, door/window joinery, and practical completion handover.',
    deliverables: [
      'Pressure testing of all internal plumbing lines',
      'Keys and warranties handed over to client',
      'Council/County occupancy certification inspection initiated',
    ],
    inspectionRequirement: 'Practical Completion Inspection punch-list signed off by both parties.',
  },
  {
    id: 5,
    stage: 'Stage 5',
    name: '5% Defects Liability Escrow Retention',
    percentage: 5,
    description: 'Statutory 5% retention funds securely locked in escrow for 90 days following Practical Completion to protect against latent defects.',
    deliverables: [
      '90-day defect observation period',
      'Rectification of any plaster cracks, paint peeling, or plumbing seepage within 14 days of notice',
      'Final joint inspection and issuance of Final Certificate of Completion',
    ],
    inspectionRequirement: 'Mutual final sign-off released exactly 90 days after occupancy.',
  },
];

export const ContractorEscrowModal: React.FC<ContractorEscrowModalProps> = ({
  open,
  onClose,
  quote,
}) => {
  const [copied, setCopied] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);

  if (!open || !quote) return null;

  const grandTotal = quote.grandTotal || 0;

  const handleCopySummary = () => {
    const text = [
      `🏛️ BUILDSMART KENYA · JBC/NCA CONTRACTOR ESCROW AGREEMENT`,
      `Quote Number: ${quote.quoteNumber}`,
      `Project: ${quote.tradeName} (${quote.siteLocation || quote.regionName})`,
      `Contract Value: KES ${grandTotal.toLocaleString()}`,
      `Developer: ${quote.customerName}`,
      ``,
      `--- MILESTONE DISBURSEMENT SCHEDULE ---`,
      ...MILESTONES.map((m) => {
        const amt = Math.round((grandTotal * m.percentage) / 100);
        return `[${m.stage} - ${m.percentage}%] ${m.name}\nAmount: KES ${amt.toLocaleString()}\nInspection: ${m.inspectionRequirement}\n`;
      }),
      `--- ESCROW CONDITIONS ---`,
      `1. All funds deposited in neutral escrow prior to stage commencement.`,
      `2. Payouts released within 48 hours of joint stage sign-off.`,
      `3. 5% Defects Liability Retention locked for 90 days post-handover.`,
      `4. Disputes governed by National Construction Authority (NCA) Arbitration.`,
    ].join('\n');

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="escrow-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-[#0B192C] border border-[#D4AF37]/50 shadow-2xl text-white overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#07101D] border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/40 text-[#D4AF37]">
              <Scale className="w-5 h-5" />
            </div>
            <div>
              <h2 id="escrow-modal-title" className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Contractor Milestone Escrow & Retention Terms
              </h2>
              <p className="text-xs text-slate-400">
                Joint Building Council (JBC) & NCA Kenya Compliant Milestone Framework
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Top Contract Summary Ribbon */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-white/5 border border-white/10 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Quote / Ref Number</span>
              <strong className="font-mono text-sm text-[#F3E5AB]">{quote.quoteNumber}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Project Location</span>
              <strong className="text-white truncate block">{quote.siteLocation || quote.regionName}</strong>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Total Contract Value</span>
              <strong className="font-mono text-base text-[#D4AF37]">
                KES {grandTotal.toLocaleString()}
              </strong>
            </div>
          </div>

          {/* 5-Stage Milestone Breakdown */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <FileCheck2 className="w-4 h-4 text-[#D4AF37]" />
              <span>5-Stage Milestone Payment Schedule</span>
            </h3>

            <div className="space-y-2.5">
              {MILESTONES.map((milestone) => {
                const milestoneAmount = Math.round((grandTotal * milestone.percentage) / 100);
                const isRetention = milestone.id === 5;

                return (
                  <div
                    key={milestone.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isRetention
                        ? 'bg-amber-950/20 border-amber-500/40'
                        : 'bg-white/5 border-white/10 hover:border-[#D4AF37]/30'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider ${
                            isRetention
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                              : 'bg-[#B8470F]/30 text-orange-200 border border-[#B8470F]/50'
                          }`}
                        >
                          {milestone.stage} · {milestone.percentage}%
                        </span>
                        <h4 className="text-xs sm:text-sm font-semibold text-white">
                          {milestone.name}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-400 block font-sans">
                          Disbursement
                        </span>
                        <strong
                          className={`font-mono text-xs sm:text-sm ${
                            isRetention ? 'text-amber-300' : 'text-[#F3E5AB]'
                          }`}
                        >
                          KES {milestoneAmount.toLocaleString()}
                        </strong>
                      </div>
                    </div>

                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">
                      {milestone.description}
                    </p>

                    <div className="mt-2.5 pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]">
                      <div className="text-slate-400">
                        <strong className="text-slate-300">Sign-Off Criteria: </strong>
                        {milestone.inspectionRequirement}
                      </div>
                      {isRetention && (
                        <div className="flex items-center gap-1.5 text-amber-400 font-bold shrink-0">
                          <Lock className="w-3.5 h-3.5" />
                          <span>90-Day Protection Period</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legal Escrow Governance Accordion / Notice */}
          <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 text-xs space-y-2 text-slate-300">
            <div className="flex items-center gap-2 font-bold text-white text-xs sm:text-sm">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Escrow Security & Dispute Arbitration Terms</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-slate-400 text-[11px] leading-relaxed">
              <li>
                <strong>Independent Inspection:</strong> Payouts are triggered solely upon submission of photo/video evidence and mutually signed inspection punch-lists.
              </li>
              <li>
                <strong>48-Hour Payout Window:</strong> Escrow custodian automatically releases funds to the contractor within 48 business hours after client milestone certification.
              </li>
              <li>
                <strong>NCA Arbitration:</strong> Any project dispute or workmanship claim is escalated to National Construction Authority (NCA) Kenya certified arbiters before legal intervention.
              </li>
            </ul>
          </div>

          {/* Acknowledgement Checkbox */}
          <label className="flex items-center gap-3 p-3 rounded-lg bg-white/5 border border-white/10 cursor-pointer">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="w-4 h-4 rounded text-[#B8470F] focus:ring-[#D4AF37] cursor-pointer"
            />
            <span className="text-xs text-slate-200">
              I acknowledge the JBC milestone schedule and 5% defects liability escrow terms for this quote.
            </span>
          </label>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 bg-[#07101D] border-t border-white/10 shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="w-4 h-4 text-[#D4AF37]" />
            <span>Standardized for Kenyan Residential & Commercial Works</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-colors cursor-pointer border border-white/10"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Copied Terms</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-300" />
                  <span>Copy Agreement</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-[#B8470F] hover:bg-[#9C3B0B] text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Close Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
