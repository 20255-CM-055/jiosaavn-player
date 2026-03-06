import React from "react";
import { View, Text, StyleSheet, Platform } from "react-native";
import Slider from "@react-native-community/slider";
import { Colors } from "@/constants/colors";
import { formatDuration } from "@/lib/saavn";

interface SeekBarProps {
  currentTime: number;
  duration: number;
  onSeek: (value: number) => void;
}

export function SeekBar({ currentTime, duration, onSeek }: SeekBarProps) {
  const safeMax = duration > 0 ? duration : 1;

  return (
    <View style={styles.container}>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={safeMax}
        value={currentTime}
        minimumTrackTintColor={Colors.accent}
        maximumTrackTintColor={Colors.surfaceHigh}
        thumbTintColor={Colors.accent}
        onSlidingComplete={onSeek}
      />
      <View style={styles.times}>
        <Text style={styles.time}>{formatDuration(currentTime)}</Text>
        <Text style={styles.time}>{formatDuration(duration)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 4,
  },
  slider: {
    width: "100%",
    height: 40,
  },
  times: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
  },
  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
