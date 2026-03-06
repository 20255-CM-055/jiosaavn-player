import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  Dimensions,
  Modal,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { GestureDetector, Gesture, GestureHandlerRootView } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { usePlayerStore } from "@/store/playerStore";
import { getBestImageUrl } from "@/lib/saavn";
import { Colors } from "@/constants/colors";
import { SeekBar } from "./SeekBar";
import { seekTo } from "@/lib/audioPlayer";
import * as Haptics from "expo-haptics";

const { width: W, height: H } = Dimensions.get("window");

export function FullPlayer() {
  const insets = useSafeAreaInsets();
  const {
    showFullPlayer,
    setShowFullPlayer,
    getCurrentSong,
    isPlaying,
    isLoading,
    currentTime,
    duration,
    repeat,
    shuffle,
    queue,
    currentIndex,
    togglePlay,
    playNext,
    playPrev,
    toggleRepeat,
    toggleShuffle,
    toggleLike,
    isLiked,
  } = usePlayerStore();

  const song = getCurrentSong();
  const liked = song ? isLiked(song.id) : false;

  const translateY = useSharedValue(H);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (showFullPlayer) {
      translateY.value = withSpring(0, { damping: 26, stiffness: 180 });
      opacity.value = withTiming(1, { duration: 200 });
    } else {
      translateY.value = withSpring(H, { damping: 26, stiffness: 180 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [showFullPlayer]);

  const playerStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const close = () => {
    setShowFullPlayer(false);
  };

  const swipeGesture = Gesture.Pan().onEnd((e) => {
    if (e.translationY > 80 || e.velocityY > 500) {
      runOnJS(close)();
    }
  });

  if (!song) return null;

  const imageUrl = getBestImageUrl(song, "500x500");

  const handlePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    togglePlay();
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playNext();
  };

  const handlePrev = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playPrev();
  };

  const handleRepeat = () => {
    Haptics.selectionAsync();
    toggleRepeat();
  };

  const handleShuffle = () => {
    Haptics.selectionAsync();
    toggleShuffle();
  };

  const handleLike = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    toggleLike(song);
  };

  return (
    <Modal visible={showFullPlayer} transparent animationType="none" statusBarTranslucent>
      <GestureHandlerRootView style={styles.gestureRoot}>
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.overlayBg, styles.noPointer, { opacity: opacity }]}
        />
        <GestureDetector gesture={swipeGesture}>
          <Animated.View
            style={[
              styles.container,
              playerStyle,
              { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 },
            ]}
          >
            {Platform.OS === "ios" ? (
              <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
            ) : null}
            <LinearGradient
              colors={["rgba(10,10,15,0.95)", "rgba(10,10,15,1)"]}
              style={StyleSheet.absoluteFill}
            />

            <View style={styles.header}>
              <Pressable onPress={close} style={styles.closeBtn} hitSlop={12}>
                <Ionicons name="chevron-down" size={28} color={Colors.textSecondary} />
              </Pressable>
              <Text style={styles.headerTitle}>Now Playing</Text>
              <View style={styles.closeBtn} />
            </View>

            <View style={styles.artworkWrapper}>
              <View style={styles.artworkContainer}>
                {imageUrl ? (
                  <Image
                    source={{ uri: imageUrl }}
                    style={styles.artwork}
                    contentFit="cover"
                    transition={400}
                  />
                ) : (
                  <View style={[styles.artwork, styles.artworkPlaceholder]}>
                    <Ionicons name="musical-notes" size={80} color={Colors.textTertiary} />
                  </View>
                )}
              </View>
            </View>

            <View style={styles.songInfo}>
              <View style={styles.songTitleRow}>
                <Text style={styles.songTitle} numberOfLines={2}>
                  {song.name}
                </Text>
                <Pressable onPress={handleLike} style={styles.likeBtn} hitSlop={12}>
                  <Ionicons
                    name={liked ? "heart" : "heart-outline"}
                    size={26}
                    color={liked ? Colors.accent : Colors.textSecondary}
                  />
                </Pressable>
              </View>
              <Text style={styles.songArtist} numberOfLines={1}>
                {song.primaryArtists}
              </Text>
              <Text style={styles.songAlbum} numberOfLines={1}>
                {song.album?.name}
                {song.year ? ` • ${song.year}` : ""}
              </Text>
            </View>

            <View style={styles.seekContainer}>
              <SeekBar
                currentTime={currentTime}
                duration={duration}
                onSeek={(val) => seekTo(val)}
              />
            </View>

            <View style={styles.mainControls}>
              <Pressable onPress={handleShuffle} style={styles.sideBtn} hitSlop={10}>
                <Ionicons
                  name="shuffle"
                  size={22}
                  color={shuffle ? Colors.accent : Colors.textSecondary}
                />
              </Pressable>

              <Pressable onPress={handlePrev} style={styles.skipBtn} hitSlop={10}>
                <Ionicons name="play-skip-back" size={32} color={Colors.text} />
              </Pressable>

              <Pressable onPress={handlePlayPause} style={styles.playBtn}>
                <LinearGradient
                  colors={[Colors.accentLight, Colors.accent]}
                  style={styles.playBtnGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  {isLoading ? (
                    <View style={styles.loadingPulse} />
                  ) : (
                    <Ionicons
                      name={isPlaying ? "pause" : "play"}
                      size={36}
                      color={Colors.white}
                      style={!isPlaying ? { marginLeft: 4 } : undefined}
                    />
                  )}
                </LinearGradient>
              </Pressable>

              <Pressable onPress={handleNext} style={styles.skipBtn} hitSlop={10}>
                <Ionicons name="play-skip-forward" size={32} color={Colors.text} />
              </Pressable>

              <Pressable onPress={handleRepeat} style={styles.sideBtn} hitSlop={10}>
                <Ionicons
                  name={repeat === "one" ? "repeat-sharp" : "repeat"}
                  size={22}
                  color={repeat !== "off" ? Colors.accent : Colors.textSecondary}
                />
                {repeat === "one" && <Text style={styles.repeatOne}>1</Text>}
              </Pressable>
            </View>

            <View style={styles.queueHint}>
              <Text style={styles.queueHintText}>
                {currentIndex + 1} / {queue.length}
              </Text>
            </View>
          </Animated.View>
        </GestureDetector>
      </GestureHandlerRootView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  overlayBg: {
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  noPointer: {
    pointerEvents: "none" as const,
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  closeBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  artworkWrapper: {
    alignItems: "center",
    marginBottom: 28,
  },
  artworkContainer: {
    borderRadius: 20,
    overflow: "hidden",
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.4,
    shadowRadius: 32,
    elevation: 20,
  },
  artwork: {
    width: W - 80,
    height: W - 80,
    borderRadius: 20,
    backgroundColor: Colors.surfaceElevated,
  },
  artworkPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  songInfo: {
    marginBottom: 20,
    gap: 6,
  },
  songTitleRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  songTitle: {
    flex: 1,
    color: Colors.text,
    fontSize: 22,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  likeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  songArtist: {
    color: Colors.textSecondary,
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  songAlbum: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  seekContainer: {
    marginBottom: 16,
  },
  mainControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  sideBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  skipBtn: {
    width: 52,
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },
  playBtn: {
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5,
    shadowRadius: 16,
    elevation: 12,
  },
  playBtnGradient: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingPulse: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.white,
    borderTopColor: "transparent",
  },
  repeatOne: {
    position: "absolute",
    bottom: 4,
    right: 4,
    fontSize: 8,
    fontFamily: "Inter_700Bold",
    color: Colors.accent,
  },
  queueHint: {
    alignItems: "center",
  },
  queueHintText: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
