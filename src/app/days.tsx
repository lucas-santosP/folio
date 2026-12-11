import { FlashList } from "@shopify/flash-list";
import { Link, router } from "expo-router";
import { ArrowLeft, SlidersHorizontal } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import {
  buildDaysList,
  EmptyDayRow,
  MonthHeader,
  WrittenDayRow,
  type DaysListItem,
} from "@/features/days-list";
import { useEntriesRevision } from "@/features/entries";
import { showDayInJournal } from "@/features/pager/journal-date-channel";
import type { LocalDate } from "@/lib/dates";
import { iconSize, iconStroke, uiTypography } from "@/theme/tokens";

export default function DaysScreen() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const revision = useEntriesRevision();
  const [list, setList] = useState(buildDaysList);
  const [seenRevision, setSeenRevision] = useState(revision);
  if (seenRevision !== revision) {
    setSeenRevision(revision);
    setList(buildDaysList());
  }

  async function openDay(date: LocalDate) {
    if (await showDayInJournal(date)) {
      router.back();
      return;
    }
    router.dismissTo({ pathname: "/", params: { date } });
  }

  function renderItem({ item }: { item: DaysListItem }) {
    if (item.type === "month") {
      return <MonthHeader month={item.month} />;
    }
    if (item.type === "day") {
      return (
        <WrittenDayRow
          date={item.date}
          isToday={item.isToday}
          title={item.title}
          preview={item.preview}
          emotion={item.emotion}
          onPress={openDay}
        />
      );
    }
    return <EmptyDayRow date={item.date} isToday={item.isToday} onPress={openDay} />;
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("days.back")}
            onPress={() => router.back()}
            style={styles.iconButton}
          >
            <ArrowLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
          </Pressable>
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
        <Text accessibilityRole="header" style={styles.title}>
          {t("days.title")}
        </Text>
      </View>
      <FlashList
        data={list.items}
        renderItem={renderItem}
        keyExtractor={(item) => item.key}
        getItemType={(item) => item.type}
        stickyHeaderIndices={list.stickyHeaderIndices}
        contentContainerStyle={styles.listContent}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.paper,
  },
  header: {
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.md,
    gap: theme.spacing.xs,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  iconButton: {
    width: theme.spacing.touchTarget,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...uiTypography.screenTitle,
    paddingLeft: theme.spacing.md,
    color: theme.colors.ink,
  },
  listContent: {
    paddingBottom: theme.spacing.xl,
  },
}));
