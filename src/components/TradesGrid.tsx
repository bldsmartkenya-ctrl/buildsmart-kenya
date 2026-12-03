import React from 'react';
import { Clock, SlidersHorizontal } from 'lucide-react';
import {
  INTERIOR_TRADES,
  STRUCTURAL_TRADES,
  TradeConfig,
  TradeId,
} from '../data/trades';

interface TradesGridProps {
  onLoadTradeInStudio: (id: TradeId) => void;
}

const COMPACT_SUMMARIES: Record<TradeId, string> = {
  roof: 'Mabati sheets, treated cypress trusses, ridge caps & fundi roofing labour.',
  foundation: 'Excavation, strip footings, hardcore, DPM, BRC mesh & ground floor slab.',
  cabro: '60mm/80mm cabro blocks, quarry dust bedding, kerbs & laying labour.',
  septic: 'Chamber masonry, waterproof plaster, precast cover slabs & soak pit stone.',
  paint: 'Undercoat primer, interior vinyl silk, exterior weatherguard & labour.',
  openings: 'Steel casement windows, heavy security doors, frames & glass fitting.',
  house: 'Complete 6-step interactive residential budget wizard with SACCO & phase splits.',
  gypsum_ceiling: '12mm gypsum boards, steel furring channels, LED strip recesses & cornice trim.',
  kitchen_cabinets: '18mm moisture-resistant MDF boards, granite tops, soft-close hinges & drawers.',
  bedroom_wardrobes: 'Floor-to-ceiling MDF/melamine wardrobes, mirror doors & aluminium hanging rails.',
  tv_feature_wall: 'Fluted WPC/MDF panels, floating console unit, ambient LED backlighting & bracket.',
  full_interior: 'Turnkey interior fit-out: porcelain/ceramic tiles, gypsum + LED, kitchen, wardrobes, TV wall & silk paint.',
};

export const TradesGrid: React.FC<TradesGridProps> = ({ onLoadTradeInStudio }) => {
  const renderTradeCard = (trade: TradeConfig) => (
    <div
      key={trade.id}
      className="group bg-white/95 backdrop-blur-md border border-white/25 rounded-xl min-w-0 overflow-hidden flex flex-col justify-between shadow-xl transition-all hover:border-[#D4AF37]/60 hover:bg-white"
    >
      <div className="relative bg-[#0B192C] w-full h-44 overflow-hidden shrink-0">
        <img
          src={trade.image}
          alt={`${trade.name} construction site in Kenya`}
          referrerPolicy="no-referrer"
          className="w-full h-44 object-cover opacity-85 group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07101D]/90 via-[#07101D]/25 to-transparent" />
        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
          <span className="text-xs font-mono font-semibold text-[#F3E5AB]">
            {trade.code} · {trade.unitLabel.toUpperCase()}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/15 backdrop-blur-xs text-[11px] font-semibold text-white tabular-nums">
            <Clock className="w-3 h-3 text-[#D4AF37]" />
            <span>
              {trade.paystackPriceKsh ? `KSh ${trade.paystackPriceKsh.toLocaleString()}` : '2-min PDF'}
            </span>
          </span>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">
            {trade.code}. {trade.name}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 leading-snug">
            {COMPACT_SUMMARIES[trade.id]}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onLoadTradeInStudio(trade.id)}
          className="w-full inline-flex items-center justify-center gap-2 text-center whitespace-normal leading-snug px-4 py-2.5 text-xs font-semibold text-white bg-[#0B192C] hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
          <span>Open {trade.name} Quote Form</span>
        </button>
      </div>
    </div>
  );

  return (
    <section
      id="trades"
      className="py-16 lg:py-20 bg-transparent border-b border-white/10 scroll-mt-24 no-print"
    >
      <div className="max-w-[1200px] mx-auto px-6 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB] mb-2">
              12 Construction &amp; Interior Trades
            </p>
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
              What are you building or fitting out?
            </h2>
            <p className="mt-3 text-base text-slate-200">
              Select any structural or interior fit-out trade below to load its specification
              calculator directly inside Quote Studio.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#F3E5AB] border-b border-white/15 pb-2">
            Structural &amp; Exterior ({STRUCTURAL_TRADES.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {STRUCTURAL_TRADES.map(renderTradeCard)}
          </div>
        </div>

        <div className="space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#F3E5AB] border-b border-white/15 pb-2">
            Interior &amp; Fit-Out Suite ({INTERIOR_TRADES.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {INTERIOR_TRADES.map(renderTradeCard)}
          </div>
        </div>
      </div>
    </section>
  );
};
