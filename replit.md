# Saavn Music Player

A polished React Native music player app built with Expo, powered by the JioSaavn API.

## Architecture

### Frontend (Expo Router)
- **app/_layout.tsx** — Root layout with providers, AudioController, FullPlayer modal, and queue persistence
- **app/(tabs)/_layout.tsx** — Tab layout with NativeTabs (iOS 26+ liquid glass) + MiniPlayer overlay
- **app/(tabs)/index.tsx** — Home screen: search + trending songs list
- **app/(tabs)/queue.tsx** — Queue management screen

### State Management
- **store/playerStore.ts** — Zustand store for all player state (queue, current song, playback state)
- **lib/audioPlayer.ts** — expo-av Audio singleton for actual audio playback
- **components/AudioController.tsx** — Effect-driven bridge between Zustand state and expo-av

### Components
- **components/SongItem.tsx** — Reusable song list item with playing animations
- **components/MiniPlayer.tsx** — Persistent mini player bar (bottom of tabs)
- **components/player/FullPlayer.tsx** — Full-screen player modal (swipe-down to close)
- **components/player/SeekBar.tsx** — Seek bar slider with timestamps

### API
- **lib/saavn.ts** — JioSaavn API client (https://saavn.sumit.co)
- **types/music.ts** — TypeScript types for Song, Artist, SearchResult, etc.

## Design
- Dark theme: #0A0A0F background, #FF4F5A accent
- Inter font family throughout
- Expo Linear Gradient, Expo Blur for visual depth
- Animated micro-interactions with react-native-reanimated

## Key Features
- Search songs from JioSaavn API
- Trending songs on home screen
- Play/pause, next/prev with audio via expo-av
- Seek bar in full player
- Queue management (add, remove, reorder)
- Shuffle and repeat modes
- Mini player synced with full player
- AsyncStorage queue persistence

## Packages
- zustand — state management
- expo-av — audio playback
- @react-native-community/slider — seek bar
- expo-linear-gradient — gradients
- expo-blur — blur effects
- expo-haptics — haptic feedback
- expo-image — optimized image loading
