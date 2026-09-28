import { Redirect } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import {
  DiaryEditor,
  FormattingToolbar,
  type EditorHandle,
  type EditorStyleState,
} from "@/features/editor";
import { DayHeader } from "@/features/pager/day-header";
import { DayPager } from "@/features/pager/day-pager";
import { Paper } from "@/features/pager/paper";
import { spikeSeed } from "@/features/pager/spike-content";
import { useFontScale } from "@/features/settings/preferences";
import { addDays, compareLocalDates, daysBetween, today, type LocalDate } from "@/lib/dates";
import { radii, uiTypography } from "@/theme/tokens";

const spikeContents = new Map<LocalDate, string>();

export default function SpikeScreen() {
  const { t } = useTranslation();
  const [fontScale] = useFontScale();
  const [currentDay] = useState(today);
  const earliest = addDays(currentDay, -14);
  const [date, setDate] = useState<LocalDate>(currentDay);
  const [focused, setFocused] = useState(false);
  const [styleState, setStyleState] = useState<EditorStyleState | null>(null);
  const [showMarkdown, setShowMarkdown] = useState(false);
  const editorRef = useRef<EditorHandle | null>(null);
  const [preview, setPreview] = useState(() => spikeSeed(0));

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  function contentFor(day: LocalDate): string {
    const stored = spikeContents.get(day);
    if (stored !== undefined) {
      return stored;
    }
    return spikeSeed(daysBetween(day, currentDay));
  }

  function changeDate(next: LocalDate) {
    editorRef.current?.blur();
    setDate(next);
    setPreview(contentFor(next));
  }

  function renderPage(day: LocalDate, isCurrent: boolean) {
    const isToday = day === currentDay;
    return (
      <View style={styles.page}>
        <DayHeader
          date={day}
          today={currentDay}
          canGoBack={compareLocalDates(day, earliest) > 0}
          onPrevious={() => changeDate(addDays(day, -1))}
          onNext={() => changeDate(addDays(day, 1))}
        />
        <DiaryEditor
          editorRef={isCurrent ? editorRef : undefined}
          initialMarkdown={contentFor(day)}
          placeholder={isToday ? t("journal.placeholderToday") : t("journal.placeholderPast")}
          fontScale={fontScale}
          editable={isCurrent}
          onChangeMarkdown={(markdown) => {
            spikeContents.set(day, markdown);
            if (isCurrent) {
              setPreview(markdown);
            }
          }}
          onFocusChange={isCurrent ? setFocused : undefined}
          onStyleStateChange={isCurrent ? setStyleState : undefined}
        />
      </View>
    );
  }

  return (
    <Paper>
      <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
        <DayPager
          date={date}
          earliest={earliest}
          latest={currentDay}
          swipeEnabled={!focused}
          onDateChange={changeDate}
          renderPage={renderPage}
        />
        {showMarkdown && !focused ? (
          <ScrollView style={styles.markdownPanel}>
            <Text style={styles.markdownText}>{preview}</Text>
          </ScrollView>
        ) : null}
        {focused ? null : (
          <Pressable onPress={() => setShowMarkdown(!showMarkdown)} style={styles.debugButton}>
            <Text style={styles.debugLabel}>
              {showMarkdown ? t("spike.hideMarkdown") : t("spike.showMarkdown")}
            </Text>
          </Pressable>
        )}
      </SafeAreaView>
      {focused ? (
        <KeyboardStickyView style={styles.toolbarDock}>
          <FormattingToolbar editorRef={editorRef} state={styleState} />
        </KeyboardStickyView>
      ) : null}
    </Paper>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
  },
  page: {
    flex: 1,
  },
  toolbarDock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  markdownPanel: {
    maxHeight: 220,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: radii.button,
    backgroundColor: theme.colors.track,
  },
  markdownText: {
    fontFamily: "monospace",
    fontSize: 12,
    color: theme.colors.ink,
  },
  debugButton: {
    alignSelf: "center",
    marginBottom: theme.spacing.sm,
    paddingHorizontal: theme.spacing.lg,
    minHeight: theme.spacing.touchTarget,
    justifyContent: "center",
    borderRadius: radii.pill,
    backgroundColor: theme.colors.toolbar,
  },
  debugLabel: {
    ...uiTypography.hint,
    color: theme.colors.onToolbar,
  },
}));
