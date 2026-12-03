import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  auth,
  createUserProfileAndContact,
  signInWithGoogleAccount,
  signOutAccount,
  subscribeUserPrivateContact,
  subscribeUserProfile,
  subscribeUserQuotes,
  updateUserProfileAndContact,
  updateUserRole,
  UserPrivateContact,
  UserProfile,
  UserRole,
} from '../lib/firebase';
import type { StoredQuote } from '../types/quote';

const INACTIVITY_TIMEOUT_MS = 60 * 60 * 1000; // 60 minutes session timeout

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  privateContact: UserPrivateContact | null;
  userQuotes: StoredQuote[];
  authReady: boolean;
  profileLoading: boolean;
  isAdmin: boolean;
  isVendor: boolean;
  isContractor: boolean;
  needsOnboarding: boolean;
  sessionTimeoutNotice: string | null;
  clearSessionTimeoutNotice: () => void;
  signInWithGoogle: () => Promise<User>;
  completeSignupProfile: (input: {
    role: UserRole;
    displayName: string;
    businessName?: string;
    county: string;
    whatsappPhone: string;
    email?: string;
  }) => Promise<void>;
  saveProfileChanges: (input: {
    role?: UserRole;
    displayName: string;
    businessName?: string;
    county: string;
    whatsappPhone: string;
    email: string;
  }) => Promise<void>;
  switchUserRole: (role: UserRole) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateContact, setPrivateContact] = useState<UserPrivateContact | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [userQuotes, setUserQuotes] = useState<StoredQuote[]>([]);
  const [sessionTimeoutNotice, setSessionTimeoutNotice] = useState<string | null>(null);
  const lastActivityRef = useRef<number>(Date.now());

  const clearSessionTimeoutNotice = useCallback(() => {
    setSessionTimeoutNotice(null);
  }, []);

  // 60-Minute Inactivity Session Watchdog
  useEffect(() => {
    if (!user) return;

    lastActivityRef.current = Date.now();
    let lastRecord = Date.now();

    const handleUserActivity = () => {
      const now = Date.now();
      // Throttle activity record updates to once every 10 seconds
      if (now - lastRecord > 10000) {
        lastRecord = now;
        lastActivityRef.current = now;
      }
    };

    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach((evt) => window.addEventListener(evt, handleUserActivity, { passive: true }));

    const checkInterval = window.setInterval(() => {
      const now = Date.now();
      if (now - lastActivityRef.current >= INACTIVITY_TIMEOUT_MS) {
        void signOutAccount().then(() => {
          setSessionTimeoutNotice(
            '🔒 Your session expired after 60 minutes of inactivity to protect your account. Please sign in again.'
          );
        });
      }
    }, 15000);

    return () => {
      events.forEach((evt) => window.removeEventListener(evt, handleUserActivity));
      window.clearInterval(checkInterval);
    };
  }, [user]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setPrivateContact(null);
        setUserQuotes([]);
        setProfileLoading(false);
      } else {
        setProfileLoading(true);
      }
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    const unsubProfile = subscribeUserProfile(
      user.uid,
      (nextProfile) => {
        setProfile(nextProfile);
        setProfileLoading(false);
      },
      () => {
        setProfile(null);
        setProfileLoading(false);
      }
    );

    const unsubContact = subscribeUserPrivateContact(user.uid, (nextContact) => {
      setPrivateContact(nextContact);
    });

    const unsubQuotes = subscribeUserQuotes(user.uid, (nextQuotes) => {
      setUserQuotes(nextQuotes);
    });

    return () => {
      unsubProfile();
      unsubContact();
      unsubQuotes();
    };
  }, [authReady, user]);

  const signInWithGoogle = useCallback(async () => {
    return signInWithGoogleAccount();
  }, []);

  const completeSignupProfile = useCallback(
    async (input: {
      role: UserRole;
      displayName: string;
      businessName?: string;
      county: string;
      whatsappPhone: string;
      email?: string;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in with Google first.');
      }
      await createUserProfileAndContact({
        uid: currentUser.uid,
        role: input.role,
        displayName: input.displayName,
        businessName: input.businessName,
        county: input.county,
        email: input.email?.trim() || currentUser.email || '',
        whatsappPhone: input.whatsappPhone,
      });
    },
    []
  );

  const saveProfileChanges = useCallback(
    async (input: {
      role?: UserRole;
      displayName: string;
      businessName?: string;
      county: string;
      whatsappPhone: string;
      email: string;
    }) => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in first.');
      }
      await updateUserProfileAndContact({
        uid: currentUser.uid,
        role: input.role,
        displayName: input.displayName,
        businessName: input.businessName,
        county: input.county,
        email: input.email,
        whatsappPhone: input.whatsappPhone,
      });
    },
    []
  );

  const switchUserRole = useCallback(async (role: UserRole) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error('Please sign in first.');
    }
    setProfile((prev) => (prev ? { ...prev, role } : prev));
    await updateUserRole(currentUser.uid, role);
  }, []);

  const signOut = useCallback(async () => {
    await signOutAccount();
  }, []);

  const isAdmin = useMemo(
    () => Boolean(user?.emailVerified && user.email?.toLowerCase() === ADMIN_EMAIL),
    [user]
  );

  const isVendor = useMemo(
    () => Boolean(profile?.role === 'vendor' || isAdmin),
    [profile?.role, isAdmin]
  );

  const isContractor = useMemo(
    () => Boolean(profile?.role === 'contractor' || isAdmin),
    [profile?.role, isAdmin]
  );

  const needsOnboarding = useMemo(
    () => Boolean(authReady && user && !profileLoading && !profile),
    [authReady, user, profileLoading, profile]
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      privateContact,
      userQuotes,
      authReady,
      profileLoading,
      isAdmin,
      isVendor,
      isContractor,
      needsOnboarding,
      sessionTimeoutNotice,
      clearSessionTimeoutNotice,
      signInWithGoogle,
      completeSignupProfile,
      saveProfileChanges,
      switchUserRole,
      signOut,
    }),
    [
      user,
      profile,
      privateContact,
      userQuotes,
      authReady,
      profileLoading,
      isAdmin,
      isVendor,
      isContractor,
      needsOnboarding,
      sessionTimeoutNotice,
      clearSessionTimeoutNotice,
      signInWithGoogle,
      completeSignupProfile,
      saveProfileChanges,
      switchUserRole,
      signOut,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
