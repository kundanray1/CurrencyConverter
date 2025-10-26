# CHALLENGE App

Currency conversion experience built with Expo + React Native.

## Features Implemented
- **Live conversions** – enter an amount and see conversions into configured target currencies with copy-to-clipboard support.
- **Historical charts** – tap a currency to view a 14-day area chart powered by `react-native-gifted-charts`.
- **Date selector** – inspect historical rates by choosing a past date (iOS inline picker + Android calendar).
- **Branded visuals** – text-based app icons and splash screen themed for “CHALLANGE”.

## Core Packages
- [Expo](https://docs.expo.dev/) / React Native 0.81
- [React Navigation](https://reactnavigation.org/) (native stack)
- [Redux Toolkit](https://redux-toolkit.js.org/) with typed hooks
- [TanStack Query](https://tanstack.com/query/latest) for server state caching
- [Axios](https://axios-http.com/) for HTTP requests
- [date-fns](https://date-fns.org/) for date handling
- [react-native-gifted-charts](https://github.com/zenoamaro/react-native-gifted-charts) for the historical chart

## Getting Started
1. Install dependencies  
   ```bash
   yarn install
   ```
2. Add Open Exchange Rates credentials (required for live data)  
   ```bash
   export EXPO_PUBLIC_OPEN_EXCHANGE_RATES_APP_ID=your_app_id
   # optional: override base URL
   # export EXPO_PUBLIC_OPEN_EXCHANGE_RATES_BASE_URL=https://openexchangerates.org/api
   ```
3. Start the Expo dev server  
   ```bash
   yarn start
   ```
   Then choose `i` (iOS), `a` (Android), or `w` (web) as needed.

### Useful Scripts
- `yarn compile` – TypeScript check (requires the `apisauce` test dependency to be installed).
- `yarn ios` / `yarn android` – run on simulators (Expo run commands).

## Project Structure Highlights
- `app/app.tsx` – App root; wires React Query and Redux providers.
- `app/screens/` – Screen implementations (conversion list, detail view, welcome).
- `app/components/` – Reusable UI (screen wrapper, conversion chart, text, buttons).
- `app/services/Conversion/` – Conversion service + types, including historical series fetcher.
- `app/utils/currency.ts` – Formatting & input helpers shared across the UI.
