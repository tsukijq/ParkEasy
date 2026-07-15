# Project Structure

```
ParkingBookingApp/
├── App.js                    ← Entry point, auth guard, tab nav, splash, toast
├── screens/
│   ├── AuthScreen.js         ← Login/signup with Supabase Auth
│   ├── HomeScreen.js         ← Landing page with hero, features, CTAs
│   ├── BookScreen.js         ← Spot selection + booking form (Supabase-backed)
│   └── BookingsScreen.js     ← User's booking history (Supabase query)
├── components/
│   ├── BookingCard.js        ← Single booking card with status + cancel
│   ├── BottomTabBar.js       ← Floating pill nav bar
│   ├── FeatureCard.js        ← Icon + title + description tile
│   ├── Logo.js               ← ParkEasy pin mark component
│   ├── OutlineButton.js      ← Bordered button (secondary actions)
│   ├── ParkingCard.js        ← Row-layout parking location card
│   ├── PrimaryButton.js      ← Solid primary button
│   ├── SpotButton.js         ← Parking spot selector
│   └── StatusChip.js         ← Status pill badge
├── lib/
│   ├── supabase.js           ← Single Supabase client instance
│   ├── auth.js               ← Auth helper functions (signUp, signIn, signOut, etc.)
│   └── bookings.js           ← Data access: fetch spots, create/cancel bookings, realtime
├── constants/
│   └── theme.js              ← Design tokens (colors, spacing, radius, typography, borders, shadows)
├── data/
│   └── parkingData.js        ← Legacy mock data (kept for reference, no longer imported)
├── supabase/
│   └── schema.sql            ← Full DB schema + RLS + seed data (run in Supabase SQL Editor)
├── assets/                   ← App icons, splash screen
├── .env                      ← Supabase URL + anon key (gitignored)
├── app.json                  ← Expo config
└── package.json
```

## Rules
- No deep nesting — max one level of folders
- No barrel files — import directly
- Each component = one file, one default export
- All Supabase access goes through `lib/` — screens never import `supabase` directly
- Data layer (`lib/bookings.js`) handles all queries, inserts, realtime subscriptions
