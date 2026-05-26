import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated';

import { GradientButton, ScreenContainer } from '@/components/ui';
import { gradients, palette, spacing, typography } from '@/constants/theme';

export default function OnboardingIntro() {
  const router = useRouter();

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <Animated.View entering={FadeInUp.duration(700).springify()} style={styles.hero}>
          <LinearGradient
            colors={gradients.brand as unknown as readonly [string, string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.icon}
          >
            <Ionicons name="sparkles" size={32} color="#fff" />
          </LinearGradient>

          <Text style={styles.title}>Let's build{'\n'}your blueprint.</Text>
          <Text style={styles.subtitle}>
            13 quick questions. Your AI coach uses every one to design workouts that match your
            body, your gear, and your goals.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeIn.delay(220).duration(600)} style={styles.bullets}>
          {[
            { icon: 'shield-checkmark', text: 'Injury-aware, never reckless' },
            { icon: 'options', text: 'Adapts to your equipment' },
            { icon: 'flash', text: 'Generates new programs in seconds' },
          ].map((b) => (
            <View key={b.text} style={styles.bullet}>
              <Ionicons name={b.icon as never} size={18} color={palette.brand2} />
              <Text style={styles.bulletText}>{b.text}</Text>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(280).duration(700)}>
          <GradientButton label="Begin" onPress={() => router.push('/(onboarding)/gender')} />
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
  hero: { gap: spacing.lg, marginTop: spacing['2xl'] },
  icon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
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
    maxWidth: 340,
  },
  bullets: { gap: spacing.md },
  bullet: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bulletText: { color: palette.text, fontSize: typography.size.body },
});
