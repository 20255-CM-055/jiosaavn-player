import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { SongItem } from "@/components/SongItem";
import { usePlayerStore } from "@/store/playerStore";
import { searchSongs, searchArtists, searchAlbums, getTrendingSongs, getBestImageUrl } from "@/lib/saavn";
import { Song, ArtistResult, AlbumResult } from "@/types/music";
import { Colors } from "@/constants/colors";
import * as Haptics from "expo-haptics";

const MINI_PLAYER_HEIGHT = 74;
type SearchTab = "songs" | "artists" | "albums";

export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<SearchTab>("songs");
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web"
    ? 34 + 84 + MINI_PLAYER_HEIGHT
    : insets.bottom + 60 + MINI_PLAYER_HEIGHT;

  const { queue, currentIndex, isPlaying, setQueue, addToQueue } = usePlayerStore();

  const hasQuery = searchQuery.length >= 2;

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: getTrendingSongs,
    staleTime: 5 * 60 * 1000,
  });

  const { data: songData, isLoading: songLoading } = useQuery({
    queryKey: ["search-songs", searchQuery],
    queryFn: () => searchSongs(searchQuery),
    enabled: hasQuery,
    staleTime: 60 * 1000,
  });

  const { data: artistData, isLoading: artistLoading } = useQuery({
    queryKey: ["search-artists", searchQuery],
    queryFn: () => searchArtists(searchQuery),
    enabled: hasQuery && activeTab === "artists",
    staleTime: 60 * 1000,
  });

  const { data: albumData, isLoading: albumLoading } = useQuery({
    queryKey: ["search-albums", searchQuery],
    queryFn: () => searchAlbums(searchQuery),
    enabled: hasQuery && activeTab === "albums",
    staleTime: 60 * 1000,
  });

  const handleSongPress = useCallback(
    (song: Song, index: number, songs: Song[]) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      const currentSong = queue[currentIndex];
      if (currentSong?.id === song.id) {
        usePlayerStore.getState().togglePlay();
        return;
      }
      setQueue(songs, index);
      usePlayerStore.getState().setShowFullPlayer(true);
    },
    [queue, currentIndex, setQueue]
  );

  const handleAddToQueue = useCallback(
    (song: Song) => {
      Haptics.selectionAsync();
      addToQueue(song);
    },
    [addToQueue]
  );

  const clearSearch = () => {
    setSearchQuery("");
    inputRef.current?.blur();
  };

  const displaySongs = hasQuery ? (songData ?? []) : (trendingData ?? []);
  const songListLoading = hasQuery ? songLoading : trendingLoading;

  const renderSong = useCallback(
    ({ item, index }: { item: Song; index: number }) => {
      const isActive = queue[currentIndex]?.id === item.id;
      return (
        <SongItem
          song={item}
          isPlaying={isActive && isPlaying}
          isActive={isActive}
          onPress={() => handleSongPress(item, index, displaySongs)}
          onAddToQueue={() => handleAddToQueue(item)}
        />
      );
    },
    [queue, currentIndex, isPlaying, handleSongPress, handleAddToQueue, displaySongs]
  );

  const renderArtist = useCallback(
    ({ item }: { item: ArtistResult }) => {
      const img = getBestImageUrl(item as any, "150x150");
      return (
        <View style={styles.artistItem}>
          {img ? (
            <Image source={{ uri: img }} style={styles.artistImg} contentFit="cover" />
          ) : (
            <View style={[styles.artistImg, styles.imgPlaceholder]}>
              <Ionicons name="person" size={20} color={Colors.textTertiary} />
            </View>
          )}
          <View style={styles.artistInfo}>
            <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.artistSub} numberOfLines={1}>Artist</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.textTertiary} />
        </View>
      );
    },
    []
  );

  const renderAlbum = useCallback(
    ({ item }: { item: AlbumResult }) => {
      const img = getBestImageUrl(item as any, "150x150");
      return (
        <View style={styles.albumItem}>
          {img ? (
            <Image source={{ uri: img }} style={styles.albumImg} contentFit="cover" />
          ) : (
            <View style={[styles.albumImg, styles.imgPlaceholder]}>
              <Ionicons name="disc" size={20} color={Colors.textTertiary} />
            </View>
          )}
          <View style={styles.albumInfo}>
            <Text style={styles.albumName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.albumSub} numberOfLines={1}>
              {item.artist ?? ""}
              {item.year ? ` • ${item.year}` : ""}
            </Text>
          </View>
        </View>
      );
    },
    []
  );

  const renderTabContent = () => {
    if (!hasQuery) {
      if (trendingLoading) return <Loading />;
      return (
        <FlatList
          data={displaySongs}
          keyExtractor={(item) => item.id}
          renderItem={renderSong}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={10}
        />
      );
    }

    if (activeTab === "songs") {
      if (songLoading) return <Loading />;
      if (!songData?.length) return <Empty text="No songs found" />;
      return (
        <FlatList
          data={songData}
          keyExtractor={(item) => item.id}
          renderItem={renderSong}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          initialNumToRender={12}
        />
      );
    }

    if (activeTab === "artists") {
      if (artistLoading) return <Loading />;
      if (!artistData?.length) return <Empty text="No artists found" />;
      return (
        <FlatList
          data={artistData}
          keyExtractor={(item) => item.id}
          renderItem={renderArtist}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      );
    }

    if (activeTab === "albums") {
      if (albumLoading) return <Loading />;
      if (!albumData?.length) return <Empty text="No albums found" />;
      return (
        <FlatList
          data={albumData}
          keyExtractor={(item) => item.id}
          renderItem={renderAlbum}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      );
    }

    return null;
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(255,79,90,0.10)", "transparent"]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={Colors.textTertiary} />
          <TextInput
            ref={inputRef}
            style={styles.searchInput}
            placeholder="Songs, artists, albums..."
            placeholderTextColor={Colors.textTertiary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={clearSearch} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={Colors.textTertiary} />
            </Pressable>
          )}
        </View>

        {hasQuery && (
          <View style={styles.tabBar}>
            {(["songs", "artists", "albums"] as SearchTab[]).map((tab) => (
              <Pressable
                key={tab}
                style={[styles.tab, activeTab === tab && styles.tabActive]}
                onPress={() => setActiveTab(tab)}
              >
                <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        {!hasQuery && (
          <Text style={styles.sectionLabel}>Trending Now</Text>
        )}
      </View>

      {renderTabContent()}
    </View>
  );
}

function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={Colors.accent} size="large" />
    </View>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <View style={styles.center}>
      <Ionicons name="search-outline" size={48} color={Colors.textTertiary} />
      <Text style={styles.emptyTitle}>{text}</Text>
      <Text style={styles.emptyText}>Try a different search term</Text>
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
    paddingBottom: 12,
    gap: 12,
  },
  title: {
    color: Colors.text,
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    padding: 0,
  },
  sectionLabel: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  tabBar: {
    flexDirection: "row",
    gap: 8,
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: {
    backgroundColor: Colors.accentDim,
    borderColor: Colors.accent + "60",
  },
  tabText: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  tabTextActive: {
    color: Colors.accent,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    color: Colors.text,
    fontSize: 18,
    fontFamily: "Inter_600SemiBold",
    marginTop: 8,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  artistItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  artistImg: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.surfaceElevated,
  },
  artistInfo: {
    flex: 1,
    gap: 3,
  },
  artistName: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  artistSub: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  albumItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
    gap: 12,
  },
  albumImg: {
    width: 50,
    height: 50,
    borderRadius: 8,
    backgroundColor: Colors.surfaceElevated,
  },
  albumInfo: {
    flex: 1,
    gap: 3,
  },
  albumName: {
    color: Colors.text,
    fontSize: 15,
    fontFamily: "Inter_500Medium",
  },
  albumSub: {
    color: Colors.textSecondary,
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  imgPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
});
