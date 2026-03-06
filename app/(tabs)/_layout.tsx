import { isLiquidGlassAvailable } from "expo-glass-effect";
import { Tabs } from "expo-router";
import { NativeTabs, Icon, Label } from "expo-router/unstable-native-tabs";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet, View } from "react-native";
import React from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "@/constants/colors";
import { MiniPlayer } from "@/components/MiniPlayer";
import { usePlayerStore } from "@/store/playerStore";

const TAB_BAR_HEIGHT = 50;
const MINI_PLAYER_MARGIN = 10;

function NativeTabLayout() {
  const insets = useSafeAreaInsets();
  const hasSong = usePlayerStore((s) => s.currentIndex >= 0 && s.queue.length > 0);
  const tabBarH = TAB_BAR_HEIGHT + (insets.bottom || 34);
  const miniBottom = tabBarH + MINI_PLAYER_MARGIN;

  return (
    <>
      <NativeTabs>
        <NativeTabs.Trigger name="index">
          <Icon sf={{ default: "house", selected: "house.fill" }} />
          <Label>Home</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="explore">
          <Icon sf={{ default: "magnifyingglass", selected: "magnifyingglass" }} />
          <Label>Explore</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="library">
          <Icon sf={{ default: "heart", selected: "heart.fill" }} />
          <Label>Library</Label>
        </NativeTabs.Trigger>
        <NativeTabs.Trigger name="queue">
          <Icon sf={{ default: "list.bullet", selected: "list.bullet" }} />
          <Label>Queue</Label>
        </NativeTabs.Trigger>
      </NativeTabs>
      {hasSong && <MiniPlayer bottomOffset={miniBottom} />}
    </>
  );
}

function ClassicTabLayout() {
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === "ios";
  const isWeb = Platform.OS === "web";
  const hasSong = usePlayerStore((s) => s.currentIndex >= 0 && s.queue.length > 0);
  const bottomInset = isWeb ? 34 : (insets.bottom || 0);
  const tabBarHeight = TAB_BAR_HEIGHT + bottomInset;
  const miniBottom = tabBarHeight + MINI_PLAYER_MARGIN;

  return (
    <>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Colors.accent,
          tabBarInactiveTintColor: Colors.textTertiary,
          tabBarStyle: {
            position: "absolute",
            backgroundColor: isIOS ? "transparent" : Colors.tabBar,
            borderTopWidth: isWeb ? 1 : 0,
            borderTopColor: Colors.border,
            elevation: 0,
            height: tabBarHeight,
          },
          tabBarBackground: () =>
            isIOS ? (
              <BlurView intensity={90} tint="dark" style={StyleSheet.absoluteFill} />
            ) : isWeb ? (
              <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.tabBar }]} />
            ) : null,
          tabBarLabelStyle: {
            fontSize: 11,
            fontFamily: "Inter_500Medium",
          },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Home",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "home" : "home-outline"} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            title: "Explore",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "search" : "search-outline"} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: "Library",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "heart" : "heart-outline"} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="queue"
          options={{
            title: "Queue",
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? "list" : "list-outline"} size={22} color={color} />
            ),
          }}
        />
      </Tabs>
      {hasSong && <MiniPlayer bottomOffset={miniBottom} />}
    </>
  );
}

export default function TabLayout() {
  if (isLiquidGlassAvailable()) {
    return <NativeTabLayout />;
  }
  return <ClassicTabLayout />;
}
