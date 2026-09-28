import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { useThemePreference, type ThemePreference } from "@/features/settings/preferences";
import { iconSize, iconStroke, radii, uiTypography } from "@/theme/tokens";

const themeOptions: {
  value: ThemePreference;
  labelKey: "settings.themeSystem" | "settings.themeLight" | "settings.themeDark";
}[] = [
  { value: "system", labelKey: "settings.themeSystem" },
  { value: "light", labelKey: "settings.themeLight" },
  { value: "dark", labelKey: "settings.themeDark" },
];

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [themePreference, setThemePreference] = useThemePreference();

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel={t("settings.back")}
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <ArrowLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
        </Pressable>
        <Text style={styles.title}>{t("settings.title")}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.section}>{t("settings.appearance")}</Text>
        <Text style={styles.settingTitle}>{t("settings.theme")}</Text>
        <View accessibilityRole="radiogroup" style={styles.track}>
          {themeOptions.map((option) => {
            const selected = option.value === themePreference;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setThemePreference(option.value)}
                style={styles.segment(selected)}
              >
                <Text style={styles.segmentLabel(selected)}>{t(option.labelKey)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.paper,
  },
  header: {
    paddingLeft: theme.spacing.md,
    paddingRight: theme.spacing.lg,
    paddingBottom: theme.spacing.sm,
    gap: theme.spacing.xs,
  },
  iconButton: {
    width: theme.spacing.touchTarget,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    ...uiTypography.screenTitle,
    paddingLeft: theme.spacing.md,
    color: theme.colors.ink,
  },
  body: {
    paddingHorizontal: theme.spacing.screen,
    paddingTop: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  section: {
    ...uiTypography.label,
    color: theme.colors.accent,
    paddingBottom: theme.spacing.sm,
  },
  settingTitle: {
    ...uiTypography.settingTitle,
    color: theme.colors.ink,
  },
  track: {
    flexDirection: "row",
    gap: theme.spacing.xs,
    padding: theme.spacing.xs,
    borderRadius: radii.segmentTrack,
    backgroundColor: theme.colors.track,
  },
  segment: (selected: boolean) => ({
    flex: 1,
    height: theme.spacing.touchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radii.segment,
    backgroundColor: selected ? theme.colors.segmentSelected : "transparent",
  }),
  segmentLabel: (selected: boolean) => ({
    ...uiTypography.button,
    color: selected ? theme.colors.onSegmentSelected : theme.colors.ink,
  }),
}));
