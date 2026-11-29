import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import {
  ContentPreview,
  DiaryEditor,
  FormattingToolbar,
  toMarkdown,
  useDiaryEditor,
  useEditorFocus,
  type DiaryEditorBridge,
} from "@/features/editor";
import { DayHeader } from "@/features/pager/day-header";
import { DayPager } from "@/features/pager/day-pager";
import { Paper } from "@/features/pager/paper";
import { spikeSeed } from "@/features/pager/spike-content";
import { useFontScale } from "@/features/settings/preferences";
import { addDays, compareLocalDates, daysBetween, today, type LocalDate } from "@/lib/dates";
import type { FontScaleKey } from "@/theme/tokens";
import { radii, uiTypography } from "@/theme/tokens";

type DebugView = "none" | "json" | "markdown";

const spikeContents = new Map<LocalDate, string>();

function contentFor(day: LocalDate, currentDay: LocalDate): string {
  const stored = spikeContents.get(day);
  if (stored !== undefined) {
    return stored;
  }
  return spikeSeed(daysBetween(day, currentDay));
}

type LivePageProps = {
  day: LocalDate;
  currentDay: LocalDate;
  placeholder: string;
  fontScale: FontScaleKey;
  onEditor: (editor: DiaryEditorBridge | null) => void;
  onFocusChange: (focused: boolean) => void;
  onContent: (content: string) => void;
};

function LivePage({
  day,
  currentDay,
  placeholder,
  fontScale,
  onEditor,
  onFocusChange,
  onContent,
}: LivePageProps) {
  const [initialContent] = useState(() => contentFor(day, currentDay));
  const editor = useDiaryEditor({
    initialContent,
    placeholder,
    fontScale,
    onChangeContent: (content) => {
      spikeContents.set(day, content);
      onContent(content);
    },
  });
  const focused = useEditorFocus(editor);

  useEffect(() => {
    onEditor(editor);
    return () => onEditor(null);
  }, [editor, onEditor]);

  useEffect(() => {
    onFocusChange(focused);
  }, [focused, onFocusChange]);

  return (
    <DiaryEditor
      editor={editor}
      fallback={
        <ContentPreview content={initialContent} placeholder={placeholder} fontScale={fontScale} />
      }
    />
  );
}

export default function SpikeScreen() {
  const { t } = useTranslation();
  const [fontScale] = useFontScale();
  const [currentDay] = useState(today);
  const earliest = addDays(currentDay, -14);
  const [date, setDate] = useState<LocalDate>(currentDay);
  const [focused, setFocused] = useState(false);
  const [editor, setEditor] = useState<DiaryEditorBridge | null>(null);
  const [debugView, setDebugView] = useState<DebugView>("none");
  const [stored, setStored] = useState(() => contentFor(currentDay, currentDay));

  if (!__DEV__) {
    return <Redirect href="/" />;
  }

  function changeDate(next: LocalDate) {
    editor?.blur();
    setFocused(false);
    setDate(next);
    setStored(contentFor(next, currentDay));
  }

  function placeholderFor(day: LocalDate): string {
    return day === currentDay ? t("journal.placeholderToday") : t("journal.placeholderPast");
  }

  function renderPage(day: LocalDate, isCurrent: boolean) {
    return (
      <View style={styles.page}>
        <DayHeader
          date={day}
          today={currentDay}
          canGoBack={compareLocalDates(day, earliest) > 0}
          onPrevious={() => changeDate(addDays(day, -1))}
          onNext={() => changeDate(addDays(day, 1))}
        />
        {isCurrent ? (
          <LivePage
            day={day}
            currentDay={currentDay}
            placeholder={placeholderFor(day)}
            fontScale={fontScale}
            onEditor={setEditor}
            onFocusChange={setFocused}
            onContent={setStored}
          />
        ) : (
          <ContentPreview
            content={contentFor(day, currentDay)}
            placeholder={placeholderFor(day)}
            fontScale={fontScale}
          />
        )}
      </View>
    );
  }

  function cycleDebugView() {
    setDebugView(debugView === "none" ? "json" : debugView === "json" ? "markdown" : "none");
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
        {debugView !== "none" && !focused ? (
          <ScrollView style={styles.debugPanel}>
            <Text style={styles.debugText}>
              {debugView === "json"
                ? JSON.stringify(JSON.parse(stored || "{}"), null, 1)
                : toMarkdown(stored)}
            </Text>
          </ScrollView>
        ) : null}
        {focused ? null : (
          <Pressable onPress={cycleDebugView} style={styles.debugButton}>
            <Text style={styles.debugLabel}>
              {debugView === "none"
                ? t("spike.showJson")
                : debugView === "json"
                  ? t("spike.showMarkdown")
                  : t("spike.hideDebug")}
            </Text>
          </Pressable>
        )}
      </SafeAreaView>
      {focused && editor ? (
        <KeyboardStickyView style={styles.toolbarDock}>
          <FormattingToolbar editor={editor} />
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
  debugPanel: {
    maxHeight: 220,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.sm,
    padding: theme.spacing.md,
    borderRadius: radii.button,
    backgroundColor: theme.colors.track,
  },
  debugText: {
    fontFamily: "monospace",
    fontSize: 11,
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
