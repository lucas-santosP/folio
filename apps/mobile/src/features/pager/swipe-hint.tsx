import { ArrowRight } from "lucide-react-native";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { useMMKVBoolean } from "react-native-mmkv";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { storage, storageKeys } from "@/lib/storage";
import { iconSize, iconStroke, radii, swipeHint, uiTypography } from "@/theme/tokens";

export function useSwipeHintSeen(): boolean {
  const [seen] = useMMKVBoolean(storageKeys.swipeHintSeen, storage);
  return seen === true;
}

export function markSwipeHintSeen(): void {
  storage.set(storageKeys.swipeHintSeen, true);
}

type SwipeHintProps = {
  visible: boolean;
};

export function SwipeHint({ visible }: SwipeHintProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  useEffect(() => {
    if (!visible) {
      return;
    }
    const timer = setTimeout(markSwipeHintSeen, swipeHint.delay + swipeHint.visibleFor);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) {
    return null;
  }

  return (
    <Animated.View
      entering={FadeIn.delay(swipeHint.delay).duration(swipeHint.fadeDuration)}
      exiting={FadeOut.duration(swipeHint.fadeDuration)}
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={styles.pill}
    >
      <ArrowRight size={iconSize} strokeWidth={iconStroke} color={theme.colors.onToolbar} />
      <Text style={styles.label}>{t("journal.swipeHint")}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create((theme, runtime) => ({
  pill: {
    position: "absolute",
    alignSelf: "center",
    bottom: swipeHint.bottomOffset + runtime.insets.bottom,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    minHeight: theme.spacing.touchTarget,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: radii.pill,
    backgroundColor: theme.colors.toolbar,
  },
  label: {
    ...uiTypography.hint,
    color: theme.colors.onToolbar,
  },
}));
