/** ChatBubble — premium asymmetric speech bubble. */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';

import { gradients, palette, radius, spacing, typography } from '@/constants/theme';
import type { ChatMessage } from '@/types/chat';

interface Props {
  message: ChatMessage;
  /** Subtly fades the bubble while assistant is streaming */
  streaming?: boolean;
}

export function ChatBubble({ message, streaming }: Props) {
  const isUser = message.role === 'user';

  return (
    <Animated.View
      entering={FadeInUp.duration(220).springify().damping(18)}
      style={[styles.row, isUser ? styles.rowRight : styles.rowLeft]}
    >
      {isUser ? (
        <LinearGradient
          colors={gradients.brand as unknown as readonly [string, string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.bubble, styles.userBubble]}
        >
          <Text style={styles.userText}>{message.content}</Text>
        </LinearGradient>
      ) : (
        <View style={[styles.bubble, styles.aiBubble, streaming && styles.streaming]}>
          <Text style={styles.aiText}>{message.content}</Text>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.lg,
    marginVertical: spacing.xs,
  },
  rowLeft: { justifyContent: 'flex-start' },
  rowRight: { justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
  },
  userBubble: {
    borderBottomRightRadius: radius.xs,
  },
  aiBubble: {
    backgroundColor: palette.bg2,
    borderBottomLeftRadius: radius.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.glassStroke,
  },
  streaming: { opacity: 0.85 },
  userText: {
    color: '#ffffff',
    fontSize: typography.size.body,
    fontWeight: typography.weight.medium,
    lineHeight: 22,
  },
  aiText: {
    color: palette.text,
    fontSize: typography.size.body,
    lineHeight: 22,
  },
});
