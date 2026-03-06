import React, { memo } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from "react-native-reanimated";
import { Song } from "@/types/music";
import { getBestImageUrl, formatDuration, parseDuration } from "@/lib/saavn";
import { Colors } from "@/constants/colors";

interface SongItemProps {
  song: Song;
  isPlaying?: boolean;
  isActive?: boolean;
  onPress: () => void;
  onAddToQueue?: () => void;
  showIndex?: number;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export const SongItem = memo(function SongItem({
  song,
  isPlaying,
  isActive,
  onPress,
  onAddToQueue,
  showIndex,
}: SongItemProps) {
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const imageUrl = getBestImageUrl(song, "150x150");
  const duration = formatDuration(parseDuration(song.duration));

  return (
    <AnimatedPressable
      style={[styles.container, isActive && styles.activeContainer, animStyle]}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.97, { damping: 20 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 20 });
      }}
    >
      <View style={styles.imageWrapper}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Ionicons name="musical-note" size={20} color={Colors.textTertiary} />
          </View>
        )}
        {isActive && (
          <View style={styles.playingOverlay}>
            {isPlaying ? (
              <PlayingBars />
            ) : (
              <Ionicons name="pause" size={14} color={Colors.white} />
            )}
          </View>
        )}
      </View>

      <View style={styles.info}>
        <Text
          style={[styles.title, isActive && styles.titleActive]}
          numberOfLines={1}
        >
          {song.name}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {song.primaryArtists}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={styles.duration}>{duration}</Text>
        {onAddToQueue && (
          <Pressable
            style={styles.addBtn}
            onPress={onAddToQueue}
            hitSlop={8}
          >
            <Ionicons name="add" size={20} color={Colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </AnimatedPressable>
  );
});

function PlayingBars() {
  return (
    <View style={styles.barsContainer}>
      {[1, 2, 3].map((i) => (
        <AnimatedBar key={i} delay={i * 150} />
      ))}
    </View>
  );
}

function AnimatedBar({ delay }: { delay: number }) {
  const height = useSharedValue(4);
  React.useEffect(() => {
    let active = true;
    const animate = () => {
      if (!active) return;
      height.value = withSpring(4 + Math.random() * 10, { damping: 3 });
      setTimeout(animate, 300 + delay);
    };
    const t = setTimeout(animate, delay);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, []);
  const style = useAnimatedStyle(() => ({
    height: height.value,
    backgroundColor: Colors.accent,
    width: 3,
    borderRadius: 2,
  }));
  return <Animated.View style={style} />;
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  activeContainer: {
    backgroundColor: Colors.accentDim,
    borderRadius: 12,
  },
  imageWrapper: {
    position: "relative",
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  playingOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 8,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  barsContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 2,
    height: 18,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
    letterSpacing: -0.2,
  },
  titleActive: {
    color: Colors.accent,
    fontFamily: "Inter_600SemiBold",
  },
  artist: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  duration: {
    color: Colors.textTertiary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  addBtn: {
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
});
