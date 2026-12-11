import { SmilePlus } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import type { EmotionKey } from "@/lib/emotions";
import { emotionMarker, iconSize, iconStroke, radii, uiTypography } from "@/theme/tokens";

import { EmotionDot } from "./emotion-dot";

type EmotionChipProps = {
  emotion: EmotionKey | null;
  onPress?: () => void;
};

export function EmotionChip({ emotion, onPress }: EmotionChipProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  if (!emotion) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={t("emotions.set")}
        onPress={onPress}
        style={styles.iconButton}
      >
        <SmilePlus size={iconSize} strokeWidth={iconStroke} color={theme.colors.inkMuted} />
      </Pressable>
    );
  }

  const label = t(`emotions.${emotion}`);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t("emotions.current", { emotion: label })}
      onPress={onPress}
      style={styles.touchArea}
    >
      <View style={styles.pill}>
        <EmotionDot emotion={emotion} />
        <Text style={styles.label}>{label}</Text>
      </View>
    </Pressable>
  );
}

type EmotionTagProps = {
  emotion: EmotionKey;
};

export function EmotionTag({ emotion }: EmotionTagProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.tag}>
      <EmotionDot emotion={emotion} />
      <Text style={styles.tagLabel}>{t(`emotions.${emotion}`)}</Text>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  iconButton: {
    width: theme.spacing.touchTarget,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  touchArea: {
    minHeight: theme.spacing.touchTarget,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.xs,
  },
  pill: {
    height: emotionMarker.chipHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: radii.pill,
    backgroundColor: theme.colors.track,
  },
  label: {
    ...uiTypography.emotionLabel,
    color: theme.colors.ink,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.xs + theme.spacing.xxs,
  },
  tagLabel: {
    ...uiTypography.rowWeekday,
    color: theme.colors.inkMuted,
  },
}));
