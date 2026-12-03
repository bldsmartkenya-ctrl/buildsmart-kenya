import React, { useState } from 'react';
import { X, CheckCircle2, AlertTriangle, Layers, Shovel } from 'lucide-react';

interface SoilFoundationAdvisorProps {
  onClose: () => void;
  onApplySoilSelection?: (soilType: string) => void;
}

export const SoilFoundationAdvisor: React.FC<SoilFoundationAdvisorProps> = ({
  onClose,
  onApplySoilSelection,
}) => {
  const [selectedSoil, setSelectedSoil] = useState<'red' | 'black' | 'rocky'>('red');

  const soilAdvice = {
    red: {
      title: 'Normal Red Soil (Standard Terrain)',
      recommendation: 'Standard strip foundation with mass concrete and quarry stone walling.',
      depth: '0.9m to 1.2m trench excavation depth.',
      costImpact: 'Baseline cost (No extra surcharges).',
      precautions: 'Ensure proper compaction of trench bottom before pouring strip footing.',
    },
    black: {
      title: 'Black Cotton Soil (Expansive Clay)',
      recommendation: 'Deep strip foundation with reinforced concrete or Raft foundation slab.',
      depth: '1.5m+ excavation or complete soil replacement with hardcore.',
      costImpact: '+KSh 150,000 to 250,000 due to extra excavation and hardcore filling.',
      precautions: 'Never build direct strip footings on black cotton without removing expansive topsoil layer.',
    },
    rocky: {
      title: 'Rocky Ground / Murram Terrain',
      recommendation: 'Shallow strip foundation or stepped footing on solid rock base.',
      depth: '0.6m to 0.9m trench depth (requires breaker / chiselling).',
      costImpact: '+KSh 100,000 for manual/machine rock excavation labour.',
      precautions: 'Check for sloping contours; use stepped footings if slope exceeds 5 degrees.',
    },
  };

  const active = soilAdvice[selectedSoil];

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#0B192C] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Shovel className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-base font-bold">Interactive Geotechnical Soil &amp; Foundation Advisor</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto text-xs sm:text-sm text-slate-700">
          <p className="text-slate-600 leading-relaxed">
            Select your plot soil condition to get instant structural engineering recommendations and foundation depth guidelines for Kenyan soils:
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            {[
              { id: 'red', label: 'Normal Red Soil' },
              { id: 'black', label: 'Black Cotton Soil' },
              { id: 'rocky', label: 'Rocky / Murram' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSoil(s.id as 'red' | 'black' | 'rocky')}
                className={`p-3 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                  selectedSoil === s.id
                    ? 'bg-[#0B192C] text-white border-[#D4AF37] shadow-md'
                    : 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Layers className="w-4 h-4 text-[#B8470F]" />
              <span>{active.title}</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span><strong>Foundation Design:</strong> {active.recommendation}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span><strong>Trench Depth:</strong> {active.depth}</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span><strong>Cost Impact:</strong> {active.costImpact}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span><strong>Engineering Advice:</strong> {active.precautions}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
          >
            Close
          </button>
          {onApplySoilSelection && (
            <button
              type="button"
              onClick={() => {
                onApplySoilSelection(selectedSoil);
                onClose();
              }}
              className="px-5 py-2.5 text-xs font-bold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl cursor-pointer"
            >
              Apply Soil Type to Quote
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
