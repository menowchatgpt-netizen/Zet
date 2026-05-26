/**
 * ScreenContainer — every screen's root.
 * - Hero gradient backdrop
 * - Safe area insets respected
 * - Soft top/bottom fade for premium feel
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { gradients, palette } from '@/constants/theme';

interface Props {
  children: ReactNode;
  /** Override safe-area edges; default ['top','bottom']. */
  edges?: Edge[];
  /** Disable the gradient backdrop (e.g. for full-bleed photo screens). */
  flat?: boolean;
}

export function ScreenContainer({ children, edges = ['top', 'bottom'], flat = false }: Props) {
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      {!flat && (
        <LinearGradient
          colors={gradients.hero as unknown as readonly [string, string, string]}
          style={StyleSheet.absoluteFillObject}
          start={{ x: 0.1, y: 0 }}
          end={{ x: 0.9, y: 1 }}
        />
      )}
      <SafeAreaView edges={edges} style={styles.safe}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.bg0 },
  safe: { flex: 1 },
});
