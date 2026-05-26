/**
 * AI Chat — the most important screen.
 * Streams responses from Gemini; persists every turn to ai_chat_history.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { FlashList } from '@shopify/flash-list';
import Animated, { FadeIn } from 'react-native-reanimated';

import { ChatBubble } from '@/components/chat/ChatBubble';
import { ChatInput } from '@/components/chat/ChatInput';
import { TypingIndicator } from '@/components/chat/TypingIndicator';
import { ScreenContainer } from '@/components/ui';
import { palette, spacing, typography } from '@/constants/theme';
import { useOnboardingAnswers } from '@/hooks/useOnboardingAnswers';
import { coach, SUGGESTED_PROMPTS } from '@/services/ai';
import { chat as chatService } from '@/services/supabase';
import { useAuthStore } from '@/stores/authStore';
import { useChatStore } from '@/stores/chatStore';
import type { ChatMessage } from '@/types/chat';

const newId = () =>
  // best-effort uuid for in-memory messages before persistence
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

export default function AIChat() {
  const userId = useAuthStore((s) => s.user?.id);
  const { data: answers } = useOnboardingAnswers();
  const sessionId = useChatStore((s) => s.sessionId);
  const setSession = useChatStore((s) => s.setSession);
  const messages = useChatStore((s) => s.messages);
  const appendMessage = useChatStore((s) => s.appendMessage);
  const patchLast = useChatStore((s) => s.patchLast);
  const isStreaming = useChatStore((s) => s.isStreaming);
  const setStreaming = useChatStore((s) => s.setStreaming);

  const listRef = useRef<FlashList<ChatMessage>>(null);

  // Ensure we have a session id for the user's chat history
  useEffect(() => {
    if (!sessionId) setSession(newId());
  }, [sessionId, setSession]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messages.length > 0) {
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  }, [messages.length]);

  const handleSend = async (text: string) => {
    if (!userId || !sessionId) return;

    const userMsg: ChatMessage = {
      id: newId(),
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    appendMessage(userMsg);
    chatService.append(userId, sessionId, userMsg).catch(() => undefined);

    // Placeholder for streaming AI response
    const aiMsg: ChatMessage = {
      id: newId(),
      role: 'assistant',
      content: '',
      created_at: new Date().toISOString(),
    };
    appendMessage(aiMsg);
    setStreaming(true);

    try {
      let acc = '';
      const fullText = await coach.ask({
        history: messages,
        userMessage: text,
        answers: answers ?? null,
        onToken: (chunk) => {
          acc += chunk;
          patchLast({ content: acc });
        },
      });
      patchLast({ content: fullText });
      chatService
        .append(userId, sessionId, { ...aiMsg, content: fullText })
        .catch(() => undefined);
    } catch (err) {
      patchLast({
        content:
          err instanceof Error
            ? `I couldn't reach the model just now: ${err.message}`
            : 'Something went wrong. Try again.',
      });
    } finally {
      setStreaming(false);
    }
  };

  const empty = messages.length === 0;
  const data = useMemo(() => messages, [messages]);

  return (
    <ScreenContainer>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={84}
      >
        <View style={styles.header}>
          <Text style={styles.title}>AI Coach</Text>
          <Text style={styles.subtitle}>Grounded in your profile, equipment & history.</Text>
        </View>

        {empty ? (
          <ScrollView contentContainerStyle={styles.empty}>
            <Animated.View entering={FadeIn.duration(360)} style={{ gap: spacing.md }}>
              <Text style={styles.suggestionsTitle}>Try asking…</Text>
              {SUGGESTED_PROMPTS.map((p) => (
                <Pressable
                  key={p.label}
                  onPress={() => handleSend(p.prompt)}
                  style={styles.suggestion}
                >
                  <Text style={styles.suggestionText}>{p.label}</Text>
                </Pressable>
              ))}
            </Animated.View>
          </ScrollView>
        ) : (
          <FlashList
            ref={listRef}
            data={data}
            keyExtractor={(m) => m.id}
            estimatedItemSize={80}
            contentContainerStyle={styles.list}
            renderItem={({ item, index }) => (
              <ChatBubble
                message={item}
                streaming={isStreaming && index === data.length - 1 && item.role === 'assistant'}
              />
            )}
            ListFooterComponent={isStreaming && data[data.length - 1]?.role === 'user' ? <TypingIndicator /> : null}
          />
        )}

        <ChatInput onSend={handleSend} disabled={isStreaming} />
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
  },
  title: {
    color: palette.text,
    fontSize: typography.size.h2,
    fontWeight: typography.weight.bold,
    letterSpacing: typography.tracking.tight,
  },
  subtitle: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    marginTop: 2,
  },
  list: { paddingTop: spacing.md, paddingBottom: spacing.lg },
  empty: { padding: spacing.xl, paddingTop: spacing['2xl'] },
  suggestionsTitle: {
    color: palette.textMuted,
    fontSize: typography.size.small,
    fontWeight: typography.weight.semibold,
    letterSpacing: typography.tracking.wider,
    textTransform: 'uppercase',
  },
  suggestion: {
    backgroundColor: palette.bg2,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: palette.glassStroke,
    borderRadius: 14,
    padding: spacing.lg,
  },
  suggestionText: { color: palette.text, fontSize: typography.size.body },
});
