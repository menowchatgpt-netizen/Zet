/**
 * Auth store — holds Supabase session + profile.
 * Hydrated from supabase.auth.onAuthStateChange in app/_layout.tsx.
 */
import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import type { UserProfile } from '@/types/user';

interface AuthState {
  initialized: boolean;
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;

  setSession: (s: Session | null) => void;
  setProfile: (p: UserProfile | null) => void;
  setInitialized: (v: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  initialized: false,
  session: null,
  user: null,
  profile: null,

  setSession: (session) => set({ session, user: session?.user ?? null }),
  setProfile: (profile) => set({ profile }),
  setInitialized: (initialized) => set({ initialized }),
  reset: () => set({ session: null, user: null, profile: null }),
}));
