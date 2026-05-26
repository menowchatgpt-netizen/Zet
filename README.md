# Zet — AI Fitness, premium edition

A production-grade scaffold for an AI-powered fitness coach app.

> Built like a real startup: typed end-to-end, grounded AI that doesn't hallucinate exercises,
> RLS-locked Supabase backend, glass-morphic dark UI with Reanimated-driven micro-interactions.

## Stack

| Layer       | Choice                                                                 |
|-------------|-------------------------------------------------------------------------|
| App         | Expo SDK 51, React Native 0.74, TypeScript (strict)                    |
| Routing     | Expo Router 3 (file-based, typed routes)                               |
| State       | Zustand (auth / onboarding / chat / workout) + React Query (server)    |
| UI          | Reanimated 3, expo-linear-gradient, expo-blur, FlashList, expo-haptics |
| Auth        | Supabase Auth (email + Google id_token via expo-auth-session)          |
| DB          | Supabase Postgres + RLS                                                |
| AI          | Google Gemini (`gemini-1.5-flash`, free tier)                          |
| Exercises   | ExerciseDB (RapidAPI, free tier) — cached locally for 7 days           |

## Folder layout

```
Zet/
├─ app/                    Expo Router screens
│  ├─ _layout.tsx          Root providers + RouteGuard
│  ├─ index.tsx            Splash redirect
│  ├─ (auth)/              welcome / sign-in / sign-up
│  ├─ (onboarding)/        13-step intake + review
│  └─ (tabs)/              Home / Workouts / AI Chat / Progress / Profile
├─ src/
│  ├─ components/
│  │  ├─ ui/               GlassCard, GradientButton, Pill, ProgressBar, ScreenContainer, …
│  │  ├─ chat/             ChatBubble, ChatInput, TypingIndicator
│  │  ├─ home/             StreakCard, DailyWorkoutCard
│  │  ├─ navigation/       AIChatButton (elevated tab button)
│  │  └─ onboarding/       StepShell
│  ├─ config/              env access (with loud warnings)
│  ├─ constants/           theme tokens, gradients, animations, onboarding options
│  ├─ hooks/               useAuth, useOnboardingAnswers
│  ├─ services/
│  │  ├─ ai/               gemini, coach (chat), workoutGenerator, prompts
│  │  ├─ exercises/        exerciseDB, retriever, cache, contraindications
│  │  └─ supabase/         client, auth, profiles, workouts, chat, progress
│  ├─ stores/              Zustand stores
│  ├─ types/               domain + DB types
│  └─ utils/               formatters, haptics
└─ supabase/
   ├─ schema.sql           tables + enums + triggers
   ├─ policies.sql         row-level security
   └─ README.md            one-time setup
```

## Getting started

```bash
# 1. Install
npm install        # or pnpm / yarn

# 2. Configure env
cp .env.example .env
# Fill in:
#   EXPO_PUBLIC_SUPABASE_URL / _ANON_KEY  → from Supabase project settings
#   EXPO_PUBLIC_GEMINI_API_KEY            → https://aistudio.google.com/app/apikey
#   EXPO_PUBLIC_EXERCISEDB_KEY            → https://rapidapi.com/justin-WFnsXH_t6/api/exercisedb
#   EXPO_PUBLIC_GOOGLE_*                  → see DEPLOYMENT.md

# 3. Set up the database
# Open Supabase SQL editor and run, in order:
#   supabase/schema.sql
#   supabase/policies.sql
# Detailed steps in supabase/README.md

# 4. Run
npx expo start
```

Press `i` for iOS simulator, `a` for Android emulator, or scan the QR with Expo Go.

## Architecture highlights

### AI grounded retrieval

The AI never invents exercises. On every chat turn we:

1. Filter ExerciseDB locally by the user's equipment, experience-mapped difficulty,
   injury contraindications, and disliked exercises (`src/services/exercises/retriever.ts`).
2. Inject that pool — IDs + names — into the model's system prompt
   (`src/services/ai/prompts.ts`).
3. For workout generation, force JSON mode and require every chosen `exercise_id`
   to exist in the pool, falling back by name match if the model returns a stale ID
   (`src/services/ai/workoutGenerator.ts`).

### Auth + RouteGuard

`app/_layout.tsx` mounts `useAuthBootstrap` which subscribes to
`supabase.auth.onAuthStateChange`. A small `<RouteGuard>` component watches the
session + `profile.onboarded` flag and redirects:

- no session → `/(auth)/welcome`
- signed in, not onboarded → `/(onboarding)`
- signed in + onboarded → `/(tabs)`

### Secure session storage

The Supabase client uses `expo-secure-store` (Keychain / Keystore) with an
auto-chunking adapter for tokens that exceed SecureStore's 2KB key limit
(`src/services/supabase/client.ts`).

### Caching strategy

- ExerciseDB: 7-day TTL via AsyncStorage + in-memory LRU.
- Server data: React Query with 5-min `staleTime` for instant tab returns.
- Onboarding draft: Zustand `persist` middleware (AsyncStorage) so users
  never lose progress when backgrounding the app.

## Production checklist

- [ ] Replace placeholder app icons & splash in `assets/`
- [ ] Set `eas.projectId` in `app.json`
- [ ] Run `eas build --platform all` for binaries
- [ ] Configure Google OAuth credentials per platform — see [DEPLOYMENT.md](./DEPLOYMENT.md)
- [ ] Enable email confirmations in Supabase Auth
- [ ] Add Sentry / RevenueCat / Mixpanel as you scale
- [ ] Paid Gemini key when you exceed free-tier RPM

## License

MIT — yours to ship.
