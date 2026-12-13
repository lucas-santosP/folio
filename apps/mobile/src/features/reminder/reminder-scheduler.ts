import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import i18n from "@/i18n";

import {
  readReminderEnabled,
  readReminderTime,
  writeReminderEnabled,
  type ReminderTime,
} from "./reminder-preferences";

export const REMINDER_KIND = "daily-reminder";

const REMINDER_IDENTIFIER = "daily-reminder";
const REMINDER_CHANNEL_ID = "daily-reminder";

async function ensureReminderChannel(): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
    name: i18n.t("reminder.channelName"),
    importance: Notifications.AndroidImportance.DEFAULT,
    sound: null,
  });
}

async function hasNotificationPermission(): Promise<boolean> {
  const status = await Notifications.getPermissionsAsync();
  return status.granted;
}

export async function requestReminderPermission(): Promise<boolean> {
  await ensureReminderChannel();
  if (await hasNotificationPermission()) {
    return true;
  }
  const status = await Notifications.requestPermissionsAsync();
  return status.granted;
}

export async function cancelReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER);
}

export async function scheduleReminder(time: ReminderTime): Promise<void> {
  await ensureReminderChannel();
  await cancelReminder();
  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_IDENTIFIER,
    content: {
      title: i18n.t("reminder.notificationTitle"),
      body: i18n.t("reminder.notificationBody"),
      data: { kind: REMINDER_KIND },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: time.hour,
      minute: time.minute,
      channelId: REMINDER_CHANNEL_ID,
    },
  });
}

export async function syncReminderOnLaunch(): Promise<void> {
  if (!readReminderEnabled()) {
    return;
  }
  if (!(await hasNotificationPermission())) {
    writeReminderEnabled(false);
    await cancelReminder();
    return;
  }
  await scheduleReminder(readReminderTime());
}
