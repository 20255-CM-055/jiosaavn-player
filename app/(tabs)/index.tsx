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
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SongItem } from "@/components/SongItem";
import { usePlayerStore } from "@/store/playerStore";
import { searchSongs, getTrendingSongs } from "@/lib/saavn";
import { Song } from "@/types/music";
import { Colors } from "@/constants/colors";
import * as Haptics from "expo-haptics";

const MINI_PLAYER_HEIGHT = 74;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 + 84 + MINI_PLAYER_HEIGHT : insets.bottom + 60 + MINI_PLAYER_HEIGHT;

  const { queue, currentIndex, isPlaying, setQueue, playIndex, addToQueue } = usePlayerStore();

  const { data: trendingData, isLoading: trendingLoading } = useQuery({
    queryKey: ["trending"],
    queryFn: getTrendingSongs,
    staleTime: 5 * 60 * 1000,
  });

  const { data: searchData, isLoading: searchLoading } = useQuery({
    queryKey: ["search", searchQuery],
    queryFn: () => searchSongs(searchQuery),
    enabled: searchQuery.length >= 2,
    staleTime: 60 * 1000,
  });

  const songs = searchQuery.length >= 2 ? (searchData ?? []) : (trendingData ?? []);
  const loading = searchQuery.length >= 2 ? searchLoading : trendingLoading;

  const handleSongPress = useCallback((song: Song, index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const currentSong = queue[currentIndex];
    if (currentSong?.id === song.id) {
      usePlayerStore.getState().togglePlay();
      return;
    }
    setQueue(songs, index);
    usePlayerStore.getState().setShowFullPlayer(true);
  }, [songs, queue, currentIndex]);

  const handleAddToQueue = useCallback((song: Song) => {
    Haptics.selectionAsync();
    addToQueue(song);
  }, [addToQueue]);

  const clearSearch = () => {
    setSearchQuery("");
    inputRef.current?.blur();
  };

  const renderItem = useCallback(({ item, index }: { item: Song; index: number }) => {
    const isActive = queue[currentIndex]?.id === item.id;
    return (
      <SongItem
        song={item}
        isPlaying={isActive && isPlaying}
        isActive={isActive}
        onPress={() => handleSongPress(item, index)}
        onAddToQueue={() => handleAddToQueue(item)}
      />
    );
  }, [queue, currentIndex, isPlaying, handleSongPress, handleAddToQueue]);

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <LinearGradient
        colors={["rgba(255,79,90,0.12)", "transparent"]}
        style={styles.headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      <View style={styles.header}>
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.greeting}>Discover</Text>
            <Text style={styles.subtitle}>What's playing today</Text>
          </View>
          <View style={styles.logoMark}>
            <Ionicons name="musical-notes" size={22} color={Colors.accent} />
          </View>
        </View>

        <View style={styles.searchContainer}>
          <Ionicons name="search" size={18} color={Colors.textTertiary} style={styles.searchIcon} />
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

        {searchQuery.length === 0 && (
          <Text style={styles.sectionLabel}>Trending Now</Text>
        )}
        {searchQuery.length >= 2 && !searchLoading && (
          <Text style={styles.sectionLabel}>
            {searchData?.length ?? 0} results for "{searchQuery}"
          </Text>
        )}
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color={Colors.accent} size="large" />
          <Text style={styles.loadingText}>Loading songs...</Text>
        </View>
      ) : songs.length === 0 && searchQuery.length >= 2 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={48} color={Colors.textTertiary} />
          <Text style={styles.emptyTitle}>No results found</Text>
          <Text style={styles.emptyText}>Try a different search term</Text>
        </View>
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: 4 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          scrollEnabled={!!songs.length}
          initialNumToRender={12}
          maxToRenderPerBatch={8}
          windowSize={10}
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
    paddingBottom: 12,
    gap: 14,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  greeting: {
    color: Colors.text,
    fontSize: 32,
    fontFamily: "Inter_700Bold",
    letterSpacing: -1,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.accentDim,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.accent + "30",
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
  searchIcon: {},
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    color: Colors.textSecondary,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  emptyContainer: {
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
});
