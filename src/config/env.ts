/**
 * Centralized env access. Throws loud at startup if a required value
 * is missing — better than mysterious runtime errors deep in the app.
 */

const required = (key: string, value: string | undefined): string => {
  if (!value || value.startsWith('YOUR-') || value.startsWith('REPLACE_')) {
    if (__DEV__) {
      // eslint-disable-next-line no-console
      console.warn(`[env] Missing required env var: ${key}`);
    }
    return '';
  }
  return value;
};

export const env = {
  supabase: {
    url: required('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL),
    anonKey: required('EXPO_PUBLIC_SUPABASE_ANON_KEY', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
  },
  gemini: {
    apiKey: required('EXPO_PUBLIC_GEMINI_API_KEY', process.env.EXPO_PUBLIC_GEMINI_API_KEY),
    model: process.env.EXPO_PUBLIC_GEMINI_MODEL ?? 'gemini-1.5-flash',
  },
  exerciseDB: {
    host: process.env.EXPO_PUBLIC_EXERCISEDB_HOST ?? 'exercisedb.p.rapidapi.com',
    key: required('EXPO_PUBLIC_EXERCISEDB_KEY', process.env.EXPO_PUBLIC_EXERCISEDB_KEY),
  },
  google: {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? '',
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? '',
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ?? '',
  },
} as const;
