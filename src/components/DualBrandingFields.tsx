import React from 'react';
import { Building2, EyeOff, FileUp, ShieldCheck } from 'lucide-react';
import { PARTNER_YARD_OPTIONS } from '../data/trades';

interface DualBrandingFieldsProps {
  brandInput: string;
  onBrandInputChange: (val: string) => void;
  selectedYardId: string;
  onSelectYardId: (id: string) => void;
  onNavigateShops?: () => void;
  whiteLabel?: boolean;
  onWhiteLabelChange?: (enabled: boolean) => void;
  studioName?: string;
  onStudioNameChange?: (val: string) => void;
  studioPhone?: string;
  onStudioPhoneChange?: (val: string) => void;
  floorPlanRef?: string;
  onFloorPlanRefChange?: (val: string) => void;
  showWhiteLabelOption?: boolean;
  idPrefix?: string;
}

export const DualBrandingFields: React.FC<DualBrandingFieldsProps> = ({
  brandInput,
  onBrandInputChange,
  selectedYardId,
  onSelectYardId,
  onNavigateShops,
  whiteLabel = false,
  onWhiteLabelChange,
  studioName = '',
  onStudioNameChange,
  studioPhone = '',
  onStudioPhoneChange,
  floorPlanRef = '',
  onFloorPlanRefChange,
  showWhiteLabelOption = true,
  idPrefix = 'dual-brand',
}) => {
  const handleYardSelect = (nextId: string) => {
    if (nextId === 'list-yard') {
      if (onNavigateShops) {
        onNavigateShops();
      } else {
        window.location.assign('/shops#partner-yard-form');
      }
      return;
    }
    onSelectYardId(nextId);
    const found = PARTNER_YARD_OPTIONS.find((opt) => opt.id === nextId);
    if (found) {
      if (found.fillName) {
        onBrandInputChange(found.fillName);
      } else if (nextId === 'benchmark') {
        // Return to custom/own typing cleanly if switching back from partner preset
        if (brandInput === 'Maranatha Hardware — Kiambu / Gatundu') {
          onBrandInputChange('');
        }
      }
    }
  };

  return (
    <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={`${idPrefix}-input`}
          className="text-xs font-bold text-slate-900 flex items-center gap-1.5"
        >
          <Building2 className="w-3.5 h-3.5 text-[#B8470F]" />
          <span>Company, Contractor, or Hardware Shop Name (Optional)</span>
        </label>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
          Own Name or Partner
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        <input
          id={`${idPrefix}-input`}
          type="text"
          maxLength={120}
          value={brandInput}
          onChange={(e) => {
            onBrandInputChange(e.target.value);
            if (selectedYardId !== 'benchmark' && e.target.value !== 'Maranatha Hardware — Kiambu / Gatundu') {
              onSelectYardId('benchmark');
            }
          }}
          placeholder="Type your own name (e.g. Kamau Design Studio, Kamau Builders, or Maranatha Hardware)..."
          className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
        />

        <div>
          <label
            htmlFor={`${idPrefix}-yard`}
            className="block text-[11px] font-semibold text-slate-600 mb-1"
          >
            Or pick a partner yard
          </label>
          <select
            id={`${idPrefix}-yard`}
            value={selectedYardId}
            onChange={(e) => handleYardSelect(e.target.value)}
            className="w-full h-10 px-3 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
          >
            {PARTNER_YARD_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showWhiteLabelOption && onWhiteLabelChange && (
        <div className="pt-2.5 border-t border-slate-200 space-y-3">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={whiteLabel}
              onChange={(e) => onWhiteLabelChange(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded border-slate-300 text-[#B8470F] focus:ring-[#0B192C]"
            />
            <span className="text-xs text-slate-800 leading-snug">
              <strong className="font-semibold inline-flex items-center gap-1">
                <EyeOff className="w-3.5 h-3.5 text-[#0B192C]" />
                <span>White-Label Mode — Hide BuildSmart Branding for My Client</span>
              </strong>
              <span className="block text-[11px] text-slate-500 mt-0.5">
                For architectural draughtsmen, technicians &amp; contractors presenting directly to clients.
              </span>
            </span>
          </label>

          {whiteLabel && (
            <div className="bg-white border border-amber-300 rounded-lg p-3 space-y-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0B192C]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B8470F]" />
                <span>Your Studio / Practice Details (Stamps Clean Client PDF)</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor={`${idPrefix}-studio-name`}
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    Studio / Practice Name *
                  </label>
                  <input
                    id={`${idPrefix}-studio-name`}
                    type="text"
                    required={whiteLabel}
                    maxLength={120}
                    value={studioName}
                    onChange={(e) => onStudioNameChange?.(e.target.value)}
                    placeholder="e.g. Kamau Design Studio"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
                <div>
                  <label
                    htmlFor={`${idPrefix}-studio-phone`}
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    Studio Phone Number *
                  </label>
                  <input
                    id={`${idPrefix}-studio-phone`}
                    type="tel"
                    required={whiteLabel}
                    maxLength={24}
                    value={studioPhone}
                    onChange={(e) => onStudioPhoneChange?.(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="w-full h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>

              {onFloorPlanRefChange && (
                <div>
                  <label
                    htmlFor={`${idPrefix}-floorplan`}
                    className="block text-[11px] font-semibold text-slate-700 mb-1"
                  >
                    Floor Plan File or Drive / WhatsApp Link (Optional)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id={`${idPrefix}-floorplan`}
                      type="text"
                      maxLength={300}
                      value={floorPlanRef}
                      onChange={(e) => onFloorPlanRefChange(e.target.value)}
                      placeholder="Paste Google Drive link or note e.g. '4BR Plan sent via WhatsApp'"
                      className="flex-1 h-9 px-2.5 rounded-lg border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3 h-9 text-[11px] font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg cursor-pointer whitespace-nowrap">
                      <FileUp className="w-3.5 h-3.5 text-[#B8470F]" />
                      <span>Attach File</span>
                      <input
                        type="file"
                        accept=".pdf,.png,.jpg,.jpeg,.dwg"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            onFloorPlanRefChange(`Attached Plan: ${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB)`);
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
