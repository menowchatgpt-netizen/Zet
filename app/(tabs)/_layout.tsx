/**
 * Bottom tab navigator with a center, elevated AI Chat button.
 *
 * Implementation note: Expo Router's <Tabs> takes a `tabBar` prop where we
 * render the entire tab bar ourselves. This gives us pixel-level control
 * over the floating AI button.
 */
import { Ionicons } from '@expo/vector-icons';
import { Tabs, type TabsProps } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AIChatButton } from '@/components/navigation/AIChatButton';
import { palette, spacing, typography } from '@/constants/theme';
import { haptic } from '@/utils/haptics';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { focused: IoniconName; unfocused: IoniconName; label: string }> = {
  index: { focused: 'home', unfocused: 'home-outline', label: 'Home' },
  workouts: { focused: 'barbell', unfocused: 'barbell-outline', label: 'Workouts' },
  'ai-chat': { focused: 'sparkles', unfocused: 'sparkles-outline', label: 'AI' },
  progress: { focused: 'trending-up', unfocused: 'trending-up-outline', label: 'Progress' },
  profile: { focused: 'person-circle', unfocused: 'person-circle-outline', label: 'Profile' },
};

const CustomTabBar: NonNullable<TabsProps['tabBar']> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      <View style={styles.barInner}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const meta = TAB_ICONS[route.name] ?? null;

          const onPress = () => {
            haptic.tap();
            const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          // Render the elevated AI button in place of the middle tab
          if (route.name === 'ai-chat') {
            return (
              <View key={route.key} style={styles.tab}>
                <AIChatButton focused={focused} onPress={onPress} />
              </View>
            );
          }

          if (!meta) return null;

          return (
            <Pressable key={route.key} onPress={onPress} style={styles.tab} hitSlop={8}>
              <Ionicons
                name={focused ? meta.focused : meta.unfocused}
                size={24}
                color={focused ? palette.brand2 : palette.textMuted}
              />
              <Text style={[styles.label, focused && styles.labelFocused]}>{meta.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={CustomTabBar}
    >
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="workouts" options={{ title: 'Workouts' }} />
      <Tabs.Screen name="ai-chat" options={{ title: 'AI' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: palette.bg0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: palette.glassStroke,
  },
  barInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minHeight: 56,
  },
  label: {
    fontSize: typography.size.caption,
    fontWeight: typography.weight.medium,
    color: palette.textMuted,
    letterSpacing: typography.tracking.wide,
  },
  labelFocused: {
    color: palette.brand2,
  },
});
