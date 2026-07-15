# 🅿️ ParkEasy — Parking Booking App

A React Native (Expo) mobile app for browsing and booking parking spots. Built as a coursework MVP demonstrating a complete booking flow with real-time-style availability.

## Screenshots

| Home | Book | Bookings |
|------|------|----------|
| ![Home](./screenshots/home.png) | ![Book](./screenshots/book.png) | ![Bookings](./screenshots/bookings.png) |

> *Replace placeholder paths with actual screenshots before submission.*

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native via Expo SDK 54 |
| Language | JavaScript (ES2022+) |
| State | React `useState` / `useMemo` hooks |
| Styling | `StyleSheet.create` with design tokens |
| Navigation | Tab state in App.js (no React Navigation) |
| Animations | React Native `Animated` API |
| Data | Local mock data (no backend) |

## Getting Started

### Prerequisites
- Node.js 18+
- Expo CLI (`npm install -g expo-cli` or use `npx expo`)
- Expo Go app on your phone (iOS/Android)

### Installation

```bash
cd ParkingBookingApp
npm install
```

### Running

```bash
npx expo start
```

Scan the QR code with Expo Go to launch on your device.

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Run on Android device/emulator |
| `npm run ios` | Run on iOS simulator |
| `npm run web` | Run in browser |

## Folder Structure

```
ParkingBookingApp/
├── App.js                 ← Entry point, tab nav, loading splash, toast
├── screens/
│   ├── HomeScreen.js      ← Hero section, feature cards, CTAs
│   ├── BookScreen.js      ← Location card, spot grid, booking form, modals
│   └── BookingsScreen.js  ← Filtered booking list with tab control
├── components/
│   ├── BookingCard.js     ← Booking history card with status badge
│   ├── BottomTabBar.js    ← 3-tab navigation (Home/Book/Bookings)
│   ├── FeatureCard.js     ← Icon + title + description feature tile
│   ├── OutlineButton.js   ← Bordered button variant
│   ├── ParkingCard.js     ← Row-layout parking location card
│   ├── PrimaryButton.js   ← Solid button with loading/disabled states
│   ├── SpotButton.js      ← Parking spot selector with status colors
│   └── StatusChip.js      ← Status indicator pill badge
├── constants/
│   └── theme.js           ← Design tokens (colors, spacing, radius, typography, shadows)
├── data/
│   └── parkingData.js     ← Mock parking locations and floor/spot data
├── assets/                ← App icons, splash screen assets
├── .kiro/steering/        ← Project documentation (design system, tech, structure, product)
├── app.json               ← Expo configuration
└── package.json
```

## Design System Summary

The app uses the **"Clean Transit"** visual direction — restrained, trust-forward, no-nonsense:

- **Single blue accent** `#185FA5` — primary CTA only. Secondary actions use neutral slate `#4A5568`
- **Borders over shadows** — Cards defined by thin 1px borders. Shadows reserved for floating elements only (nav, toast, modals)
- **Elevation via tint** — Active/selected elements get blue border (1.5px) + 4% blue tint background
- **8px rhythm** — All spacing locked to multiples of 8 for intentional density
- **Tabular figures** — Prices use `fontVariant: ['tabular-nums']` for visual alignment
- **Tight type hierarchy** — One bold size (h1/h2), one medium (label), one regular (body/caption)
- **Floating pill nav bar** — Bottom navigation is a pill-shaped container with shadow

All tokens live in `constants/theme.js` and are imported as named exports:
```js
import { colors, spacing, typography, radius, borders, shadows } from '../constants/theme';
```

## Features

- ✅ Browse parking locations with pricing and slot availability
- ✅ Interactive spot selection grid with type indicators (standard, compact, EV, disabled)
- ✅ Calendar date picker and time slot selection
- ✅ Real-time price calculation (₱50/hr)
- ✅ Vehicle number input with form validation
- ✅ Booking confirmation with animated toast feedback
- ✅ Booking management with active/done/cancelled tab filters
- ✅ Cancel booking functionality
- ✅ Loading splash screen
- ✅ Empty state visuals for each booking filter
- ✅ Press feedback on all interactive elements (opacity + scale)

## Known Limitations

- No backend — all data is local mock; bookings reset on app restart
- No user authentication or accounts
- No payment processing — booking is simulated
- Single parking location available for booking (expandable via `parkingData.js`)
- No push notifications for booking reminders
- No dark mode (light theme only)

## Roadmap (Post-MVP)

- [ ] Persist bookings with AsyncStorage
- [ ] Multiple booking locations with search/filter
- [ ] Map view integration
- [ ] Push notification reminders
- [ ] Dark mode support
- [ ] Actual payment gateway integration

## Contributing

This is a coursework project. For contributions:

1. Keep components flat (one file = one default export)
2. Use design tokens from `constants/theme.js` — no hardcoded colors/spacing
3. Follow existing naming conventions (PascalCase components, camelCase data)
4. Only use React Native primitives listed in `.kiro/steering/tech.md`
5. Test on Expo Go before committing

## License

Academic coursework — not licensed for commercial use.
