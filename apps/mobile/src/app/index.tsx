import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { AppState, Pressable, ScrollView, Text, View } from "react-native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  ContentPreview,
  DiaryEditor,
  FormattingToolbar,
  isEmptyContent,
  parseContent,
  readEditorContent,
  toMarkdown,
  useDiaryEditor,
  useEditorFocus,
  type DiaryEditorBridge,
} from "@/features/editor";
import { EmotionPicker } from "@/features/emotions";
import { DayHeader } from "@/features/pager/day-header";
import { DayPager } from "@/features/pager/day-pager";
import { registerJournalDateHandler } from "@/features/pager/journal-date-channel";
import { Paper } from "@/features/pager/paper";
import { markSwipeHintSeen, SwipeHint, useSwipeHintSeen } from "@/features/pager/swipe-hint";
import {
  deleteEntry,
  readDayRecord,
  readEarliestReachableDay,
  readEntryContent,
  readEntryEmotion,
  saveEntryContent,
  saveEntryEmotion,
  useEntriesRevision,
} from "@/features/entries";
import { useReminderTaps } from "@/features/reminder";
import { useFontScale } from "@/features/settings/preferences";
import {
  ShareSheet,
  isSharingAvailable,
  pruneExpiredShares,
  readDayShare,
  stopSharingDay,
  useSharesRevision,
} from "@/features/share";
import { compareLocalDates, isLocalDate, today, type LocalDate } from "@/lib/dates";
import type { EmotionKey } from "@/lib/emotions";
import { formatFullDate } from "@/lib/format";
import type { FontScaleKey } from "@/theme/tokens";
import { radii, uiTypography } from "@/theme/tokens";

const FLUSH_TIMEOUT_MS = 1500;

type DebugView = "none" | "json" | "markdown";

type LivePageProps = {
  day: LocalDate;
  placeholder: string;
  fontScale: FontScaleKey;
  onEditor: (editor: DiaryEditorBridge | null) => void;
  onFocusChange: (focused: boolean) => void;
  onContent: (content: string) => void;
};

