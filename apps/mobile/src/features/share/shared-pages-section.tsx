import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { toLocalDate, type LocalDate } from "@/lib/dates";
import { formatFullDate, formatFullDateTitle } from "@/lib/format";
import { opacity, settingsLayout, uiTypography } from "@/theme/tokens";

import { useSharesRevision } from "./share-events";
import { listDayShares, pruneExpiredShares, stopSharingDay } from "./share-service";

export function SharedPagesSection() {
  const { t } = useTranslation();
  useSharesRevision();
  const shares = listDayShares();
  const [busyDate, setBusyDate] = useState<LocalDate | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    pruneExpiredShares();
  }, []);

  async function stop(date: LocalDate) {
    setBusyDate(date);
    setFailed(false);
    try {
      await stopSharingDay(date);
    } catch {
      setFailed(true);
    } finally {
      setBusyDate(null);
    }
  }

  if (shares.length === 0) {
    return <Text style={styles.empty}>{t("share.settingsEmpty")}</Text>;
  }

  return (
    <View>
      {shares.map((share, index) => {
        const label = formatFullDateTitle(share.record.date);
        const busy = busyDate === share.record.date;
        return (
          <View key={share.record.date}>
            {index > 0 ? <View style={styles.divider} /> : null}
            <View style={styles.row}>
              <View style={styles.text}>
                <Text style={styles.date}>{label}</Text>
                <Text style={styles.caption}>
                  {t("share.expires", {
                    date: formatFullDate(toLocalDate(new Date(share.record.expiresAt))),
                  })}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("share.settingsStop", { date: label })}
                accessibilityState={{ disabled: busy }}
                disabled={busy}
                onPress={() => stop(share.record.date)}
                style={[styles.stop, busy ? styles.busy : null]}
              >
                <Text style={styles.stopLabel}>{t("share.stop")}</Text>
              </Pressable>
            </View>
          </View>
        );
      })}
      {failed ? <Text style={styles.error}>{t("share.failed")}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  row: {
    minHeight: settingsLayout.rowMinHeight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
  },
  text: {
    flex: 1,
    gap: theme.spacing.xxs,
  },
  date: {
    ...uiTypography.settingTitle,
    color: theme.colors.ink,
  },
  caption: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  stop: {
    minHeight: theme.spacing.touchTarget,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.sm,
  },
  stopLabel: {
    ...uiTypography.button,
    color: theme.colors.danger,
  },
  busy: {
    opacity: opacity.busy,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.settingsDivider,
  },
  empty: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  error: {
    ...uiTypography.settingCaption,
    color: theme.colors.danger,
  },
}));
