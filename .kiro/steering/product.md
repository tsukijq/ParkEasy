# Product Context

## What This Is
A Parking Booking App built as a React Native (Expo) coursework deliverable, now backed by a real Supabase backend with user accounts, persistent bookings, and live availability.

## Core Purpose
Let a user create an account, browse available parking spots with real-time availability, select a date/time, and confirm a booking — with data persisted server-side and shared across all users.

## Target User
Students/staff at SSCR looking for campus parking who want to quickly see availability, price, and book a slot.

## Features
- **Authentication:** Email/password sign-up and sign-in (Supabase Auth)
- **Live spot availability:** Spot grid shows which spaces are taken for the selected date (derived from bookings table)
- **Race-condition-safe booking:** Server-side overlap check before insert
- **Realtime updates:** When another user books a spot, the grid updates live via Supabase Realtime
- **Booking management:** View all personal bookings (active/cancelled/completed), cancel active ones
- **Persistent data:** Bookings survive app restart, shared across all users

## Scope & Constraints
- Single parking location (San Sebastian Church) — expandable via DB
- No payment processing — booking is simulated
- No push notifications
- No admin panel (manage via Supabase dashboard)

## Success Criteria
1. User can sign up, sign in, session persists across restart
2. Spot grid reflects live availability for selected date
3. Booking creation checks server-side availability (no double-booking)
4. Booking appears in My Bookings immediately after creation
5. Cancellation updates booking status in DB
6. Another user's booking shows up in realtime on the spot grid
7. Clear error messages for all failure modes (network, auth, spot taken)
