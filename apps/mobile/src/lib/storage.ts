import { createMMKV } from "react-native-mmkv";

export const storage = createMMKV({ id: "folio-preferences" });

export const storageKeys = {
  theme: "theme",
  fontScale: "fontScale",
  language: "language",
  firstOpenDate: "firstOpenDate",
  swipeHintSeen: "swipeHintSeen",
  devSeeded: "devSeeded",
  backupFolder: "backupFolder",
  shareSession: "shareSession",
  reminderEnabled: "reminderEnabled",
  reminderTime: "reminderTime",
} as const;
