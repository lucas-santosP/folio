import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import type { EmotionKey } from "@/lib/emotions";
import { emotionMarker } from "@/theme/tokens";

type EmotionDotProps = {
  emotion: EmotionKey;
  size?: number;
};

export function EmotionDot({ emotion, size = emotionMarker.dot }: EmotionDotProps) {
  return <View style={styles.dot(emotion, size)} />;
}

const styles = StyleSheet.create((theme) => ({
  dot: (emotion: EmotionKey, size: number) => ({
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: theme.emotionColors[emotion],
  }),
}));
