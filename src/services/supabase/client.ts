/**
 * Supabase client — uses Expo SecureStore for session persistence
 * (encrypted on iOS Keychain / Android Keystore). On web we fall back
 * to localStorage via the default adapter.
 */
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { env } from '@/config/env';
import type { Database } from '@/types/database';

/**
 * SecureStore has a 2KB per-key limit. Supabase tokens can exceed that
 * (especially with refresh tokens), so we shard. For most users they fit
 * in one chunk; this is a safety net.
 */
const SecureChunkedStore = {
  async getItem(key: string): Promise<string | null> {
    try {
      const head = await SecureStore.getItemAsync(key);
      if (!head) return null;
      // Detect sharded format
      if (!head.startsWith('CHUNKED::')) return head;
      const count = parseInt(head.slice('CHUNKED::'.length), 10);
      const parts: string[] = [];
      for (let i = 0; i < count; i++) {
        const part = await SecureStore.getItemAsync(`${key}.${i}`);
        if (part === null) return null;
        parts.push(part);
      }
      return parts.join('');
    } catch {
      return null;
    }
  },
  async setItem(key: string, value: string): Promise<void> {
    const MAX = 1800;
    if (value.length <= MAX) {
      await SecureStore.setItemAsync(key, value);
      return;
    }
    const chunks: string[] = [];
    for (let i = 0; i < value.length; i += MAX) chunks.push(value.slice(i, i + MAX));
    await SecureStore.setItemAsync(key, `CHUNKED::${chunks.length}`);
    await Promise.all(
      chunks.map((c, i) => SecureStore.setItemAsync(`${key}.${i}`, c)),
    );
  },
  async removeItem(key: string): Promise<void> {
    await SecureStore.deleteItemAsync(key).catch(() => undefined);
    // best-effort cleanup of shards
    for (let i = 0; i < 10; i++) {
      await SecureStore.deleteItemAsync(`${key}.${i}`).catch(() => undefined);
    }
  },
};

const storage = Platform.OS === 'web' ? AsyncStorage : SecureChunkedStore;

export const supabase: SupabaseClient<Database> = createClient<Database>(
  env.supabase.url || 'https://placeholder.supabase.co',
  env.supabase.anonKey || 'placeholder-anon-key',
  {
    auth: {
      storage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false, // RN doesn't have URL-based session detection
    },
  },
);
