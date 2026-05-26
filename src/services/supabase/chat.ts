/** AI chat history persistence. */
import type { ChatMessage } from '@/types/chat';
import { supabase } from './client';

export const chat = {
  async loadSession(sessionId: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('ai_chat_history')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      role: row.role,
      content: row.content,
      created_at: row.created_at,
      payload: (row.payload as Record<string, unknown> | null) ?? undefined,
    }));
  },

  async append(
    userId: string,
    sessionId: string,
    message: Omit<ChatMessage, 'id' | 'created_at'>,
  ): Promise<ChatMessage> {
    const { data, error } = await supabase
      .from('ai_chat_history')
      .insert({
        user_id: userId,
        session_id: sessionId,
        role: message.role,
        content: message.content,
        payload: message.payload ?? null,
      })
      .select('*')
      .single();
    if (error) throw error;
    return {
      id: data.id,
      role: data.role,
      content: data.content,
      created_at: data.created_at,
      payload: (data.payload as Record<string, unknown> | null) ?? undefined,
    };
  },

  async listRecentSessions(
    userId: string,
    limit = 20,
  ): Promise<{ session_id: string; last: string; preview: string }[]> {
    const { data, error } = await supabase
      .from('ai_chat_history')
      .select('session_id, created_at, content')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit * 8);
    if (error) throw error;

    const seen = new Map<string, { session_id: string; last: string; preview: string }>();
    for (const row of data ?? []) {
      if (seen.has(row.session_id)) continue;
      seen.set(row.session_id, {
        session_id: row.session_id,
        last: row.created_at,
        preview: row.content.slice(0, 80),
      });
      if (seen.size >= limit) break;
    }
    return Array.from(seen.values());
  },
};
