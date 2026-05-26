/**
 * Shared React Query client — generous staleTime so screens feel instant
 * on revisit, with explicit invalidation on mutations.
 */
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 1000 * 60 * 5, // 5 min — feels "instant" on tab returns
      gcTime: 1000 * 60 * 30,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  exercises: (params?: unknown) => ['exercises', params] as const,
  exercise: (id: string) => ['exercise', id] as const,
  workoutHistory: (userId: string) => ['workout_history', userId] as const,
  completedWorkouts: (userId: string) => ['completed_workouts', userId] as const,
  bodyProgress: (userId: string) => ['body_progress', userId] as const,
  recovery: (userId: string) => ['recovery', userId] as const,
  chatSessions: (userId: string) => ['chat_sessions', userId] as const,
  chatSession: (sessionId: string) => ['chat_session', sessionId] as const,
};
