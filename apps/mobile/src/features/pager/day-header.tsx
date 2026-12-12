import { Link } from "expo-router";
import { ChevronLeft, ChevronRight, Link2, SlidersHorizontal, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { EmotionChip } from "@/features/emotions";
import { daysBetween, type LocalDate } from "@/lib/dates";
import type { EmotionKey } from "@/lib/emotions";
import { formatDayParts } from "@/lib/format";
import { Ribbon } from "./ribbon";

import { iconSize, iconStroke, opacity, ribbon, uiTypography } from "@/theme/tokens";

type DayHeaderProps = {
  date: LocalDate;
  today: LocalDate;
  canGoBack?: boolean;
  onPrevious?: () => void;
  onNext?: () => void;
  onOpenDays?: () => void;
  canDelete?: boolean;
  onDelete?: () => void;
  emotion?: EmotionKey | null;
  onPickEmotion?: () => void;
  canShare?: boolean;
  isShared?: boolean;
  onShare?: () => void;
};

export function DayHeader({
  date,
  today,
  canGoBack = true,
  onPrevious,
  onNext,
  onOpenDays,
  canDelete = false,
  onDelete,
  emotion = null,
  onPickEmotion,
  canShare = false,
  isShared = false,
  onShare,
}: DayHeaderProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const isToday = date === today;
  const distance = daysBetween(date, today);
  const parts = formatDayParts(date);

  let label = t("journal.today");
  if (distance === 1) {
    label = t("journal.yesterday");
  } else if (distance > 1) {
    label = t("journal.daysAgo", { count: distance });
  }

  return (
    <View style={styles.container}>
      {isToday ? (
        <View style={styles.ribbon}>
          <Ribbon />
        </View>
      ) : null}
      <View style={styles.topRow}>
        <Text style={styles.label(isToday)}>{label}</Text>
        <View style={styles.actions}>
          <EmotionChip emotion={emotion} onPress={onPickEmotion} />
          {canShare ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={isShared ? t("share.openShared") : t("share.open")}
              onPress={onShare}
              style={styles.iconButton}
            >
              <Link2
                size={iconSize}
                strokeWidth={iconStroke}
                color={isShared ? theme.colors.accent : theme.colors.inkMuted}
              />
            </Pressable>
          ) : null}
          {canDelete ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("journal.deleteDay")}
              onPress={onDelete}
              style={styles.iconButton}
            >
              <Trash2 size={iconSize} strokeWidth={iconStroke} color={theme.colors.inkMuted} />
            </Pressable>
          ) : null}
          <Link href="/settings" asChild>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("journal.settings")}
              style={styles.iconButton}
            >
              <SlidersHorizontal
                size={iconSize}
                strokeWidth={iconStroke}
                color={theme.colors.inkMuted}
              />
            </Pressable>
          </Link>
        </View>
      </View>
      <View style={styles.dateRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("journal.openDays")}
          onPress={onOpenDays}
          style={styles.dateButton}
        >
          <Text style={styles.dayNumber}>{parts.dayNumber}</Text>
          <View style={styles.dateColumn}>
            <Text style={styles.weekday}>{parts.weekday}</Text>
            <Text style={styles.monthYear}>{parts.monthYear}</Text>
          </View>
        </Pressable>
        <View style={styles.arrows}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("journal.previousDay")}
            accessibilityState={{ disabled: !canGoBack }}
            disabled={!canGoBack}
            onPress={onPrevious}
            style={[styles.iconButton, canGoBack ? null : styles.disabled]}
          >
            <ChevronLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("journal.nextDay")}
            accessibilityState={{ disabled: isToday }}
            disabled={isToday}
            onPress={onNext}
            style={[styles.iconButton, isToday ? styles.disabled : null]}
          >
            <ChevronRight size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
          </Pressable>
        </View>
      </View>
      <View style={styles.rule} />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    paddingLeft: theme.spacing.screen,
    paddingRight: theme.spacing.lg,
    gap: theme.spacing.xs,
  },
  ribbon: {
    position: "absolute",
    top: 0,
    left: ribbon.left,
    zIndex: 1,
  },
  topRow: {
    minHeight: theme.spacing.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: (isToday: boolean) => ({
    ...uiTypography.label,
    color: isToday ? theme.colors.accent : theme.colors.inkMuted,
    paddingLeft: isToday ? 26 : 0,
  }),
  dateRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: theme.spacing.md,
  },
  dayNumber: {
    ...uiTypography.dayNumber,
    color: theme.colors.ink,
  },
  dateColumn: {
    gap: theme.spacing.xxs,
    paddingBottom: theme.spacing.xs,
  },
  weekday: {
    ...uiTypography.weekday,
    color: theme.colors.ink,
    textTransform: "capitalize",
  },
  monthYear: {
    ...uiTypography.monthYear,
    color: theme.colors.inkMuted,
    textTransform: "capitalize",
  },
  arrows: {
    flexDirection: "row",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconButton: {
    width: theme.spacing.touchTarget,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: {
    opacity: opacity.disabled,
  },
  rule: {
    height: 1,
    marginTop: theme.spacing.lg,
    marginRight: theme.spacing.sm,
    backgroundColor: theme.colors.rule,
  },
}));
