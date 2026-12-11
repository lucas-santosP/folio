import { Check } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { BottomSheet } from "@/components/bottom-sheet";
import { emotionPairs, type EmotionKey } from "@/lib/emotions";
import { dialog, emotionMarker, iconStroke, radii, uiTypography } from "@/theme/tokens";

import { EmotionDot } from "./emotion-dot";

type EmotionPickerProps = {
  visible: boolean;
  selected: EmotionKey | null;
  onSelect: (emotion: EmotionKey | null) => void;
  onClose: () => void;
};

export function EmotionPicker({ visible, selected, onSelect, onClose }: EmotionPickerProps) {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <BottomSheet visible={visible} closeLabel={t("emotions.close")} onClose={onClose}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("emotions.pickerTitle")}
      </Text>
      <Text style={styles.caption}>{t("emotions.pickerCaption")}</Text>
      <View accessibilityRole="radiogroup" style={styles.grid}>
        {emotionPairs.map((pair) => (
          <View key={pair[0]} style={styles.pairRow}>
            {pair.map((emotion) => {
              const isSelected = emotion === selected;
              return (
                <Pressable
                  key={emotion}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => onSelect(emotion)}
                  style={styles.option(isSelected)}
                >
                  <EmotionDot emotion={emotion} size={emotionMarker.dotLarge} />
                  <Text style={styles.optionLabel}>{t(`emotions.${emotion}`)}</Text>
                  {isSelected ? (
                    <Check
                      size={emotionMarker.checkSize}
                      strokeWidth={iconStroke}
                      color={theme.colors.ink}
                    />
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      <View style={styles.actions}>
        {selected ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => onSelect(null)}
            style={styles.button}
          >
            <Text style={styles.buttonLabel}>{t("emotions.clear")}</Text>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" onPress={onClose} style={styles.button}>
          <Text style={styles.buttonLabel}>{t("emotions.close")}</Text>
        </Pressable>
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create((theme) => ({
  title: {
    ...uiTypography.dialogTitle,
    color: theme.colors.ink,
  },
  caption: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  grid: {
    gap: theme.spacing.sm,
    marginTop: theme.spacing.sm,
  },
  pairRow: {
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  option: (isSelected: boolean) => ({
    flex: 1,
    minHeight: emotionMarker.optionHeight,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md,
    paddingHorizontal: theme.spacing.lg,
    borderRadius: radii.button,
    borderWidth: emotionMarker.selectedBorder,
    borderColor: isSelected ? theme.colors.ink : "transparent",
    backgroundColor: theme.colors.track,
  }),
  optionLabel: {
    ...uiTypography.settingTitle,
    flex: 1,
    color: theme.colors.ink,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  button: {
    minHeight: theme.spacing.touchTarget,
    minWidth: dialog.buttonMinWidth,
    paddingHorizontal: theme.spacing.lg,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.button,
  },
  buttonLabel: {
    ...uiTypography.button,
    color: theme.colors.ink,
  },
}));
