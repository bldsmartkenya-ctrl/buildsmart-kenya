import React from 'react';
import { LogOut, Globe2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PWAInstallButton } from './PWAInstallButton';
import { CURRENCIES, CurrencyCode, getStoredCurrency, setStoredCurrency } from '../lib/currency';
import { BRAND_CONFIG } from '../config/brand';

export type NavPage =
  | 'home'
  | 'trades'
  | 'partners'
  | 'toolkits'
  | 'shops'
  | 'contractors'
  | 'vendor'
  | 'faq'
  | 'login'
  | 'signup'
  | 'portal';

interface HeaderProps {
  activePage: NavPage;
  onNavigate: (page: NavPage, anchorId?: string) => void;
  currency: CurrencyCode;
  onCurrencyChange: (c: CurrencyCode) => void;
}

export const Header: React.FC<HeaderProps> = ({
  activePage,
  onNavigate,
  currency,
  onCurrencyChange,
}) => {
  const { user, isVendor, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-40 bg-[#07101D]/95 backdrop-blur-md border-b border-white/10 no-print">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] bg-transparent border-0 cursor-pointer"
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              width="32"
              height="32"
              rx="7"
              fill="#0B192C"
              stroke="#D4AF37"
              strokeWidth="1.5"
            />
            <path
              d="M7 24V14l9-6 9 6v10"
              stroke="#D4AF37"
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path
              d="M13 24v-6h6v6"
              stroke="#FFFFFF"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span>{BRAND_CONFIG.appName}</span>
        </button>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-slate-300"
        >
          <button
            type="button"
            onClick={() => onNavigate('home', 'quote-studio')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
              activePage === 'home'
                ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                : 'text-slate-300 hover:text-white border-transparent'
            }`}
          >
            Quote Studio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('trades')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
              activePage === 'trades'
                ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                : 'text-slate-300 hover:text-white border-transparent'
            }`}
          >
            Trades
          </button>
          <button
            type="button"
            onClick={() => onNavigate('partners')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
              activePage === 'partners'
                ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                : 'text-slate-300 hover:text-white border-transparent'
            }`}
          >
            Partners
          </button>
          <button
            type="button"
            onClick={() => onNavigate('toolkits')}
            className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
              activePage === 'toolkits'
                ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                : 'text-slate-300 hover:text-white border-transparent'
            }`}
          >
            Toolkits
          </button>
          {user && isVendor && (
            <button
              type="button"
              onClick={() => onNavigate('vendor')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
                activePage === 'vendor' || activePage === 'shops'
                  ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                  : 'text-slate-300 hover:text-white border-transparent'
              }`}
            >
              Vendor Hub
            </button>
          )}
          {!user ? (
            <button
              type="button"
              onClick={() => onNavigate('login')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
                activePage === 'login'
                  ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                  : 'text-slate-300 hover:text-white border-transparent'
              }`}
            >
              Log In
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('portal')}
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 bg-transparent border-0 cursor-pointer ${
                activePage === 'portal'
                  ? 'text-[#F3E5AB] font-bold border-[#D4AF37]'
                  : 'text-slate-300 hover:text-white border-transparent'
              }`}
            >
              Workspace
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {/* Currency Selector */}
          <div className="hidden sm:flex items-center gap-1 bg-white/10 rounded-lg px-2 py-1 text-xs text-white">
            <Globe2 className="w-3.5 h-3.5 text-[#D4AF37]" />
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
              className="bg-transparent text-white font-bold focus:outline-none cursor-pointer"
              aria-label="Select Currency"
            >
              {Object.values(CURRENCIES).map((c) => (
                <option key={c.code} value={c.code} className="text-slate-900 bg-white">
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          <PWAInstallButton />

          {!user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('signup')}
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] cursor-pointer"
              >
                Sign Up Free
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('portal')}
                className="inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37] cursor-pointer"
              >
                Open Workspace
              </button>
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  onNavigate('home');
                }}
                aria-label="Sign out"
                title="Sign out"
                className="hidden sm:inline-flex items-center justify-center p-2 text-slate-300 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Compact mobile navigation row */}
      <nav
        aria-label="Mobile quick links"
        className="md:hidden border-t border-white/10 px-6 py-2 flex items-center justify-between gap-4 overflow-x-auto text-xs font-medium text-slate-300"
      >
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home', 'quote-studio')}
            className={`whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer ${
              activePage === 'home' ? 'text-[#F3E5AB] font-bold' : 'text-slate-300'
            }`}
          >
            Quote Studio
          </button>
          <button
            type="button"
            onClick={() => onNavigate('trades')}
            className={`whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer ${
              activePage === 'trades' ? 'text-[#F3E5AB] font-bold' : 'text-slate-300'
            }`}
          >
            Trades
          </button>
          <button
            type="button"
            onClick={() => onNavigate('partners')}
            className={`whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer ${
              activePage === 'partners' ? 'text-[#F3E5AB] font-bold' : 'text-slate-300'
            }`}
          >
            Partners
          </button>
          <button
            type="button"
            onClick={() => onNavigate('toolkits')}
            className={`whitespace-nowrap shrink-0 bg-transparent border-0 cursor-pointer ${
              activePage === 'toolkits' ? 'text-[#F3E5AB] font-bold' : 'text-slate-300'
            }`}
          >
            Toolkits
          </button>
        </div>

        <div className="flex items-center gap-2">
          <PWAInstallButton />
          <select
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value as CurrencyCode)}
            className="bg-white/10 text-white font-bold rounded px-1.5 py-0.5 text-xs focus:outline-none"
            aria-label="Currency"
          >
            {Object.values(CURRENCIES).map((c) => (
              <option key={c.code} value={c.code} className="text-slate-900 bg-white">
                {c.code}
              </option>
            ))}
          </select>
        </div>
      </nav>
    </header>
  );
};
