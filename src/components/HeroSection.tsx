import React from 'react';
import { ArrowRight, FileCheck2 } from 'lucide-react';

interface HeroSectionProps {
  onOpenSampleModal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenSampleModal }) => {
  return (
    <section
      id="top"
      className="relative bg-transparent text-white border-b border-white/10 overflow-hidden py-10 sm:py-12 lg:py-14 scroll-mt-24 no-print"
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-[#07101D]/85 via-[#0B192C]/55 to-[#07101D]/30 pointer-events-none"
        aria-hidden="true"
      />

      <div className="relative max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 lg:gap-10">
          {/* Left 7 Columns: Proposition */}
          <div className="md:col-span-7 flex flex-col justify-center">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#F3E5AB] mb-3">
              Kenyan Construction Cost Studio · 12 Structural &amp; Interior Trades · 47 Counties
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[46px] font-bold tracking-tight leading-[1.08] text-white max-w-2xl [text-wrap:balance]">
              Know what your build costs and stamp every quote with your own brand.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
              Enter your measurements to generate itemized material and labour schedules synced to
              Kenyan hardware yard rates—then export clean PDFs or share directly on WhatsApp.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <a
                href="#quote-studio"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors whitespace-nowrap shadow-lg"
              >
                <span>Open Quote Studio</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenSampleModal}
                className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#F3E5AB] bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-[#D4AF37]" />
                <span>View 120 m² Sample PDF</span>
              </button>
            </div>
          </div>

          {/* Right 5 Columns: Crisp 9:16 Vertical Walkthrough Video */}
          <div className="md:col-span-5 flex flex-col items-center md:items-end">
            <div className="max-w-[250px] lg:max-w-[270px] w-full aspect-[9/16] rounded-2xl overflow-hidden bg-[#0B192C] border-2 border-[#D4AF37]/45 shadow-2xl">
              <video
                src="/assets/aistudio/demo_8b7fc79f.mp4"
                autoPlay
                muted
                loop
                playsInline
                controls
                preload="metadata"
                className="w-full h-full object-contain block"
              >
                Your browser does not support video playback.
              </video>
            </div>
            <p className="mt-2.5 text-xs font-medium text-slate-300 text-center md:text-right max-w-[270px] w-full">
              15-second walkthrough: Plan your Kenyan build budget before you spend
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
