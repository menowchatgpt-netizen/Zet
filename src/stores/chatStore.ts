/**
 * AI chat store — current session + streaming buffer.
 * Persistent history lives in Supabase (`ai_chat_history`).
 */
import { create } from 'zustand';

import type { ChatMessage } from '@/types/chat';

interface ChatState {
  sessionId: string | null;
  messages: ChatMessage[];
  isStreaming: boolean;

  setSession: (id: string) => void;
  setMessages: (msgs: ChatMessage[]) => void;
  appendMessage: (msg: ChatMessage) => void;
  patchLast: (patch: Partial<ChatMessage>) => void;
  setStreaming: (v: boolean) => void;
  reset: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  sessionId: null,
  messages: [],
  isStreaming: false,

  setSession: (sessionId) => set({ sessionId }),
  setMessages: (messages) => set({ messages }),
  appendMessage: (msg) => set((s) => ({ messages: [...s.messages, msg] })),
  patchLast: (patch) =>
    set((s) => {
      if (s.messages.length === 0) return s;
      const messages = s.messages.slice();
      const last = messages[messages.length - 1];
      if (!last) return s;
      messages[messages.length - 1] = { ...last, ...patch };
      return { messages };
    }),
  setStreaming: (isStreaming) => set({ isStreaming }),
  reset: () => set({ sessionId: null, messages: [], isStreaming: false }),
}));
