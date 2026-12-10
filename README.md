# GameZone React Native SDK (`gamezone-react-native-sdk`)

A native-performance React Native SDK for the **GameZone Rewarded Offerwall** featuring a **PubScale-inspired UI**, **0ms instant caching**, **real-time level/task progress tracking**, and **portrait-locked modal presentation**.

---

## 📦 Installation

Add `gamezone-react-native-sdk` to your React Native project:

```bash
npm install gamezone-react-native-sdk
# or using yarn
yarn add gamezone-react-native-sdk
```

Requirements: React `>=18.0.0`, React Native `>=0.71.0`, Android `minSdkVersion 21`+.

**Source:** [github.com/aslamSk301/gamezone_react_native_sdk](https://github.com/aslamSk301/gamezone_react_native_sdk)

---

## 🚀 Quick Start

### 1. Initialize once (e.g. in `App.tsx`)
No `baseUrl` required—automatically connects to GameZone production!

```tsx
import React, { useState } from 'react';
import { Button, SafeAreaView } from 'react-native';
import { GameZone, GameZoneOfferwall } from 'gamezone-react-native-sdk';

GameZone.instance.initialize({
  appId: 'YOUR_GAMEZONE_APP_ID', // From GameZone Dashboard
  appName: 'My Rewards App',
});

export default function App() {
  const [open, setOpen] = useState(false);

  return (
    <SafeAreaView style={{ flex: 1, justifyContent: 'center', padding: 20 }}>
      <Button title="Open Offerwall" onPress={() => setOpen(true)} />

      <GameZoneOfferwall
        visible={open}
        userId="user_firebase_uid_123"
        userTier={1}
        onClose={() => setOpen(false)}
      />
    </SafeAreaView>
  );
}
```
