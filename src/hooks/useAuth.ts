/**
 * Single source of truth for the current auth state.
 * Mounted once in app/_layout.tsx — subscribes to Supabase auth changes
 * and syncs the Zustand store.
 */
import { useEffect } from 'react';

import { profiles } from '@/services/supabase';
import { supabase } from '@/services/supabase/client';
import { useAuthStore } from '@/stores/authStore';

export function useAuthBootstrap() {
  const setSession = useAuthStore((s) => s.setSession);
  const setProfile = useAuthStore((s) => s.setProfile);
  const setInitialized = useAuthStore((s) => s.setInitialized);

  useEffect(() => {
    let active = true;

    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;
      setSession(data.session);
      if (data.session?.user) {
        try {
          const profile = await profiles.getById(data.session.user.id);
          if (active) setProfile(profile);
        } catch {
          // ignore — user can still continue, profile may be created by trigger
        }
      }
      setInitialized(true);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        try {
          const profile = await profiles.getById(session.user.id);
          setProfile(profile);
        } catch {
          setProfile(null);
        }
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, [setInitialized, setProfile, setSession]);
}

export function useAuth() {
  return useAuthStore();
}
