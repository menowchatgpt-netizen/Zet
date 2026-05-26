/** Profile tab — user info, settings, sign out. */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { GlassCard, ScreenContainer, SectionHeader } from '@/components/ui';
import { gradients, palette, spacing, typography } from '@/constants/theme';
import { auth } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import { initialsFrom } from '@/utils/formatters';

export default function ProfileTab() {
  const profile = useAuthStore((s) => s.profile);

  const onSignOut = () =>
    Alert.alert('Sign out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => auth.signOut() },
    ]);

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <LinearGradient
            colors={gradients.brand as unknown as readonly [string, string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatar}
          >
            <Text style={styles.avatarText}>{initialsFrom(profile?.full_name)}</Text>
          </LinearGradient>
          <Text style={styles.name}>{profile?.full_name ?? 'Athlete'}</Text>
          <Text style={styles.email}>{profile?.email ?? ''}</Text>
        </View>

        <SectionHeader title="Account" />
        <GlassCard>
          <Row icon="person-circle-outline" label="Edit profile" />
          <Divider />
          <Row icon="options-outline" label="Onboarding answers" />
          <Divider />
          <Row icon="card-outline" label="Subscription" rightLabel="Free" />
        </GlassCard>

        <SectionHeader title="Preferences" />
        <GlassCard>
          <Row icon="notifications-outline" label="Notifications" />
          <Divider />
          <Row icon="shield-checkmark-outline" label="Privacy" />
          <Divider />
          <Row icon="help-circle-outline" label="Help & support" />
        </GlassCard>

        <View style={{ marginTop: spacing.xl }}>
          <Pressable onPress={onSignOut} style={styles.signOut}>
            <Ionicons name="log-out-outline" size={20} color={palette.danger} />
            <Text style={styles.signOutText}>Sign out</Text>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function Row({
  icon,
  label,
  rightLabel,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  rightLabel?: string;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Ionicons name={icon} size={20} color={palette.textMuted} />
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {rightLabel ? <Text style={styles.rowRightLabel}>{rightLabel}</Text> : null}
        <Ionicons name="chevron-forward" size={18} color={palette.textDim} />
      </View>
    </Pressable>
  );
}

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: 120 },
  header: { alignItems: 'center', gap: spacing.sm, marginBottom: spacing.lg },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#fff',
    fontSize: typography.size.h3,
    fontWeight: typography.weight.bold,
  },
  name: {
    color: palette.text,
    fontSize: typography.size.h3,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  email: { color: palette.textMuted, fontSize: typography.size.small },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: 14,
    gap: spacing.md,
  },
  rowLabel: { color: palette.text, fontSize: typography.size.body, flex: 1 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  rowRightLabel: { color: palette.brand2, fontSize: typography.size.small },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: palette.glassStroke, marginLeft: spacing['3xl'] },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255, 92, 122, 0.3)',
  },
  signOutText: {
    color: palette.danger,
    fontSize: typography.size.body,
    fontWeight: typography.weight.semibold,
  },
});
