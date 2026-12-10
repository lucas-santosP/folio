import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import Svg, { Line } from "react-native-svg";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { EmotionTag } from "@/features/emotions";
import { Ribbon } from "@/features/pager/ribbon";
import type { LocalDate } from "@/lib/dates";
import type { EmotionKey } from "@/lib/emotions";
import { formatFullDate, formatMonthYear, formatRowDay } from "@/lib/format";
import { daysRow, opacity, ribbon, uiTypography } from "@/theme/tokens";

type MonthHeaderProps = {
  month: LocalDate;
};

export function MonthHeader({ month }: MonthHeaderProps) {
  return (
    <View style={styles.monthHeader}>
      <Text accessibilityRole="header" style={styles.monthLabel}>
        {formatMonthYear(month)}
      </Text>
      <View style={styles.monthRule} />
    </View>
  );
}

type WrittenDayRowProps = {
  date: LocalDate;
  isToday: boolean;
  title: string;
  preview: string;
  emotion: EmotionKey | null;
  onPress: (date: LocalDate) => void;
};

export function WrittenDayRow({
  date,
  isToday,
  title,
  preview,
  emotion,
  onPress,
}: WrittenDayRowProps) {
  const { t } = useTranslation();
  const parts = formatRowDay(date);
  const emotionLabel = emotion ? t(`emotions.${emotion}`) : null;
  const spoken = [formatFullDate(date), emotionLabel, title].filter(Boolean).join(". ");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={spoken}
      onPress={() => onPress(date)}
      style={styles.writtenRow}
    >
      {isToday ? (
        <View style={styles.ribbon}>
          <Ribbon width={ribbon.compactWidth} height={ribbon.compactHeight} />
        </View>
      ) : null}
      <View style={styles.dayColumn}>
        <Text style={styles.rowDay}>{parts.dayNumber}</Text>
        <Text style={styles.rowWeekday}>{parts.weekdayShort}</Text>
      </View>
      <View style={styles.textColumn}>
        {emotion ? <EmotionTag emotion={emotion} /> : null}
        {title.length > 0 ? (
          <Text numberOfLines={1} style={styles.rowTitle}>
            {title}
          </Text>
        ) : null}
        {preview.length > 0 ? (
          <Text numberOfLines={2} style={styles.rowPreview}>
            {preview}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

type EmptyDayRowProps = {
  date: LocalDate;
  isToday: boolean;
  onPress: (date: LocalDate) => void;
};

export function EmptyDayRow({ date, isToday, onPress }: EmptyDayRowProps) {
  const { theme } = useUnistyles();
  const parts = formatRowDay(date);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={formatFullDate(date)}
      onPress={() => onPress(date)}
      style={styles.emptyRow}
    >
      {isToday ? (
        <View style={styles.ribbonCompact}>
          <Ribbon width={ribbon.compactWidth} height={ribbon.compactHeight} />
        </View>
      ) : null}
      <Text style={styles.emptyDay}>{parts.dayNumber}</Text>
      <Text style={styles.emptyWeekday}>{parts.weekdayShort}</Text>
      <View style={styles.dashed}>
        <Svg width="100%" height={1}>
          <Line
            x1="0"
            y1="0.5"
            x2="100%"
            y2="0.5"
            stroke={theme.colors.rule}
            strokeWidth={1}
            strokeDasharray={daysRow.emptyRuleDash}
          />
        </Svg>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme) => ({
  monthHeader: {
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.sm,
    backgroundColor: theme.colors.paper,
  },
  monthLabel: {
    ...uiTypography.label,
    color: theme.colors.accent,
  },
  monthRule: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.monthRule,
  },
  writtenRow: {
    flexDirection: "row",
    gap: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    paddingHorizontal: theme.spacing.xl,
  },
  ribbon: {
    position: "absolute",
    left: 0,
    top: theme.spacing.md,
  },
  ribbonCompact: {
    position: "absolute",
    left: 0,
    top: theme.spacing.xs,
  },
  dayColumn: {
    width: daysRow.dayColumnWidth,
    alignItems: "center",
  },
  rowDay: {
    ...uiTypography.rowDay,
    color: theme.colors.ink,
  },
  rowWeekday: {
    ...uiTypography.rowWeekday,
    color: theme.colors.inkMuted,
    textTransform: "capitalize",
  },
  textColumn: {
    flex: 1,
    justifyContent: "center",
    gap: theme.spacing.xxs,
  },
  rowTitle: {
    ...uiTypography.rowTitle,
    color: theme.colors.ink,
  },
  rowPreview: {
    ...uiTypography.rowPreview,
    color: theme.colors.inkMuted,
  },
  emptyRow: {
    minHeight: theme.spacing.touchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingHorizontal: theme.spacing.xl,
  },
  emptyDay: {
    ...uiTypography.rowDayCompact,
    width: daysRow.dayColumnWidth,
    textAlign: "center",
    color: theme.colors.inkMuted,
  },
  emptyWeekday: {
    ...uiTypography.rowWeekday,
    color: theme.colors.inkMuted,
    textTransform: "capitalize",
  },
  dashed: {
    flex: 1,
    height: 1,
    marginLeft: theme.spacing.sm,
    opacity: opacity.emptyDayRule,
  },
}));
