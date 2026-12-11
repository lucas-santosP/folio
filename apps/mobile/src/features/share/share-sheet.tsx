import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Share, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { BottomSheet } from "@/components/bottom-sheet";
import { toLocalDate, type LocalDate } from "@/lib/dates";
import { formatFullDate } from "@/lib/format";
import { dialog, opacity, radii, uiTypography } from "@/theme/tokens";

import {
  NothingToShareError,
  readDayShare,
  refreshDayShare,
  shareDay,
  stopSharingDay,
  type DayShare,
} from "./share-service";

type ShareSheetProps = {
  date: LocalDate;
  visible: boolean;
  onClose: () => void;
};

type Status = "idle" | "busy" | "failed" | "empty";

type SheetButtonProps = {
  label: string;
  tone: "primary" | "plain" | "danger";
  disabled: boolean;
  onPress: () => void;
};

function SheetButton({ label, tone, disabled, onPress }: SheetButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button(tone), disabled ? styles.disabled : null]}
    >
      <Text style={styles.buttonLabel(tone)}>{label}</Text>
    </Pressable>
  );
}

export function ShareSheet({ date, visible, onClose }: ShareSheetProps) {
  const { t } = useTranslation();
  const [share, setShare] = useState<DayShare | null>(() => readDayShare(date));
  const [status, setStatus] = useState<Status>("idle");
  const [shownFor, setShownFor] = useState({ date, visible });
  if (shownFor.date !== date || shownFor.visible !== visible) {
    setShownFor({ date, visible });
    setShare(readDayShare(date));
    setStatus("idle");
  }
  const busy = status === "busy";

  async function run(action: () => Promise<DayShare | null>) {
    setStatus("busy");
    try {
      setShare(await action());
      setStatus("idle");
    } catch (error) {
      setStatus(error instanceof NothingToShareError ? "empty" : "failed");
    }
  }

  function sendLink(url: string) {
    Share.share({ message: url }).catch(() => undefined);
  }

  return (
    <BottomSheet visible={visible} closeLabel={t("share.close")} onClose={onClose}>
      <Text accessibilityRole="header" style={styles.title}>
        {share ? t("share.sharedTitle") : t("share.title")}
      </Text>
      <Text style={styles.body}>{share ? t("share.sharedBody") : t("share.body")}</Text>
      {share ? (
        <Text selectable numberOfLines={2} style={styles.link}>
          {share.url}
        </Text>
      ) : null}
      {share ? (
        <Text style={styles.expiry}>
          {t("share.expires", {
            date: formatFullDate(toLocalDate(new Date(share.record.expiresAt))),
          })}
        </Text>
      ) : null}
      {share?.outdated ? <Text style={styles.note}>{t("share.outdated")}</Text> : null}
      {status === "failed" ? <Text style={styles.error}>{t("share.failed")}</Text> : null}
      {status === "empty" ? <Text style={styles.error}>{t("share.empty")}</Text> : null}
      <View style={styles.actions}>
        {share ? (
          <>
            <SheetButton
              label={t("share.send")}
              tone="primary"
              disabled={busy}
              onPress={() => sendLink(share.url)}
            />
            {share.outdated ? (
              <SheetButton
                label={t("share.update")}
                tone="plain"
                disabled={busy}
                onPress={() => run(() => refreshDayShare(date))}
              />
            ) : null}
            <SheetButton
              label={t("share.stop")}
              tone="danger"
              disabled={busy}
              onPress={() => run(() => stopSharingDay(date).then(() => null))}
            />
          </>
        ) : (
          <SheetButton
            label={busy ? t("share.creating") : t("share.create")}
            tone="primary"
            disabled={busy}
            onPress={() => run(() => shareDay(date))}
          />
        )}
        <SheetButton label={t("share.close")} tone="plain" disabled={false} onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  title: {
    ...uiTypography.dialogTitle,
    color: theme.colors.ink,
  },
  body: {
    ...uiTypography.dialogBody,
    color: theme.colors.inkMuted,
  },
  link: {
    ...uiTypography.settingCaption,
    color: theme.colors.ink,
    padding: theme.spacing.md,
    borderRadius: radii.button,
    backgroundColor: theme.colors.track,
  },
  expiry: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  note: {
    ...uiTypography.settingCaption,
    color: theme.colors.accent,
  },
  error: {
    ...uiTypography.settingCaption,
    color: theme.colors.danger,
  },
  actions: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  button: (tone: "primary" | "plain" | "danger") => ({
    minHeight: theme.spacing.touchTarget,
    minWidth: dialog.buttonMinWidth,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    borderRadius: radii.button,
    backgroundColor: tone === "primary" ? theme.colors.ink : theme.colors.track,
  }),
  buttonLabel: (tone: "primary" | "plain" | "danger") => ({
    ...uiTypography.button,
    color:
      tone === "primary"
        ? theme.colors.paper
        : tone === "danger"
          ? theme.colors.danger
          : theme.colors.ink,
  }),
  disabled: {
    opacity: opacity.busy,
  },
}));
