import { useEffect, useRef } from "react";
import { usePlayerStore } from "@/store/playerStore";
import { initAudio, loadAndPlayUrl, pauseAudio, resumeAudio, seekTo } from "@/lib/audioPlayer";

export function AudioController() {
  const { isPlaying, getAudioUrl, getCurrentSong, currentTime } = usePlayerStore();
  const prevSongId = useRef<string | null>(null);
  const prevIsPlaying = useRef<boolean>(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      initAudio();
    }
  }, []);

  const currentSong = getCurrentSong();
  const currentSongId = currentSong?.id ?? null;

  useEffect(() => {
    if (currentSongId && currentSongId !== prevSongId.current) {
      prevSongId.current = currentSongId;
      const url = getAudioUrl();
      if (url && isPlaying) {
        loadAndPlayUrl(url);
      }
    } else if (currentSongId === prevSongId.current) {
      if (isPlaying && !prevIsPlaying.current) {
        const url = getAudioUrl();
        if (url) {
          loadAndPlayUrl(url);
        }
      } else if (!isPlaying && prevIsPlaying.current) {
        pauseAudio();
      }
    }
    prevIsPlaying.current = isPlaying;
  }, [currentSongId, isPlaying]);

  return null;
}
