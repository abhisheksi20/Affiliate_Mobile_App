# Affiliate mobile app

React Native app for affiliates. They register, receive a referral code, and read their commissions and simulated payouts. Staff work happens in the dashboard.

## Setup

1. Start the backend.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_API_BASE_URL`.
   - Android emulator: `http://10.0.2.2:4000`
   - A physical phone on the same network: `http://<your-computer-lan-ip>:4000`
   - The hosted API, once it is on Render: `https://<your-service>.onrender.com`
4. Install and start:

```bash
npm install
npx expo start
```

`localhost` inside the emulator is the phone, not your computer.

Seeded affiliate: `affiliate@demo.test` with password `DemoPass123!` and code `DEMO1001`.

## This version

- Register and sign in, with tokens in Expo SecureStore
- Home totals
- Referral code, copy, and share
- Commission and payout history
- Profile name, payout label, and sign out

The copied link opens the dashboard checkout page at `/r/[code]`. That page records a simulated purchase and a pending commission.

The APK build comes after the API URL for the demo is final.

## Note on Node

This Expo SDK expects a newer Node.js than 20.14. If `npx expo start` fails on the engine check, use Node.js 22.
