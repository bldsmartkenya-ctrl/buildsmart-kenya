import React from 'react';
import { Lock } from 'lucide-react';
import type { NavPage } from './Header';
import { BRAND_CONFIG } from '../config/brand';

interface FooterProps {
  onOpenOwnerPortal: () => void;
  onNavigate: (page: NavPage, anchorId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenOwnerPortal, onNavigate }) => {
  return (
    <footer className="bg-[#07101D] text-slate-300 border-t border-slate-800 no-print pb-24">
      <div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 text-sm">
        <div className="md:col-span-5 space-y-3">
          <p className="text-lg font-bold text-white tracking-tight">{BRAND_CONFIG.appName}</p>
          <p className="text-slate-400 max-w-sm leading-relaxed">
            Kenyan construction materials and labour quotes paired with automatically
            generated logo letterheads—anchored to nationwide Kenya yard rates.
          </p>
        </div>

        <div className="md:col-span-3 space-y-2.5">
          <p className="font-semibold text-white">Navigation</p>
          <ul className="space-y-2 text-slate-400">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home', 'quote-studio')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Quote &amp; Logo Studio
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('trades')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Construction Trades (12)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('partners')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Partners &amp; Co-Branding
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('toolkits')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Builder Toolkits &amp; Trackers
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Client &amp; Vendor Workspace
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('vendor')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Vendor Hub (Vendor Login)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                Log In / Sign Up
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('home', 'faq')}
                className="hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer text-left"
              >
                FAQ &amp; Privacy
              </button>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-2.5">
          <p className="font-semibold text-white">Direct Support</p>
          <ul className="space-y-2 text-[#F3E5AB]">
            <li>
              <a
                href={BRAND_CONFIG.whatsappBaseUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Chat on WhatsApp Desk ({BRAND_CONFIG.whatsappDisplay})
              </a>
            </li>
            <li>
              <a href={`mailto:${BRAND_CONFIG.supportEmail}`} className="hover:underline">
                {BRAND_CONFIG.supportEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 py-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
        <span>© 2026 {BRAND_CONFIG.appName}. All rights reserved.</span>
        <div className="flex flex-wrap items-center gap-4">
          <span>
            Planning estimates only. Confirm local hardware prices and site quantities before
            ordering.
          </span>
          <button
            type="button"
            onClick={onOpenOwnerPortal}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-white transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Owner Sign In</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
