import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Song } from "@/types/music";
import { getBestAudioUrl } from "@/lib/saavn";

const QUEUE_KEY = "@saavn_queue";
const CURRENT_INDEX_KEY = "@saavn_current_index";
const LIKED_SONGS_KEY = "@saavn_liked_songs";

export interface PlayerState {
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  repeat: "off" | "one" | "all";
  shuffle: boolean;
  showFullPlayer: boolean;
  likedSongs: Song[];

  setQueue: (songs: Song[], startIndex?: number) => void;
  addToQueue: (song: Song) => void;
  removeFromQueue: (index: number) => void;
  reorderQueue: (fromIndex: number, toIndex: number) => void;
  playIndex: (index: number) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  setCurrentTime: (time: number) => void;
  setDuration: (duration: number) => void;
  setIsPlaying: (val: boolean) => void;
  setIsLoading: (val: boolean) => void;
  toggleRepeat: () => void;
  toggleShuffle: () => void;
  setShowFullPlayer: (val: boolean) => void;
  getCurrentSong: () => Song | null;
  getAudioUrl: () => string;
  persistQueue: () => Promise<void>;
  loadPersistedQueue: () => Promise<void>;
  clearQueue: () => void;
  toggleLike: (song: Song) => void;
  isLiked: (songId: string) => boolean;
  loadLikedSongs: () => Promise<void>;
  persistLikedSongs: () => Promise<void>;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  queue: [],
  currentIndex: -1,
  isPlaying: false,
  isLoading: false,
  currentTime: 0,
  duration: 0,
  repeat: "off",
  shuffle: false,
  showFullPlayer: false,
  likedSongs: [],

  getCurrentSong: () => {
    const { queue, currentIndex } = get();
    if (currentIndex < 0 || currentIndex >= queue.length) return null;
    return queue[currentIndex];
  },

  getAudioUrl: () => {
    const song = get().getCurrentSong();
    if (!song) return "";
    return getBestAudioUrl(song);
  },

  setQueue: (songs, startIndex = 0) => {
    set({ queue: songs, currentIndex: startIndex, currentTime: 0 });
    get().persistQueue();
  },

  addToQueue: (song) => {
    const { queue } = get();
    const alreadyIn = queue.findIndex((s) => s.id === song.id);
    if (alreadyIn !== -1) return;
    const newQueue = [...queue, song];
    set({ queue: newQueue });
    get().persistQueue();
  },

  removeFromQueue: (index) => {
    const { queue, currentIndex } = get();
    const newQueue = queue.filter((_, i) => i !== index);
    let newIndex = currentIndex;
    if (index < currentIndex) {
      newIndex = currentIndex - 1;
    } else if (index === currentIndex) {
      newIndex = Math.min(currentIndex, newQueue.length - 1);
    }
    set({ queue: newQueue, currentIndex: newIndex, currentTime: 0 });
    get().persistQueue();
  },

  reorderQueue: (fromIndex, toIndex) => {
    const { queue, currentIndex } = get();
    const newQueue = [...queue];
    const [moved] = newQueue.splice(fromIndex, 1);
    newQueue.splice(toIndex, 0, moved);

    let newCurrentIndex = currentIndex;
    if (currentIndex === fromIndex) {
      newCurrentIndex = toIndex;
    } else if (fromIndex < currentIndex && toIndex >= currentIndex) {
      newCurrentIndex = currentIndex - 1;
    } else if (fromIndex > currentIndex && toIndex <= currentIndex) {
      newCurrentIndex = currentIndex + 1;
    }

    set({ queue: newQueue, currentIndex: newCurrentIndex });
    get().persistQueue();
  },

  playIndex: (index) => {
    const { queue } = get();
    if (index < 0 || index >= queue.length) return;
    set({ currentIndex: index, currentTime: 0, isPlaying: true });
    get().persistQueue();
  },

  togglePlay: () => {
    const { queue, currentIndex } = get();
    if (queue.length === 0) return;
    if (currentIndex < 0) {
      set({ currentIndex: 0, isPlaying: true });
      return;
    }
    set((s) => ({ isPlaying: !s.isPlaying }));
  },

  playNext: () => {
    const { queue, currentIndex, repeat, shuffle } = get();
    if (queue.length === 0) return;
    let nextIndex: number;
    if (shuffle) {
      nextIndex = Math.floor(Math.random() * queue.length);
    } else if (repeat === "one") {
      nextIndex = currentIndex;
    } else if (currentIndex < queue.length - 1) {
      nextIndex = currentIndex + 1;
    } else if (repeat === "all") {
      nextIndex = 0;
    } else {
      set({ isPlaying: false });
      return;
    }
    set({ currentIndex: nextIndex, currentTime: 0, isPlaying: true });
    get().persistQueue();
  },

  playPrev: () => {
    const { queue, currentIndex, currentTime } = get();
    if (queue.length === 0) return;
    if (currentTime > 3) {
      set({ currentTime: 0 });
      return;
    }
    const prevIndex = currentIndex > 0 ? currentIndex - 1 : queue.length - 1;
    set({ currentIndex: prevIndex, currentTime: 0, isPlaying: true });
    get().persistQueue();
  },

  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (duration) => set({ duration }),
  setIsPlaying: (val) => set({ isPlaying: val }),
  setIsLoading: (val) => set({ isLoading: val }),

  toggleRepeat: () => {
    const { repeat } = get();
    const next = repeat === "off" ? "all" : repeat === "all" ? "one" : "off";
    set({ repeat: next });
  },

  toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),

  setShowFullPlayer: (val) => set({ showFullPlayer: val }),

  persistQueue: async () => {
    const { queue, currentIndex } = get();
    try {
      await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
      await AsyncStorage.setItem(CURRENT_INDEX_KEY, String(currentIndex));
    } catch {}
  },

  loadPersistedQueue: async () => {
    try {
      const queueJson = await AsyncStorage.getItem(QUEUE_KEY);
      const indexStr = await AsyncStorage.getItem(CURRENT_INDEX_KEY);
      if (queueJson) {
        const queue = JSON.parse(queueJson) as Song[];
        const currentIndex = indexStr ? parseInt(indexStr, 10) : -1;
        set({ queue, currentIndex: Math.max(-1, currentIndex) });
      }
    } catch {}
  },

  clearQueue: () => {
    set({ queue: [], currentIndex: -1, isPlaying: false, currentTime: 0 });
    AsyncStorage.removeItem(QUEUE_KEY);
    AsyncStorage.removeItem(CURRENT_INDEX_KEY);
  },

  toggleLike: (song: Song) => {
    const { likedSongs } = get();
    const exists = likedSongs.some((s) => s.id === song.id);
    const updated = exists
      ? likedSongs.filter((s) => s.id !== song.id)
      : [...likedSongs, song];
    set({ likedSongs: updated });
    get().persistLikedSongs();
  },

  isLiked: (songId: string) => {
    return get().likedSongs.some((s) => s.id === songId);
  },

  loadLikedSongs: async () => {
    try {
      const json = await AsyncStorage.getItem(LIKED_SONGS_KEY);
      if (json) {
        const likedSongs = JSON.parse(json) as Song[];
        set({ likedSongs });
      }
    } catch {}
  },

  persistLikedSongs: async () => {
    const { likedSongs } = get();
    try {
      await AsyncStorage.setItem(LIKED_SONGS_KEY, JSON.stringify(likedSongs));
    } catch {}
  },
}));