function LivePage({
  day,
  placeholder,
  fontScale,
  onEditor,
  onFocusChange,
  onContent,
}: LivePageProps) {
  const [initialContent] = useState(() => readEntryContent(day));
  const editor = useDiaryEditor({
    initialContent,
    placeholder,
    fontScale,
    onChangeContent: (content) => {
      saveEntryContent(day, content);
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

type NeighbourPageProps = {
  day: LocalDate;
  today: LocalDate;
  canGoBack: boolean;
  placeholder: string;
  fontScale: FontScaleKey;
  turnPage: (delta: -1 | 1) => void;
  onOpenDays: () => void;
};

function NeighbourPage({
  day,
  today: currentDay,
  canGoBack,
  placeholder,
  fontScale,
  turnPage,
  onOpenDays,
}: NeighbourPageProps) {
  const [record] = useState(() => readDayRecord(day));
  return (
    <View style={styles.page}>
      <DayHeader
        date={day}
        today={currentDay}
        canGoBack={canGoBack}
        onPrevious={() => turnPage(-1)}
        onNext={() => turnPage(1)}
        onOpenDays={onOpenDays}
        canDelete={!isEmptyContent(record.content) || record.emotion !== null}
        emotion={record.emotion}
      />
      <ContentPreview content={record.content} placeholder={placeholder} fontScale={fontScale} />
    </View>
  );
}

export default function JournalScreen() {
  const { t } = useTranslation();
  const [fontScale] = useFontScale();
  const [currentDay, setCurrentDay] = useState(today);
  const [earliest, setEarliest] = useState(readEarliestReachableDay);
  const [date, setDate] = useState<LocalDate>(currentDay);
  const [focused, setFocused] = useState(false);
  const [editor, setEditor] = useState<DiaryEditorBridge | null>(null);
  const [debugView, setDebugView] = useState<DebugView>("none");
  const [stored, setStored] = useState(() => readEntryContent(currentDay));
  const [emotion, setEmotion] = useState<EmotionKey | null>(() => readEntryEmotion(currentDay));
  const [pickingEmotion, setPickingEmotion] = useState(false);
  const [sharingOpen, setSharingOpen] = useState(false);
  useSharesRevision();
  const sharingAvailable = isSharingAvailable();
  const isShared = sharingAvailable && readDayShare(date) !== null;
  const params = useLocalSearchParams<{ date?: string }>();
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [pageVersion, setPageVersion] = useState(0);
  const revision = useEntriesRevision();
  const [seenRevision, setSeenRevision] = useState(revision);
  if (seenRevision !== revision) {
    setSeenRevision(revision);
    setStored(readEntryContent(date));
    setEmotion(readEntryEmotion(date));
    setEarliest(readEarliestReachableDay());
  }
  if (params.date !== undefined && today() !== currentDay) {
    setCurrentDay(today());
  }
  useReminderTaps();
  const swipeHintSeen = useSwipeHintSeen();
  const showSwipeHint = !swipeHintSeen && date === currentDay && !focused && isEmptyContent(stored);

  async function flushCurrentPage() {
    if (!editor) {
      return;
    }
    const content = await readEditorContent(editor, FLUSH_TIMEOUT_MS);
    if (content !== null) {
      saveEntryContent(date, content);
    }
  }

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        const now = today();
        if (now !== currentDay) {
          setCurrentDay(now);
        }
      }
    });
    return () => subscription.remove();
  }, [currentDay]);

  function changeDate(next: LocalDate, flush: boolean = true): Promise<void> {
    markSwipeHintSeen();
    const flushed = flush ? flushCurrentPage() : Promise.resolve();
    return flushed.finally(() => {
      editor?.blur();
      setFocused(false);
      setDate(next);
      setStored(readEntryContent(next));
      setEmotion(readEntryEmotion(next));
    });
  }

  function openRequestedDay(requested: LocalDate): Promise<boolean> {
    if (requested === date) {
      return Promise.resolve(true);
    }
    if (
      compareLocalDates(requested, earliest) < 0 ||
      compareLocalDates(requested, currentDay) > 0
    ) {
      return Promise.resolve(false);
    }
    return changeDate(requested, false).then(() => true);
  }

  const openDayRef = useRef<(requested: LocalDate) => Promise<boolean>>(() =>
    Promise.resolve(false),
  );
  useEffect(() => {
    openDayRef.current = openRequestedDay;
  });

  useEffect(() => {
    pruneExpiredShares();
  }, []);

  useEffect(() => {
    registerJournalDateHandler((requested) => openDayRef.current(requested));
    return () => registerJournalDateHandler(null);
  }, []);

  useEffect(() => {
    const requested = params.date;
    if (!requested) {
      return;
    }
    router.setParams({ date: undefined });
    if (
      isLocalDate(requested) &&
      requested !== date &&
      compareLocalDates(requested, earliest) >= 0 &&
      compareLocalDates(requested, currentDay) <= 0
    ) {
      changeDate(requested);
    }
  });

  function openDays() {
    flushCurrentPage().finally(() => {
      editor?.blur();
      router.push("/days");
    });
  }

  function requestDelete() {
    editor?.blur();
    setConfirmingDelete(true);
  }

  function confirmDelete() {
    setConfirmingDelete(false);
    setFocused(false);
    setPageVersion((version) => version + 1);
    if (isShared) {
      stopSharingDay(date).catch(() => undefined);
    }
    deleteEntry(date);
    setStored("");
    setEmotion(null);
  }

  function openShareSheet() {
    flushCurrentPage().finally(() => {
      editor?.blur();
      setSharingOpen(true);
    });
  }

  function openEmotionPicker() {
    editor?.blur();
    setPickingEmotion(true);
  }

  function chooseEmotion(next: EmotionKey | null) {
    setPickingEmotion(false);
    saveEntryEmotion(date, next);
    setEmotion(next);
  }

  function placeholderFor(day: LocalDate): string {
    return day === currentDay ? t("journal.placeholderToday") : t("journal.placeholderPast");
  }

  function renderPage(day: LocalDate, isCurrent: boolean, turnPage: (delta: -1 | 1) => void) {
    const canGoBack = compareLocalDates(day, earliest) > 0;
    if (!isCurrent) {
      return (
        <NeighbourPage
          key={`${day}-${revision}-${pageVersion}`}
          day={day}
          today={currentDay}
          canGoBack={canGoBack}
          placeholder={placeholderFor(day)}
          fontScale={fontScale}
          turnPage={turnPage}
          onOpenDays={openDays}
        />
      );
    }
    return (
      <View style={styles.page}>
        <DayHeader
          date={day}
          today={currentDay}
          canGoBack={canGoBack}
          onPrevious={() => turnPage(-1)}
          onNext={() => turnPage(1)}
          onOpenDays={openDays}
          canDelete={!isEmptyContent(stored) || emotion !== null}
          onDelete={requestDelete}
          emotion={emotion}
          onPickEmotion={openEmotionPicker}
          canShare={sharingAvailable && (isShared || !isEmptyContent(stored) || emotion !== null)}
          isShared={isShared}
          onShare={openShareSheet}
        />
        <LivePage
          key={`${day}-${pageVersion}-${revision}`}
          day={day}
          placeholder={placeholderFor(day)}
          fontScale={fontScale}
          onEditor={setEditor}
          onFocusChange={setFocused}
          onContent={setStored}
        />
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
        {__DEV__ && debugView !== "none" && !focused ? (
          <ScrollView style={styles.debugPanel}>
            <Text style={styles.debugText}>
              {debugView === "json"
                ? JSON.stringify(parseContent(stored), null, 1)
                : toMarkdown(stored)}
            </Text>
          </ScrollView>
        ) : null}
        {!__DEV__ || focused ? null : (
          <Pressable onPress={cycleDebugView} style={styles.debugButton}>
            <Text style={styles.debugLabel}>
              {debugView === "none"
                ? t("debug.showJson")
                : debugView === "json"
                  ? t("debug.showMarkdown")
                  : t("debug.hideDebug")}
            </Text>
          </Pressable>
        )}
      </SafeAreaView>
      <SwipeHint visible={showSwipeHint} />
      <ConfirmDialog
        visible={confirmingDelete}
        title={t("dialogs.deleteDayTitle")}
        body={t("dialogs.deleteDayBody", { date: formatFullDate(date) })}
        cancelLabel={t("dialogs.cancel")}
        confirmLabel={t("dialogs.deleteDayConfirm")}
        tone="danger"
        onCancel={() => setConfirmingDelete(false)}
        onConfirm={confirmDelete}
      />
      {sharingAvailable ? (
        <ShareSheet date={date} visible={sharingOpen} onClose={() => setSharingOpen(false)} />
      ) : null}
      <EmotionPicker
        visible={pickingEmotion}
        selected={emotion}
        onSelect={chooseEmotion}
        onClose={() => setPickingEmotion(false)}
      />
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
