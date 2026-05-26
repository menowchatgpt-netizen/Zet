import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { GradientButton, ScreenContainer } from '@/components/ui';
import { gradients, palette, spacing, typography } from '@/constants/theme';
import { auth } from '@/services/supabase';

export default function Welcome() {
  const router = useRouter();
  const [loading, setLoading] = useState<'google' | null>(null);

  const handleGoogle = async () => {
    try {
      setLoading('google');
      await auth.signInWithGoogle();
    } catch (err) {
      Alert.alert('Sign in failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setLoading(null);
    }
  };

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Animated.View entering={FadeInUp.duration(700).springify()} style={styles.hero}>
          <LinearGradient
            colors={gradients.brand as unknown as readonly [string, string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.logo}
          >
            <Ionicons name="sparkles" size={36} color="#fff" />
          </LinearGradient>
          <Text style={styles.brand}>Zet</Text>
          <Text style={styles.title}>Train smarter.{'\n'}Powered by AI.</Text>
          <Text style={styles.subtitle}>
            Personal coaching that adapts to your body, your equipment, and your goals — every
            single day.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(180).duration(700)} style={styles.actions}>
          <GradientButton
            label="Continue with Google"
            onPress={handleGoogle}
            loading={loading === 'google'}
            icon={<Ionicons name="logo-google" size={18} color="#fff" />}
          />
          <GradientButton
            label="Continue with Email"
            variant="ghost"
            onPress={() => router.push('/(auth)/sign-in')}
            icon={<Ionicons name="mail-outline" size={18} color={palette.text} />}
          />
          <Text style={styles.legal}>
            By continuing you agree to our Terms of Service and Privacy Policy.
          </Text>
        </Animated.View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing['4xl'],
    paddingBottom: spacing.xl,
    justifyContent: 'space-between',
  },
  hero: { alignItems: 'flex-start', gap: spacing.lg, marginTop: spacing['3xl'] },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#7C5CFF',
    shadowOpacity: 0.6,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
  },
  brand: {
    color: palette.text,
    fontSize: typography.size.h2,
    fontWeight: typography.weight.black,
    letterSpacing: typography.tracking.tight,
  },
  title: {
    color: palette.text,
    fontSize: typography.size.hero,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
    lineHeight: 50,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.callout,
    lineHeight: 24,
    maxWidth: 320,
  },
  actions: { gap: spacing.md },
  legal: {
    textAlign: 'center',
    color: palette.textDim,
    fontSize: typography.size.small,
    marginTop: spacing.sm,
    lineHeight: 18,
  },
});
