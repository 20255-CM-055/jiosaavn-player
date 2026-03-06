import React, { useRef, useState } from "react";
import { View, Text, StyleSheet, PanResponder } from "react-native";
import { Colors } from "@/constants/colors";
import { formatDuration } from "@/lib/saavn";

interface SeekBarProps {
  currentTime: number;
  duration: number;
  onSeek: (value: number) => void;
}

export function SeekBar({ currentTime, duration, onSeek }: SeekBarProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekProgress, setSeekProgress] = useState(0);

  const safeMax = duration > 0 ? duration : 1;
  const displayProgress = isSeeking ? seekProgress : Math.min(1, currentTime / safeMax);
  const displayTime = isSeeking ? seekProgress * safeMax : currentTime;

  const clamp = (val: number) => Math.max(0, Math.min(1, val));

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        setIsSeeking(true);
        const p = clamp(evt.nativeEvent.locationX / trackWidth);
        setSeekProgress(p);
      },
      onPanResponderMove: (evt) => {
        const p = clamp(evt.nativeEvent.locationX / trackWidth);
        setSeekProgress(p);
      },
      onPanResponderRelease: (evt) => {
        const p = clamp(evt.nativeEvent.locationX / trackWidth);
        setSeekProgress(p);
        setIsSeeking(false);
        onSeek(p * safeMax);
      },
      onPanResponderTerminate: () => {
        setIsSeeking(false);
      },
    })
  ).current;

  return (
    <View style={styles.container}>
      <View
        style={styles.trackContainer}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <View style={styles.trackBg}>
          <View style={[styles.fill, { width: `${displayProgress * 100}%` }]} />
        </View>
        <View style={[styles.thumb, { left: `${displayProgress * 100}%` }]} />
      </View>
      <View style={styles.times}>
        <Text style={styles.time}>{formatDuration(displayTime)}</Text>
        <Text style={styles.time}>{formatDuration(duration)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 6,
  },
  trackContainer: {
    height: 32,
    justifyContent: "center",
    position: "relative",
  },
  trackBg: {
    height: 4,
    backgroundColor: Colors.surfaceHigh,
    borderRadius: 2,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: Colors.accent,
    borderRadius: 2,
  },
  thumb: {
    position: "absolute",
    top: 7,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.accent,
    transform: [{ translateX: -9 }],
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 8,
    elevation: 5,
  },
  times: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 2,
  },
  time: {
    color: Colors.textSecondary,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
});
