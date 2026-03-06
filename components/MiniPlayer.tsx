import React, { useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from "react-native-reanimated";
import { usePlayerStore } from "@/store/playerStore";
import { getBestImageUrl } from "@/lib/saavn";
import { Colors } from "@/constants/colors";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

interface MiniPlayerProps {
  bottomOffset?: number;
}

export function MiniPlayer({ bottomOffset = 0 }: MiniPlayerProps) {
  const {
    isPlaying,
    isLoading,
    currentTime,
    duration,
    togglePlay,
    playNext,
    getCurrentSong,
    setShowFullPlayer,
  } = usePlayerStore();

  const song = getCurrentSong();
  const visible = !!song;
  const translateY = useSharedValue(100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = withSpring(0, { damping: 20, stiffness: 120 });
      opacity.value = withSpring(1, { damping: 20 });
    } else {
      translateY.value = withSpring(100, { damping: 20, stiffness: 120 });
      opacity.value = withSpring(0, { damping: 20 });
    }
  }, [visible]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (!song) return null;

  const imageUrl = getBestImageUrl(song, "150x150");
  const progress = duration > 0 ? currentTime / duration : 0;

  const handlePlayPause = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    togglePlay();
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playNext();
  };

  const handleOpen = () => {
    setShowFullPlayer(true);
  };

  return (
    <Animated.View style={[styles.wrapper, { bottom: bottomOffset }, animStyle]}>
      <Pressable onPress={handleOpen} style={styles.container}>
        {Platform.OS === "ios" ? (
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.surfaceElevated }]} />
        )}

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>

        <View style={styles.content}>
          <View style={styles.imageWrapper}>
            {imageUrl ? (
              <Image
                source={{ uri: imageUrl }}
                style={styles.image}
                contentFit="cover"
                transition={300}
              />
            ) : (
              <View style={[styles.image, styles.imagePlaceholder]}>
                <Ionicons name="musical-note" size={16} color={Colors.textTertiary} />
              </View>
            )}
          </View>

          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={1}>
              {song.name}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {song.primaryArtists}
            </Text>
          </View>

          <View style={styles.controls}>
            <Pressable onPress={handlePlayPause} style={styles.controlBtn} hitSlop={8}>
              {isLoading ? (
                <View style={styles.loadingDot} />
              ) : (
                <Ionicons
                  name={isPlaying ? "pause" : "play"}
                  size={24}
                  color={Colors.text}
                />
              )}
            </Pressable>
            <Pressable onPress={handleNext} style={styles.controlBtn} hitSlop={8}>
              <Ionicons name="play-skip-forward" size={22} color={Colors.textSecondary} />
            </Pressable>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 8,
    right: 8,
    zIndex: 100,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 20,
  },
  container: {
    width: "100%",
    overflow: "hidden",
  },
  progressBar: {
    height: 2,
    backgroundColor: Colors.border,
    width: "100%",
  },
  progressFill: {
    height: "100%",
    backgroundColor: Colors.accent,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  imageWrapper: {
    borderRadius: 8,
    overflow: "hidden",
  },
  image: {
    width: 42,
    height: 42,
    borderRadius: 8,
    backgroundColor: Colors.surfaceHigh,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: Colors.text,
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: -0.3,
  },
  artist: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  controlBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.accent,
  },
});
