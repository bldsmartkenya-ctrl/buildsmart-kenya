import React from 'react';
import { Clock, RefreshCw, ShieldCheck } from 'lucide-react';

interface QuoteValidityBannerProps {
  formattedTime: string;
  isExpired: boolean;
  isWarning: boolean;
  isRefreshing: boolean;
  isPaidUnlocked?: boolean;
  onRefresh: () => void;
  compact?: boolean;
}

export const QuoteValidityBanner: React.FC<QuoteValidityBannerProps> = ({
  formattedTime,
  isExpired,
  isWarning,
  isRefreshing,
  isPaidUnlocked = false,
  onRefresh,
  compact = false,
}) => {
  if (isPaidUnlocked) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-950">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
          <span className="font-semibold">
            Quote Price &amp; Branded Logo Offer Locked &amp; Paid
          </span>
        </div>
        <span className="font-mono tabular-nums text-[11px] font-semibold text-emerald-800">
          Exports Ready
        </span>
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 text-xs transition-colors ${
        isWarning
          ? 'border-amber-300 bg-amber-50 text-amber-950'
          : 'border-slate-200 bg-slate-50 text-slate-900'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Clock
          className={`w-4 h-4 shrink-0 ${
            isWarning ? 'text-amber-700' : 'text-[#B8470F]'
          }`}
        />
        <div className="min-w-0">
          <span className="font-semibold">
            {isWarning
              ? 'Expiring soon · Logo & quote price valid for '
              : compact
              ? 'Logo & quote price valid for '
              : 'Current logo offer & quote price valid for '}
          </span>
          <span
            className={`font-mono tabular-nums font-bold ${
              isWarning ? 'text-amber-900' : 'text-[#0B192C]'
            }`}
          >
            {formattedTime}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={isRefreshing}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
          isWarning
            ? 'bg-white border-amber-300 text-amber-900 hover:bg-amber-100/60'
            : 'bg-white border-slate-300 text-slate-800 hover:border-slate-400 hover:bg-slate-100/60'
        }`}
      >
        <RefreshCw className={`w-3 h-3 ${isRefreshing ? 'animate-spin' : ''}`} />
        <span>{isRefreshing ? 'Refreshing...' : 'Refresh Quote'}</span>
      </button>
    </div>
  );
};
