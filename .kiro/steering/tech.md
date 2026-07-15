# Tech Stack & Rules

## Stack
- **Framework:** Expo (React Native), SDK 54
- **Language:** JavaScript (no TypeScript required)
- **Backend:** Supabase (Postgres + Auth + Realtime)
- **State:** React `useState` / `useMemo` / `useEffect` / `useCallback` hooks — no Redux, Zustand, Context API
- **Styling:** `StyleSheet.create` with design tokens from `constants/theme.js`
- **Navigation:** Tab state in App.js + Modal for pickers — no React Navigation / Expo Router
- **Animations:** React Native `Animated` API only
- **Auth:** Supabase Auth (email/password) with session persistence via `expo-secure-store`
- **Data Fetching:** Direct Supabase client queries in `lib/bookings.js`
- **Realtime:** Supabase Realtime subscriptions for live spot status updates

## Dependencies
- `@supabase/supabase-js` — Supabase client
- `expo-secure-store` — Secure token persistence for auth sessions
- `expo-constants` — Access app config / env vars
- `react-native-url-polyfill` — Required by supabase-js in React Native

## Environment Variables
Stored in `.env` (gitignored), auto-loaded by Expo via `process.env.EXPO_PUBLIC_*`:
- `EXPO_PUBLIC_SUPABASE_URL` — Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase anon/public key

## Supabase Setup
1. Create project at supabase.com
2. Run `supabase/schema.sql` in the SQL Editor
3. Copy project URL + anon key into `.env`
4. Enable Realtime on the `bookings` table (done in schema.sql)

## Key Architectural Decisions
- **Spot status is derived, not stored.** A spot's "taken" status is computed by checking active bookings for that spot/date/time. No separate status column.
- **Race condition prevention:** Before inserting a booking, `lib/bookings.js` checks for overlapping active bookings. If one exists, the insert is rejected with a `SPOT_TAKEN` error.
- **Optimistic UI:** BookingsScreen updates local state immediately on cancel, rolls back on error.
- **Realtime sync:** BookScreen subscribes to booking changes for the current location. When another user books a spot, the grid updates live.

## Allowed Core Components
- `View`, `SafeAreaView`, `KeyboardAvoidingView`, `TouchableWithoutFeedback`
- `Text`, `TextInput`, `Image`, `Pressable`
- `FlatList`, `ScrollView`, `Modal`
- `ActivityIndicator`, `StatusBar`, `Animated`

## What NOT to Use
- No third-party UI kits
- No navigation libraries
- No external icon libraries — use emoji
- No TypeScript
- No class components

## Dev Workflow
- Run with `npx expo start` and test via Expo Go
- Supabase dashboard for DB management: supabase.com/dashboard
