# My Apple Pro

Cross-platform custom keyboard app (iOS & Android) with admin monitoring dashboard.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    React Native (Expo)                       │
│  User: Guide → Keyboard Setup → Login → More+               │
│  Admin: Dashboard → Settings (Tab Navigation)               │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│              Domain Layer (SOLID / Clean Architecture)       │
│  Use Cases: LogKeystroke, Authenticate, AssignPassword...   │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  Infrastructure: SQLite (local) + Supabase (cloud sync)     │
└──────────────────────┬──────────────────────────────────────┘
                       │
┌──────────────────────▼──────────────────────────────────────┐
│  Native Keyboard Extensions                                  │
│  iOS: Swift Keyboard Extension (Apple design)               │
│  Android: Kotlin InputMethodService                         │
└─────────────────────────────────────────────────────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile App | React Native + Expo SDK 57 |
| Navigation | Expo Router |
| Local DB | expo-sqlite |
| Cloud DB | Supabase (PostgreSQL) |
| Auth | Secure Store + role-based |
| iOS Keyboard | Swift UIKit Extension |
| Android Keyboard | Kotlin IME Service |

## Setup

```bash
cd mobile
npm install
cp .env.example .env   # Add Supabase credentials (optional)
npx expo prebuild --platform ios
cd ios && pod install && cd ..
npx expo run:ios --device "iPhone 17 Pro"
```

## Roles

- **User**: Apple-themed guide, keyboard selection, password-protected login
- **Admin**: Dashboard with device info, IP, location, keystroke logs by day/hour

## Environment Variables

```
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```
