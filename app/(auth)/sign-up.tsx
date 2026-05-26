import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { GradientButton, PremiumInput, ScreenContainer } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { auth } from '@/services/supabase';

export default function SignUp() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || password.length < 8) {
      Alert.alert('Almost there', 'Password must be at least 8 characters.');
      return;
    }
    try {
      setLoading(true);
      await auth.signUpWithEmail(email, password, name);
      Alert.alert('Check your email', 'We sent you a confirmation link.');
    } catch (err) {
      Alert.alert('Sign up failed', err instanceof Error ? err.message : 'Try again.');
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
          <Text style={styles.title}>Create account</Text>
          <Text style={styles.subtitle}>Start your AI-coached fitness journey.</Text>

          <View style={{ gap: spacing.lg, marginTop: spacing['2xl'] }}>
            <PremiumInput label="Name" value={name} onChangeText={setName} autoCapitalize="words" />
            <PremiumInput
              label="Email"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <PremiumInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={styles.actions}>
            <GradientButton label="Create account" onPress={submit} loading={loading} />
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
  subtitle: { color: palette.textMuted, fontSize: typography.size.callout, marginTop: spacing.sm },
  actions: { marginTop: spacing['3xl'] },
});
