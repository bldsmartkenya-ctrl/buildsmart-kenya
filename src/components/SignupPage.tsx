import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, Store, UserCheck, Wrench } from 'lucide-react';
import { KENYA_REGIONS } from '../data/trades';
import { UserRole } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';

interface SignupPageProps {
  initialRole?: UserRole;
  onNavigateHome: () => void;
  onNavigateLogin: () => void;
  onNavigatePortal: () => void;
}

const ROLE_OPTIONS: {
  id: UserRole;
  title: string;
  subtitle: string;
  perks: string[];
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    id: 'customer',
    title: 'Customer / Homeowner',
    subtitle: 'Building a home or verifying a fundi quote',
    perks: [
      'Save & track all 7 trade material quotes',
      'Download released branded PDFs & logos',
    ],
    icon: UserCheck,
  },
  {
    id: 'vendor',
    title: 'Hardware Vendor / Shop',
    subtitle: 'Timber yard, cement depot, or mabati stockist',
    perks: [
      'Unlock Shop Counter Presets & Vendor Hub',
      'Publish live store prices to Quote Studio',
    ],
    icon: Store,
  },
  {
    id: 'contractor',
    title: 'Contractor / Builder',
    subtitle: 'Site foremen, builders, and quantity estimators',
    perks: [
      'Access Drawing Take-Off requests & tiers',
      'Generate client-branded schedules fast',
    ],
    icon: Wrench,
  },
];

export const SignupPage: React.FC<SignupPageProps> = ({
  initialRole = 'customer',
  onNavigateHome,
  onNavigateLogin,
  onNavigatePortal,
}) => {
  const {
    user,
    profile,
    authReady,
    profileLoading,
    signInWithGoogle,
    completeSignupProfile,
  } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [displayName, setDisplayName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [county, setCounty] = useState('Nairobi');
  const [whatsappPhone, setWhatsappPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

  useEffect(() => {
    if (user?.displayName && !displayName) {
      setDisplayName(user.displayName.slice(0, 100));
    }
  }, [user, displayName]);

  useEffect(() => {
    if (authReady && !profileLoading && user && profile) {
      onNavigatePortal();
    }
  }, [authReady, profileLoading, user, profile, onNavigatePortal]);

  const handleSubmitSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = displayName.trim();
    const cleanBiz = businessName.trim();
    const cleanPhone = whatsappPhone.trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      setError('Please enter your full name (2 to 100 characters).');
      return;
    }

    if (selectedRole !== 'customer' && cleanBiz.length < 2) {
      setError(
        selectedRole === 'vendor'
          ? 'Please enter your hardware shop or timber yard name.'
          : 'Please enter your contracting business or team name.'
      );
      return;
    }

    if (cleanPhone.length < 7 || cleanPhone.length > 24) {
      setError('Please enter a valid WhatsApp phone number (e.g. 0712 345 678).');
      return;
    }

    setSubmitting(true);
    try {
      const authedUser = user ?? (await signInWithGoogle());
      await completeSignupProfile({
        uid: authedUser.uid,
        role: selectedRole,
        displayName: cleanName,
        businessName: cleanBiz || undefined,
        county,
        whatsappPhone: cleanPhone,
        email: authedUser.email || '',
      } as Parameters<typeof completeSignupProfile>[0]);
      onNavigatePortal();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete signup. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] py-12 px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3E5AB] hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home / Quote Studio</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-9 shadow-2xl space-y-7">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8470F]">
              Create Account · Customers, Hardware Vendors &amp; Contractors
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {user
                ? 'Finish setting up your BuildSmart Kenya profile'
                : 'Choose your account type & sign up with Google'}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your account role unlocks the right workspace tools automatically. Every plan
              starts free with saved quote tracking.
            </p>
          </div>

          {user && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Signed in with Google as <strong>{user.email}</strong>. Pick your role and
                confirm your details below to open your workspace.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmitSignup} className="space-y-6">
            {/* Step 1: Account Role Cards */}
            <div className="space-y-2.5">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                1. Select Your Role *
              </span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {ROLE_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = selectedRole === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSelectedRole(opt.id)}
                      className={`text-left p-4 rounded-xl border-2 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                        active
                          ? 'border-[#B8470F] bg-amber-50/60 shadow-sm'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              active
                                ? 'bg-[#B8470F] text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          {active && (
                            <span className="text-[11px] font-bold text-[#B8470F]">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-bold text-slate-900 pt-1">{opt.title}</p>
                        <p className="text-xs text-slate-500 leading-snug">{opt.subtitle}</p>
                      </div>
                      <ul className="space-y-1 pt-2 border-t border-slate-200/70 text-[11px] text-slate-600">
                        {opt.perks.map((perk) => (
                          <li key={perk}>· {perk}</li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Profile Fields */}
            <div className="space-y-4 pt-2 border-t border-slate-200">
              <span className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                2. Account &amp; Contact Details
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="signup-name"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="signup-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={100}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. James Mwangi"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-business"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    {selectedRole === 'vendor'
                      ? 'Hardware Shop / Timber Yard Name *'
                      : selectedRole === 'contractor'
                      ? 'Contracting Firm / Team Name *'
                      : 'Project / Business Name (Optional)'}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3.5 pointer-events-none" />
                    <input
                      id="signup-business"
                      type="text"
                      required={selectedRole !== 'customer'}
                      maxLength={120}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder={
                        selectedRole === 'vendor'
                          ? 'e.g. Maranatha Hardware & Timber'
                          : selectedRole === 'contractor'
                          ? 'e.g. Kamau Builders Ltd'
                          : 'e.g. Ruiru 3-Bed Bungalow'
                      }
                      className="w-full h-11 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="signup-county"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Primary County (All 47 Counties) *
                  </label>
                  <select
                    id="signup-county"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  >
                    {KENYA_REGIONS.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="signup-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    WhatsApp / M-Pesa Phone *
                  </label>
                  <input
                    id="signup-phone"
                    type="tel"
                    required
                    minLength={7}
                    maxLength={24}
                    value={whatsappPhone}
                    onChange={(e) => setWhatsappPhone(e.target.value)}
                    placeholder="e.g. 0712 345 678"
                    className="w-full h-11 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:border-[#0B192C]"
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs font-medium text-red-900">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 inline-flex items-center justify-center gap-2.5 px-6 text-sm font-semibold text-white bg-[#B8470F] hover:bg-[#9C3B0B] rounded-xl transition-colors shadow-md disabled:opacity-60 cursor-pointer"
            >
              <span>
                {submitting
                  ? 'Creating Your Workspace...'
                  : user
                  ? 'Save Role & Open Workspace'
                  : 'Continue with Google to Create Account'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4 text-xs">
            <span className="text-slate-500">Already registered?</span>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="font-semibold text-[#0B192C] hover:text-[#B8470F] bg-transparent border-0 p-0 cursor-pointer"
            >
              Log in with Google →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
