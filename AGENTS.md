# Agent Conventions

## General
- Read Expo SDK 54 docs before writing code
- All Supabase access goes through `lib/` helpers — never import `supabase` directly in screens
- Always check spot availability server-side before confirming a booking (via `lib/bookings.js`)
- Never hardcode colors, spacing, radius, or font sizes — use tokens from `constants/theme.js`

## Supabase Rules
- Single client in `lib/supabase.js`, imported by `lib/auth.js` and `lib/bookings.js`
- Environment variables in `.env` with `EXPO_PUBLIC_` prefix
- RLS is enabled on all tables — queries run as the authenticated user
- Spot "taken" status is derived from active bookings, not stored as a column
- Always subscribe/unsubscribe to Realtime channels in useEffect cleanup

## Auth Rules
- Session managed via `onAuthStateChange` in App.js
- If session is null, show AuthScreen (guard pattern)
- Auth errors must be mapped to user-friendly messages — no raw Supabase errors shown

## Data Access Pattern
```
Screen → lib/bookings.js → supabase client → Postgres
```
- Screens call helper functions from `lib/bookings.js`
- Helpers return data or throw errors
- Screens handle loading/error states explicitly
- No silent failures — every async operation has try/catch with user-visible feedback

## Styling (Clean Transit)
```js
import { colors, spacing, typography, radius, borders, shadows } from '../constants/theme';
```
- Borders over shadows for cards
- `shadows.float` only for floating elements (nav, toast, modals)
- Active/selected states: `primaryBorder` + `primaryMuted` bg
- Primary blue = main CTA only; secondary slate = outline/cancel actions

## Press States
- Buttons: opacity 0.88 + scale 0.985
- Cards: switch to `primaryMuted` bg
- Tabs/chips: opacity 0.7
