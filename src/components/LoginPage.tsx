import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginPageProps {
  onNavigateHome: () => void;
  onNavigateSignup: () => void;
  onNavigatePortal: () => void;
  redirectNotice?: string | null;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  onNavigateHome,
  onNavigateSignup,
  onNavigatePortal,
  redirectNotice,
}) => {
  const { user, profile, authReady, profileLoading, needsOnboarding, signInWithGoogle } =
    useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!authReady || profileLoading || !user) return;
    if (profile) {
      onNavigatePortal();
    } else if (needsOnboarding) {
      onNavigateSignup();
    }
  }, [authReady, profileLoading, user, profile, needsOnboarding, onNavigatePortal, onNavigateSignup]);

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not complete Google Sign-In. Please allow popups and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-14">
      <div className="w-full max-w-md space-y-6">
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F3E5AB] hover:text-white transition-colors bg-transparent border-0 p-0 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home / Quote Studio</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-2xl p-7 sm:p-9 shadow-2xl space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8470F]">
              Client, Vendor &amp; Contractor Access
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Sign in to BuildSmart Kenya
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access your saved construction schedules, download released branded PDFs, or
              manage live hardware counter rates.
            </p>
          </div>

          {redirectNotice && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 font-medium">
              {redirectNotice}
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 text-xs text-red-900 font-medium">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={submitting || profileLoading}
            onClick={handleGoogleLogin}
            className="w-full h-12 inline-flex items-center justify-center gap-3 px-5 bg-[#0B192C] hover:bg-slate-800 text-white rounded-xl text-sm font-semibold transition-colors shadow-sm disabled:opacity-60 cursor-pointer"
          >
            <span className="w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0">
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-4 h-4"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            </span>
            <span>{submitting ? 'Signing in with Google...' : 'Continue with Google'}</span>
          </button>

          <div className="flex items-start gap-2.5 text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <ShieldCheck className="w-4 h-4 text-[#B8470F] shrink-0 mt-0.5" />
            <span>
              One verified Google sign-in unlocks your shared workspace. If this is your first
              visit, we will guide you through picking your Customer, Vendor, or Contractor role.
            </span>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4 text-xs">
            <span className="text-slate-500">New to BuildSmart Kenya?</span>
            <button
              type="button"
              onClick={onNavigateSignup}
              className="inline-flex items-center gap-1 font-semibold text-[#B8470F] hover:text-[#9C3B0B] bg-transparent border-0 p-0 cursor-pointer"
            >
              <span>Create an account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
