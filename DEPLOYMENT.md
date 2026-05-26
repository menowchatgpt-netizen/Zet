# Deployment guide

End-to-end steps to ship Zet to TestFlight + Google Play.

---

## 1. Supabase

1. Create a project at <https://supabase.com>.
2. **SQL editor → New query**: paste `supabase/schema.sql`, run.
3. **SQL editor → New query**: paste `supabase/policies.sql`, run.
4. **Authentication → Providers → Email**: enable, turn on "Confirm email".
5. **Authentication → Providers → Google**:
   - Add the Google **Client ID** (web) and **Client Secret** from step 2 below.
   - Save.
6. **Authentication → URL Configuration**:
   - Site URL: `zet://`
   - Additional redirect URLs: `zet://auth/callback`, `https://auth.expo.io/@<your-org>/zet`
7. Copy `Project URL` and `anon public` key into `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=...
   EXPO_PUBLIC_SUPABASE_ANON_KEY=...
   ```

---

## 2. Google OAuth

1. Go to <https://console.cloud.google.com/apis/credentials>.
2. Create a new OAuth 2.0 Client ID for each:
   - **Web application** (used by Supabase + Expo proxy)
     - Authorized redirect URIs:
       - `https://<your-supabase-project>.supabase.co/auth/v1/callback`
       - `https://auth.expo.io/@<your-org>/zet`
   - **iOS** (bundle ID `com.zet.app`)
   - **Android** (package `com.zet.app`, SHA-1 from EAS or local keystore)
3. Drop them into `.env`:
   ```
   EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=...
   EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=...
   EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=...
   ```

---

## 3. Gemini

1. Get a free key at <https://aistudio.google.com/app/apikey>.
2. Add to `.env`:
   ```
   EXPO_PUBLIC_GEMINI_API_KEY=...
   EXPO_PUBLIC_GEMINI_MODEL=gemini-1.5-flash
   ```
3. Free tier currently allows ~15 RPM — comfortably covers personal use.
   For production, upgrade in Google Cloud Console.

> ⚠️ **Public env vars are bundled into the app.** For real production,
> proxy Gemini calls through a small Supabase Edge Function and keep the
> key server-side. The `gemini.ts` module is structured to be swapped to
> `fetch('/api/ai/chat', …)` with no other changes.

---

## 4. ExerciseDB

1. Subscribe (free tier) at
   <https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb>.
2. Copy the `X-RapidAPI-Key` into `.env` as `EXPO_PUBLIC_EXERCISEDB_KEY`.

---

## 5. Build & ship

```bash
npm install -g eas-cli
eas login
eas init           # sets eas.projectId in app.json

# iOS
eas build --platform ios --profile production
eas submit --platform ios

# Android
eas build --platform android --profile production
eas submit --platform android
```

### App store metadata

- Privacy: Zet stores user-provided fitness profile and workout history in
  Supabase (encrypted in transit, RLS-locked per user).
- Categories: Health & Fitness, Lifestyle.
- Required screenshots: capture from a recent build using
  `xcrun simctl io booted recordVideo` then export frames.

---

## 6. Post-launch

- **Monitoring**: drop in Sentry via `npx expo install @sentry/react-native`.
- **Push**: `expo-notifications` is already configured. Wire up token
  registration after onboarding completes.
- **Subscriptions**: hook RevenueCat to the `subscriptions` table via
  Supabase webhooks.
- **Analytics**: add PostHog or Mixpanel — funnel onboarding steps to
  spot drop-off.
