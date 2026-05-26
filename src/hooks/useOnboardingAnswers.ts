/** Loads onboarding answers from Supabase, cached via React Query. */
import { useQuery } from '@tanstack/react-query';

import { profiles } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';

export function useOnboardingAnswers() {
  const userId = useAuthStore((s) => s.user?.id);

  return useQuery({
    enabled: !!userId,
    queryKey: ['onboarding_answers', userId],
    queryFn: () => (userId ? profiles.getOnboarding(userId) : Promise.resolve(null)),
    staleTime: 1000 * 60 * 30,
  });
}
