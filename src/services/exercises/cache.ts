/**
 * Two-layer cache for ExerciseDB:
 *   1. Hot in-memory map (instant on subsequent calls within a session)
 *   2. AsyncStorage with TTL (survives app restarts; rate-limit friendly)
 *
 * Why bother? ExerciseDB free tier has request quotas. Caching the
 * full body-part list once gives us local search/filter for free.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';

const memory = new Map<string, { value: unknown; expires: number }>();
const KEY_PREFIX = 'zet.exdb.v1.';

interface Wrapped<T> {
  v: T;
  e: number; // expires-at ms
}

export async function cacheGet<T>(key: string): Promise<T | null> {
  const now = Date.now();
  const hit = memory.get(key);
  if (hit && hit.expires > now) return hit.value as T;

  try {
    const raw = await AsyncStorage.getItem(KEY_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Wrapped<T>;
    if (parsed.e <= now) {
      await AsyncStorage.removeItem(KEY_PREFIX + key);
      return null;
    }
    memory.set(key, { value: parsed.v, expires: parsed.e });
    return parsed.v;
  } catch {
    return null;
  }
}

export async function cacheSet<T>(key: string, value: T, ttlMs: number): Promise<void> {
  const expires = Date.now() + ttlMs;
  memory.set(key, { value, expires });
  try {
    const wrapped: Wrapped<T> = { v: value, e: expires };
    await AsyncStorage.setItem(KEY_PREFIX + key, JSON.stringify(wrapped));
  } catch {
    // disk cache is best-effort
  }
}

export const CACHE_TTL = {
  short: 1000 * 60 * 10, // 10 min
  medium: 1000 * 60 * 60 * 6, // 6h
  long: 1000 * 60 * 60 * 24 * 7, // 7d (exercise list rarely changes)
} as const;
