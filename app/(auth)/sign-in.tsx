import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { GradientButton, PremiumInput, ScreenContainer } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { auth } from '@/services/supabase';

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (!email || !password) return;
    try {
      setLoading(true);
      await auth.signInWithEmail(email, password);
    } catch (err) {
      Alert.alert('Sign in failed', err instanceof Error ? err.message : 'Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.container}
      >
        <Pressable onPress={() => router.back()} style={styles.back} hitSlop={12}>
          <Ionicons name="chevron-back" size={26} color={palette.text} />
        </Pressable>

        <Animated.View entering={FadeInDown.duration(360)} style={styles.body}>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to continue your journey.</Text>

          <View style={{ gap: spacing.lg, marginTop: spacing['2xl'] }}>
            <PremiumInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
            <PremiumInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
            />
          </View>

          <View style={styles.actions}>
            <GradientButton label="Sign in" onPress={handleSignIn} loading={loading} />
            <Pressable onPress={() => router.push('/(auth)/sign-up')} hitSlop={12}>
              <Text style={styles.altLink}>
                New here? <Text style={styles.altLinkAccent}>Create an account</Text>
              </Text>
            </Pressable>
          </View>
        </Animated.View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: spacing.xl, paddingTop: spacing.lg },
  back: { width: 36, height: 36, alignItems: 'flex-start', justifyContent: 'center' },
  body: { marginTop: spacing.xl, flex: 1 },
  title: {
    color: palette.text,
    fontSize: typography.size.h1,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.callout,
    marginTop: spacing.sm,
  },
  actions: { gap: spacing.lg, marginTop: spacing['3xl'] },
  altLink: {
    textAlign: 'center',
    color: palette.textMuted,
    fontSize: typography.size.small,
  },
  altLinkAccent: {
    color: palette.brand2,
    fontWeight: typography.weight.semibold,
  },
});
