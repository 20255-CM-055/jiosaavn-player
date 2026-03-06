import { Audio, AVPlaybackStatus } from "expo-av";
import { usePlayerStore } from "@/store/playerStore";

let sound: Audio.Sound | null = null;
let currentUrl: string = "";

export async function initAudio() {
  try {
    await Audio.setAudioModeAsync({
      allowsRecordingIOS: false,
      staysActiveInBackground: true,
      playsInSilentModeIOS: true,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
  } catch (e) {
    console.warn("Failed to init audio mode", e);
  }
}

async function cleanupSound() {
  if (sound) {
    try {
      await sound.unloadAsync();
    } catch {}
    sound = null;
  }
  currentUrl = "";
}

function onPlaybackStatusUpdate(status: AVPlaybackStatus) {
  const store = usePlayerStore.getState();
  if (!status.isLoaded) {
    if ("error" in status && status.error) {
      store.setIsLoading(false);
      store.setIsPlaying(false);
    }
    return;
  }

  if (status.durationMillis) {
    store.setDuration(status.durationMillis / 1000);
  }
  store.setCurrentTime((status.positionMillis || 0) / 1000);

  if (status.didJustFinish) {
    store.playNext();
  }
}

export async function loadAndPlayUrl(url: string) {
  const store = usePlayerStore.getState();

  if (!url) {
    store.setIsLoading(false);
    return;
  }

  if (currentUrl === url && sound) {
    try {
      await sound.playAsync();
    } catch {}
    return;
  }

  await cleanupSound();
  currentUrl = url;
  store.setIsLoading(true);
  store.setCurrentTime(0);
  store.setDuration(0);

  try {
    const { sound: newSound } = await Audio.Sound.createAsync(
      { uri: url },
      { shouldPlay: true, progressUpdateIntervalMillis: 500 },
      onPlaybackStatusUpdate
    );
    sound = newSound;
    store.setIsLoading(false);
  } catch (e) {
    console.warn("Failed to load audio", e);
    store.setIsLoading(false);
    store.setIsPlaying(false);
  }
}

export async function pauseAudio() {
  if (sound) {
    try {
      await sound.pauseAsync();
    } catch {}
  }
}

export async function resumeAudio() {
  if (sound) {
    try {
      await sound.playAsync();
    } catch {}
  }
}

export async function seekTo(seconds: number) {
  if (sound) {
    try {
      await sound.setPositionAsync(seconds * 1000);
      usePlayerStore.getState().setCurrentTime(seconds);
    } catch {}
  }
}

export async function stopAudio() {
  await cleanupSound();
  usePlayerStore.getState().setIsPlaying(false);
  usePlayerStore.getState().setCurrentTime(0);
}
