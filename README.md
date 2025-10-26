# CHALLENGE App

## Tech Stack
- Expo + React Native
- Redux Toolkit for state management (`app/store/*`)
- TanStack Query for server state (`QueryClientProvider` in `app/app.tsx`)
- Class-based API service skeleton at `app/services/Conversion/ConversionService.api.ts`

## Getting Started
```bash
yarn install
yarn start
```

## Project Structure
- `app/app.tsx`: App root; wires Redux Provider and React Query provider.
- `app/store/`: Redux store, slices, and typed hooks.
- `app/services/Conversion/ConversionService.api.ts`: API client (class-based) with example `convert` method.
- `app/navigators/`: Navigation setup for Login/Welcome flows.
- `app/screens/`: App screens.
