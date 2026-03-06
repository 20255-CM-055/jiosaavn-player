import React, { useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeOut,
  Layout,
} from "react-native-reanimated";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { usePlayerStore } from "@/store/playerStore";
import { getBestImageUrl } from "@/lib/saavn";
import { Song } from "@/types/music";
import { Colors } from "@/constants/colors";
import * as Haptics from "expo-haptics";

const MINI_PLAYER_HEIGHT = 74;

const AnimatedView = Animated.createAnimatedComponent(View);

function QueueSongItem({
  song,
  index,
  isActive,
  isPlaying,
  onPlay,
  onRemove,
}: {
  song: Song;
  index: number;
  isActive: boolean;
  isPlaying: boolean;
  onPlay: () => void;
  onRemove: () => void;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const imageUrl = getBestImageUrl(song, "150x150");

  return (
    <AnimatedView
      entering={FadeIn}
      exiting={FadeOut}
      layout={Layout.springify()}
      style={[styles.queueItem, isActive && styles.queueItemActive, animStyle]}
    >
      <Pressable
        style={styles.queueItemPressable}
        onPress={onPlay}
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 20 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 20 }); }}
      >
        <View style={styles.indexCol}>
          {isActive ? (
            <Ionicons
              name={isPlaying ? "volume-high" : "pause"}
              size={16}
              color={Colors.accent}
            />
          ) : (
            <Text style={styles.indexText}>{index + 1}</Text>
          )}
        </View>

        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.queueImage} contentFit="cover" />
        ) : (
          <View style={[styles.queueImage, styles.queueImagePlaceholder]}>
            <Ionicons name="musical-note" size={14} color={Colors.textTertiary} />
          </View>
        )}

        <View style={styles.queueInfo}>
          <Text style={[styles.queueTitle, isActive && styles.queueTitleActive]} numberOfLines={1}>
            {song.name}
          </Text>
          <Text style={styles.queueArtist} numberOfLines={1}>
            {song.primaryArtists}
          </Text>
        </View>

        <Pressable
          style={styles.removeBtn}
          onPress={onRemove}
          hitSlop={8}
        >
          <Ionicons name="close" size={18} color={Colors.textTertiary} />
        </Pressable>
      </Pressable>
    </AnimatedView>
  );
}

export default function QueueScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 + MINI_PLAYER_HEIGHT : insets.bottom + 60 + MINI_PLAYER_HEIGHT;

  const {
    queue,
    currentIndex,
    isPlaying,
    playIndex,
    removeFromQueue,
    clearQueue,
    getCurrentSong,
    setShowFullPlayer,
  } = usePlayerStore();

  const currentSong = getCurrentSong();

  const handlePlay = useCallback((index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    playIndex(index);
    setShowFullPlayer(true);
  }, [playIndex]);

  const handleRemove = useCallback((index: number) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    removeFromQueue(index);
  }, [removeFromQueue]);

  const handleClear = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    clearQueue();
  };

  const renderItem = useCallback(({ item, index }: { item: Song; index: number }) => (
    <QueueSongItem
      song={item}
      index={index}
      isActive={index === currentIndex}
      isPlaying={isPlaying && index === currentIndex}
      onPlay={() => handlePlay(index)}
      onRemove={() => handleRemove(index)}
    />
  ), [currentIndex, isPlaying, handlePlay, handleRemove]);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(255,79,90,0.08)", "transparent"]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Queue</Text>
          {queue.length > 0 && (
            <Pressable onPress={handleClear} style={styles.clearBtn}>
              <Ionicons name="trash-outline" size={18} color={Colors.textSecondary} />
            </Pressable>
          )}
        </View>

        {currentSong && (
          <Pressable
            style={styles.nowPlayingBanner}
            onPress={() => setShowFullPlayer(true)}
          >
            <View style={styles.nowPlayingLeft}>
              <Ionicons name="volume-high" size={14} color={Colors.accent} />
              <Text style={styles.nowPlayingLabel}>Now Playing</Text>
            </View>
            <Text style={styles.nowPlayingTitle} numberOfLines={1}>
              {currentSong.name}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
          </Pressable>
        )}

        <Text style={styles.queueCount}>
          {queue.length} {queue.length === 1 ? "song" : "songs"}
        </Text>
      </View>

      {queue.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="list" size={40} color={Colors.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>Your queue is empty</Text>
          <Text style={styles.emptyText}>
            Add songs from the Home tab to build your queue
          </Text>
        </View>
      ) : (
        <FlatList
          data={queue}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          scrollEnabled={!!queue.length}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 180,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    color: Colors.text,
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  clearBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  nowPlayingBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.accentDim,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.accent + "30",
  },
  nowPlayingLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  nowPlayingLabel: {
    color: Colors.accent,
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  nowPlayingTitle: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  queueCount: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  queueItem: {
    marginHorizontal: 12,
    marginVertical: 3,
    borderRadius: 12,
    overflow: "hidden",
  },
  queueItemActive: {
    backgroundColor: Colors.accentDim,
    borderWidth: 1,
    borderColor: Colors.accent + "25",
  },
  queueItemPressable: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  indexCol: {
    width: 24,
    alignItems: "center",
  },
  indexText: {
    color: Colors.textTertiary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  queueImage: {
    width: 44,
    height: 44,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
  },
  queueImagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  queueInfo: {
    flex: 1,
    gap: 3,
  },
  queueTitle: {
    color: Colors.text,
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  queueTitleActive: {
    color: Colors.accent,
    fontFamily: "Inter_600SemiBold",
  },
  queueArtist: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  removeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceElevated,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 21,
  },
});
