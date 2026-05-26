/**
 * Root layout — wraps the entire app in:
 *   - SafeAreaProvider
 *   - GestureHandlerRootView (required for Reanimated gestures)
 *   - QueryClientProvider
 *   - StatusBar
 *
 * Hosts the auth bootstrap that hydrates Supabase session into the store.
 */
import { QueryClientProvider } from '@tanstack/react-query';
import * as SplashScreen from 'expo-splash-screen';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useAuthBootstrap } from '@/hooks/useAuth';
import { queryClient } from '@/services/queryClient';
import { useAuthStore } from '@/stores/authStore';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function RouteGuard() {
  useAuthBootstrap();
  const initialized = useAuthStore((s) => s.initialized);
  const session = useAuthStore((s) => s.session);
  const profile = useAuthStore((s) => s.profile);

  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!initialized) return;
    SplashScreen.hideAsync().catch(() => undefined);

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboarding = segments[0] === '(onboarding)';

    if (!session && !inAuthGroup) {
      router.replace('/(auth)/welcome');
      return;
    }
    if (session && profile && !profile.onboarded && !inOnboarding) {
      router.replace('/(onboarding)');
      return;
    }
    if (session && profile?.onboarded && (inAuthGroup || inOnboarding)) {
      router.replace('/(tabs)');
    }
  }, [initialized, session, profile, segments, router]);

  return null;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <RouteGuard />
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="(auth)" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="(tabs)" />
          </Stack>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
