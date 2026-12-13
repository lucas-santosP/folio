import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { Bell, Clock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, Pressable, Switch, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { formatTimeOfDay } from "@/lib/format";
import { iconSize, iconStroke, opacity, settingsLayout, uiTypography } from "@/theme/tokens";

import {
  useReminderEnabled,
  useReminderTime,
  writeReminderEnabled,
  type ReminderTime,
} from "./reminder-preferences";
import { cancelReminder, requestReminderPermission, scheduleReminder } from "./reminder-scheduler";

type ReminderNotice = "none" | "denied" | "failed";

function timeToDate(time: ReminderTime): Date {
  const date = new Date();
  date.setHours(time.hour, time.minute, 0, 0);
  return date;
}

function dateToTime(date: Date): ReminderTime {
  return { hour: date.getHours(), minute: date.getMinutes() };
}

export function ReminderSection() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const enabled = useReminderEnabled();
  const [time, setTime] = useReminderTime();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<ReminderNotice>("none");

  async function turnOn() {
    setBusy(true);
    try {
      const allowed = await requestReminderPermission();
      if (!allowed) {
        writeReminderEnabled(false);
        setNotice("denied");
        return;
      }
      await scheduleReminder(time);
      writeReminderEnabled(true);
      setNotice("none");
    } catch {
      writeReminderEnabled(false);
      setNotice("failed");
    } finally {
      setBusy(false);
    }
  }

  function turnOff() {
    writeReminderEnabled(false);
    setNotice("none");
    cancelReminder().catch(() => undefined);
  }

  function toggle(next: boolean) {
    if (busy) {
      return;
    }
    if (next) {
      turnOn();
      return;
    }
    turnOff();
  }

  function changeTime(next: ReminderTime) {
    setTime(next);
    scheduleReminder(next).catch(() => setNotice("failed"));
  }

  function handlePicked(event: DateTimePickerEvent, picked?: Date) {
    if (event.type !== "set" || !picked) {
      return;
    }
    changeTime(dateToTime(picked));
  }

  function openTimePicker() {
    DateTimePickerAndroid.open({
      value: timeToDate(time),
      mode: "time",
      onChange: handlePicked,
    });
  }

  const formattedTime = formatTimeOfDay(time.hour, time.minute);

  return (
    <View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={t("reminder.title")}
        accessibilityHint={t("reminder.caption")}
        accessibilityState={{ checked: enabled, disabled: busy }}
        disabled={busy}
        onPress={() => toggle(!enabled)}
        style={styles.row}
      >
        <Bell size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle}>{t("reminder.title")}</Text>
          <Text style={styles.rowCaption}>{t("reminder.caption")}</Text>
        </View>
        <Switch
          value={enabled}
          disabled={busy}
          onValueChange={toggle}
          importantForAccessibility="no-hide-descendants"
          trackColor={{ false: theme.colors.inkMuted, true: theme.colors.accent }}
          thumbColor={theme.colors.paper}
        />
      </Pressable>
      {notice !== "none" ? (
        <View style={styles.notice}>
          <Text style={styles.rowCaption}>
            {notice === "denied" ? t("reminder.permissionDenied") : t("reminder.failed")}
          </Text>
          {notice === "denied" ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => Linking.openSettings()}
              style={styles.link}
            >
              <Text style={styles.linkText}>{t("reminder.openSettings")}</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      {enabled ? (
        <>
          <View style={styles.divider} />
          {Platform.OS === "android" ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("reminder.timeLabel", { time: formattedTime })}
              onPress={openTimePicker}
              style={styles.row}
            >
              <Clock size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t("reminder.time")}</Text>
                <Text style={styles.rowCaption}>{t("reminder.timeCaption")}</Text>
              </View>
              <Text style={styles.time}>{formattedTime}</Text>
            </Pressable>
          ) : (
            <View style={styles.row}>
              <Clock size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
              <View style={styles.rowText}>
                <Text style={styles.rowTitle}>{t("reminder.time")}</Text>
              </View>
              <DateTimePicker
                value={timeToDate(time)}
                mode="time"
                display="compact"
                onChange={handlePicked}
              />
            </View>
          )}
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    minHeight: settingsLayout.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
  },
  rowText: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  rowTitle: {
    ...uiTypography.settingTitle,
    color: theme.colors.ink,
  },
  rowCaption: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  time: {
    ...uiTypography.button,
    color: theme.colors.accent,
  },
  notice: {
    gap: theme.spacing.xs,
    paddingBottom: theme.spacing.sm,
  },
  link: {
    alignSelf: "flex-start",
    minHeight: theme.spacing.touchTarget,
    justifyContent: "center",
  },
  linkText: {
    ...uiTypography.hint,
    color: theme.colors.accent,
    textDecorationLine: "underline",
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.settingsDivider,
  },
}));
