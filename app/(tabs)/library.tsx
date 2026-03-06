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
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { usePlayerStore } from "@/store/playerStore";
import { getBestImageUrl } from "@/lib/saavn";
import { Song } from "@/types/music";
import { Colors } from "@/constants/colors";
import * as Haptics from "expo-haptics";

const MINI_PLAYER_HEIGHT = 74;

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad =
    Platform.OS === "web"
      ? 34 + 84 + MINI_PLAYER_HEIGHT
      : insets.bottom + 60 + MINI_PLAYER_HEIGHT;

  const { likedSongs, setQueue, toggleLike, setShowFullPlayer } = usePlayerStore();

  const handlePlay = useCallback(
    (song: Song, index: number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setQueue(likedSongs, index);
      setShowFullPlayer(true);
    },
    [likedSongs, setQueue, setShowFullPlayer]
  );

  const handleUnlike = useCallback(
    (song: Song) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      toggleLike(song);
    },
    [toggleLike]
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Song; index: number }) => {
      const imageUrl = getBestImageUrl(item, "150x150");
      return (
        <Pressable
          style={styles.songItem}
          onPress={() => handlePlay(item, index)}
        >
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.songImg}
              contentFit="cover"
              transition={200}
            />
          ) : (
            <View style={[styles.songImg, styles.imgPlaceholder]}>
              <Ionicons name="musical-note" size={20} color={Colors.textTertiary} />
            </View>
          )}
          <View style={styles.songInfo}>
            <Text style={styles.songName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.songArtist} numberOfLines={1}>{item.primaryArtists}</Text>
          </View>
          <Pressable
            style={styles.heartBtn}
            onPress={() => handleUnlike(item)}
            hitSlop={8}
          >
            <Ionicons name="heart" size={22} color={Colors.accent} />
          </Pressable>
        </Pressable>
      );
    },
    [handlePlay, handleUnlike]
  );

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(255,79,90,0.10)", "transparent"]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Library</Text>
      </View>

      {likedSongs.length > 0 && (
        <Pressable
          style={styles.likedBanner}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            setQueue(likedSongs, 0);
            setShowFullPlayer(true);
          }}
        >
          <LinearGradient
            colors={[Colors.accent + "30", Colors.accentDim]}
            style={StyleSheet.absoluteFill}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          />
          <View style={styles.likedBannerIcon}>
            <Ionicons name="heart" size={28} color={Colors.accent} />
          </View>
          <View style={styles.likedBannerInfo}>
            <Text style={styles.likedBannerTitle}>Liked Songs</Text>
            <Text style={styles.likedBannerSub}>
              {likedSongs.length} {likedSongs.length === 1 ? "song" : "songs"}
            </Text>
          </View>
          <Pressable
            style={styles.playAllBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              setQueue(likedSongs, 0);
              setShowFullPlayer(true);
            }}
          >
            <Ionicons name="play" size={20} color={Colors.white} />
          </Pressable>
        </Pressable>
      )}

      {likedSongs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIcon}>
            <Ionicons name="heart-outline" size={40} color={Colors.textTertiary} />
          </View>
          <Text style={styles.emptyTitle}>No liked songs yet</Text>
          <Text style={styles.emptyText}>
            Tap the heart icon in the player to save your favourite songs here
          </Text>
        </View>
      ) : (
        <FlatList
          data={likedSongs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 8 }}
          showsVerticalScrollIndicator={false}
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
    height: 200,
  },
  header: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  title: {
    color: Colors.text,
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  likedBanner: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 16,
    overflow: "hidden",
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.accent + "30",
  },
  likedBannerIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.accentDim,
    alignItems: "center",
    justifyContent: "center",
  },
  likedBannerInfo: {
    flex: 1,
    gap: 3,
  },
  likedBannerTitle: {
    color: Colors.text,
    fontSize: 17,
    fontFamily: "Inter_600SemiBold",
  },
  likedBannerSub: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  playAllBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  songItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  songImg: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
  },
  imgPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  songInfo: {
    flex: 1,
    gap: 3,
  },
  songName: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  songArtist: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  heartBtn: {
    width: 36,
    height: 36,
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
