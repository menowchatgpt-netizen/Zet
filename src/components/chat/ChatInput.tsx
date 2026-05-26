/** ChatInput — sticky composer with circular send button. */
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { gradients, palette, radius, shadow, spacing, typography } from '@/constants/theme';
import { haptic } from '@/utils/haptics';

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [text, setText] = useState('');

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    haptic.medium();
    setText('');
    onSend(trimmed);
  };

  const canSend = text.trim().length > 0 && !disabled;

  return (
    <View style={styles.wrap}>
      <View style={styles.inputBox}>
        <TextInput
          value={text}
          onChangeText={setText}
          placeholder="Ask your AI coach…"
          placeholderTextColor={palette.textDim}
          style={styles.input}
          multiline
          maxLength={1000}
          selectionColor={palette.brand}
        />
      </View>
      <Pressable
        onPress={handleSend}
        disabled={!canSend}
        style={[styles.send, !canSend && styles.sendDisabled]}
      >
        <LinearGradient
          colors={gradients.brand as unknown as readonly [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFillObject}
        />
        <Ionicons name="arrow-up" size={20} color="#fff" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  inputBox: {
    flex: 1,
    minHeight: 48,
    maxHeight: 140,
    backgroundColor: palette.bg2,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.glassStroke,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    justifyContent: 'center',
  },
  input: {
    color: palette.text,
    fontSize: typography.size.body,
    lineHeight: 20,
  },
  send: {
    width: 48,
    height: 48,
    borderRadius: 24,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.glow,
  },
  sendDisabled: { opacity: 0.5 },
});
