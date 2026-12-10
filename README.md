# GameZone React Native SDK (`gamezone-react-native-sdk`)

A native-performance React Native SDK for the **GameZone Rewarded Offerwall** featuring a **PubScale-inspired UI**, **0ms instant caching**, **real-time level/task progress tracking**, and **portrait-locked modal presentation**.

---

## 📦 Installation

```bash
npm install gamezone-react-native-sdk
# or using yarn
yarn add gamezone-react-native-sdk
```

**Requirements:**
- React `>=18.0.0`
- React Native `>=0.71.0`
- Android `minSdkVersion 21` (Android 5.0+)

---

## 🚀 Quick Start

### 1. Initialize once in `App.tsx`

No `baseUrl` required — automatically connects to GameZone production!

```tsx
import { GameZone } from 'gamezone-react-native-sdk';

GameZone.instance.initialize({
  appId: 'YOUR_GAMEZONE_APP_ID', // From GameZone Publisher Dashboard
  appName: 'My Rewards App',
});
```

### 2. Show the Offerwall

```tsx
import React, { useState } from 'react';
import { Button, SafeAreaView } from 'react-native';
import { GameZoneOfferwall } from 'gamezone-react-native-sdk';

export default function RewardsScreen({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Button title="Earn Coins" onPress={() => setOpen(true)} />

      <GameZoneOfferwall
        visible={open}
        userId={userId}   // Your user's unique stable ID
        userTier={1}      // Country/reward tier (1–4)
        onClose={() => setOpen(false)}
      />
    </SafeAreaView>
  );
}
```

---

## ✨ Features

- **🎯 PubScale Look & Feel** — Modern dark-slate UI with glowing golden coin rewards, `HOT` / `MULTI-REWARD` tags, and smooth category tabs.
- **⚡ 0ms Instant Caching** — Offers pre-fetched and cached for instant display, no loading flicker.
- **🪜 Milestone Stepper** — Interactive bottom sheet showing step-by-step task progression (Install → Level 10 → Level 25).
- **📊 In-Progress Tracking** — Dedicated tab for ongoing campaigns with step completion bars and "Continue Playing" CTA.
- **🚀 Native Play Store Launch** — Triggers GameZone attribution engine and opens Google Play Store via native OS intents.
- **🔌 Zero Config** — No `baseUrl` needed. Auto-connects to GameZone production API.
- **📱 TypeScript** — Full type definitions included.

---

## 🔧 API Reference

### `GameZone.instance.initialize(config)`

| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `appId` | `string` | ✅ | Your GameZone Application ID (`ow_...`) from the Publisher Dashboard |
| `appName` | `string` | ✅ | Your app display name |

### `<GameZoneOfferwall />`

| Prop | Type | Required | Description |
|------|------|----------|-------------|
| `visible` | `boolean` | ✅ | Show/hide the offerwall modal |
| `userId` | `string` | ✅ | Your user's unique stable identifier (Firebase UID, etc.) |
| `userTier` | `1 \| 2 \| 3 \| 4` | ❌ | Country/reward multiplier tier (default: `1`) |
| `onClose` | `() => void` | ✅ | Called when user dismisses the offerwall |

---

## 📋 Getting Your App ID

1. Sign up at the [GameZone Publisher Dashboard](https://gamezone.example.com/dashboard)
2. Register your app — you'll receive a unique `appId` (e.g. `ow_abc123`)
3. Use that `appId` in `GameZone.instance.initialize()`

---

## 📄 License

MIT © GameZone
