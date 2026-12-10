import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { today } from "@/lib/dates";
import { storage, storageKeys } from "@/lib/storage";

export const BACKUP_MAX_BYTES = 50 * 1024 * 1024;

export class BackupTooLargeError extends Error {}

export function backupFileName(): string {
  return `folio-backup-${today()}.json`;
}

function isPickerCancel(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  const message = error instanceof Error ? error.message : "";
  return (typeof code === "string" && code.includes("CANCEL")) || /cancel/i.test(message);
}

export async function saveBackupToDevice(text: string): Promise<string | null> {
  let directory: Directory;
  try {
    directory = await Directory.pickDirectoryAsync(storage.getString(storageKeys.backupFolder));
  } catch (error) {
    if (isPickerCancel(error)) {
      return null;
    }
    throw error;
  }
  storage.set(storageKeys.backupFolder, directory.uri);
  const file = directory.createFile(backupFileName(), "application/json");
  file.write(text);
  return file.name;
}

function backupDirectory(): Directory {
  return new Directory(Paths.cache, "backup");
}

export async function shareBackupFile(text: string, dialogTitle: string): Promise<void> {
  const directory = backupDirectory();
  if (directory.exists) {
    directory.delete();
  }
  directory.create();
  const file = new File(directory, backupFileName());
  file.create();
  file.write(text);
  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    UTI: "public.json",
    dialogTitle,
  });
}

export async function pickBackupText(): Promise<string | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "application/octet-stream", "text/plain"],
    copyToCacheDirectory: true,
    multiple: false,
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) {
    return null;
  }
  const file = new File(asset.uri);
  try {
    if ((asset.size ?? file.size ?? 0) > BACKUP_MAX_BYTES) {
      throw new BackupTooLargeError();
    }
    return await file.text();
  } finally {
    if (file.exists) {
      file.delete();
    }
  }
}
