import { Download, Upload, type LucideIcon } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { ConfirmDialog } from "@/components/confirm-dialog";
import {
  importBackupRows,
  listBackupRows,
  readExistingDates,
  type BackupRow,
} from "@/features/entries";
import { iconSize, iconStroke, opacity, settingsLayout, uiTypography } from "@/theme/tokens";

import { BackupTooLargeError, pickBackupText, shareBackupFile } from "./backup-files";
import { buildBackup, parseBackup } from "./backup-format";

type BackupDialog =
  | { kind: "none" }
  | { kind: "conflict"; rows: BackupRow[]; conflicts: number }
  | { kind: "invalid"; tooLarge: boolean }
  | { kind: "done"; count: number }
  | { kind: "exportFailed" };

type BackupRowButtonProps = {
  icon: LucideIcon;
  title: string;
  caption: string;
  disabled: boolean;
  onPress: () => void;
};

function BackupRowButton({ icon: Icon, title, caption, disabled, onPress }: BackupRowButtonProps) {
  const { theme } = useUnistyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={caption}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.row}
    >
      <Icon size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowCaption}>{caption}</Text>
      </View>
    </Pressable>
  );
}

export function BackupSection() {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<BackupDialog>({ kind: "none" });

  function closeDialog() {
    setDialog({ kind: "none" });
  }

  async function exportDiary() {
    setBusy(true);
    try {
      await shareBackupFile(buildBackup(listBackupRows()), t("settings.export"));
    } catch {
      setDialog({ kind: "exportFailed" });
    } finally {
      setBusy(false);
    }
  }

  function applyImport(rows: BackupRow[]) {
    importBackupRows(rows);
    setDialog({ kind: "done", count: rows.length });
  }

  async function importBackup() {
    setBusy(true);
    try {
      const text = await pickBackupText();
      if (text === null) {
        return;
      }
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        setDialog({ kind: "invalid", tooLarge: false });
        return;
      }
      const conflicts = readExistingDates(parsed.rows.map((row) => row.date)).length;
      if (conflicts > 0) {
        setDialog({ kind: "conflict", rows: parsed.rows, conflicts });
        return;
      }
      applyImport(parsed.rows);
    } catch (error) {
      setDialog({ kind: "invalid", tooLarge: error instanceof BackupTooLargeError });
    } finally {
      setBusy(false);
    }
  }

  return (
    <View>
      <BackupRowButton
        icon={Upload}
        title={t("settings.export")}
        caption={t("settings.exportCaption")}
        disabled={busy}
        onPress={exportDiary}
      />
      <View style={styles.divider} />
      <BackupRowButton
        icon={Download}
        title={t("settings.import")}
        caption={t("settings.importCaption")}
        disabled={busy}
        onPress={importBackup}
      />
      <ConfirmDialog
        visible={dialog.kind === "conflict"}
        title={t("dialogs.importConflictTitle", {
          count: dialog.kind === "conflict" ? dialog.conflicts : 0,
        })}
        body={t("dialogs.importConflictBody")}
        cancelLabel={t("dialogs.cancel")}
        confirmLabel={t("dialogs.overwrite")}
        tone="ink"
        onCancel={closeDialog}
        onConfirm={() => {
          if (dialog.kind === "conflict") {
            applyImport(dialog.rows);
          }
        }}
      />
      <ConfirmDialog
        visible={dialog.kind === "invalid"}
        title={t("dialogs.importInvalidTitle")}
        body={
          dialog.kind === "invalid" && dialog.tooLarge
            ? t("dialogs.importTooLargeBody")
            : t("dialogs.importInvalidBody")
        }
        confirmLabel={t("dialogs.ok")}
        tone="ink"
        onCancel={closeDialog}
        onConfirm={closeDialog}
      />
      <ConfirmDialog
        visible={dialog.kind === "done"}
        title={t("dialogs.importDoneTitle")}
        body={t("dialogs.importDoneBody", { count: dialog.kind === "done" ? dialog.count : 0 })}
        confirmLabel={t("dialogs.ok")}
        tone="ink"
        onCancel={closeDialog}
        onConfirm={closeDialog}
      />
      <ConfirmDialog
        visible={dialog.kind === "exportFailed"}
        title={t("dialogs.exportFailedTitle")}
        body={t("dialogs.exportFailedBody")}
        confirmLabel={t("dialogs.ok")}
        tone="ink"
        onCancel={closeDialog}
        onConfirm={closeDialog}
      />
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
  divider: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.settingsDivider,
  },
}));
