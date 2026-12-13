import { useMMKVBoolean, useMMKVString } from "react-native-mmkv";

import { storage, storageKeys } from "@/lib/storage";

export type ReminderTime = {
  hour: number;
  minute: number;
};

export const defaultReminderTime: ReminderTime = { hour: 21, minute: 0 };

const TIME_PATTERN = /^(\d{2}):(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function parseReminderTime(value: string | undefined): ReminderTime {
  const match = value ? TIME_PATTERN.exec(value) : null;
  if (!match) {
    return defaultReminderTime;
  }
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) {
    return defaultReminderTime;
  }
  return { hour, minute };
}

export function serializeReminderTime(time: ReminderTime): string {
  return `${pad(time.hour)}:${pad(time.minute)}`;
}

export function readReminderEnabled(): boolean {
  return storage.getBoolean(storageKeys.reminderEnabled) ?? false;
}

export function writeReminderEnabled(enabled: boolean): void {
  storage.set(storageKeys.reminderEnabled, enabled);
}

export function readReminderTime(): ReminderTime {
  return parseReminderTime(storage.getString(storageKeys.reminderTime));
}

export function useReminderEnabled(): boolean {
  const [value] = useMMKVBoolean(storageKeys.reminderEnabled, storage);
  return value ?? false;
}

export function useReminderTime(): [ReminderTime, (time: ReminderTime) => void] {
  const [value, setValue] = useMMKVString(storageKeys.reminderTime, storage);
  function update(time: ReminderTime) {
    setValue(serializeReminderTime(time));
  }
  return [parseReminderTime(value), update];
}
