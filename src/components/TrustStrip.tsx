import React from 'react';
import { Clock, CreditCard, MapPin, MessageSquare } from 'lucide-react';

export const TrustStrip: React.FC = () => {
  return (
    <section
      aria-label="BuildSmart Kenya Trust & Verification Highlights"
      className="bg-[#07101D]/80 backdrop-blur-md border-y border-white/10 text-stone-100 no-print"
    >
      <div className="max-w-[1200px] mx-auto px-6 py-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white leading-tight">
                Live Kenya Yard Rates
              </p>
              <p className="text-xs text-stone-300 mt-0.5 truncate">
                47 counties · Kiambu &amp; Nairobi synced
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white leading-tight">
                Instant &amp; Verified Schedules
              </p>
              <p className="text-xs text-stone-300 mt-0.5 truncate">
                2-min verification before PDF release
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white leading-tight">
                M-Pesa &amp; Card Ready
              </p>
              <p className="text-xs text-stone-300 mt-0.5 truncate">
                Paystack auto-verify for local &amp; diaspora
              </p>
            </div>
          </div>

          <a
            href="https://wa.me/254740692214"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 group rounded-lg hover:bg-white/5 p-1 -m-1 transition-colors"
          >
            <div className="w-9 h-9 rounded-lg bg-[#B8470F]/35 border border-[#D4AF37]/45 flex items-center justify-center shrink-0">
              <MessageSquare className="w-4 h-4 text-[#F3E5AB]" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F3E5AB] group-hover:underline leading-tight">
                Chat on WhatsApp
              </p>
              <p className="text-xs text-stone-300 mt-0.5 truncate">
                Direct support &amp; drawing take-offs
              </p>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
