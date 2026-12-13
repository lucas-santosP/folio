import { SOURCE_CODE_URL } from "@folio/shared";
import Constants from "expo-constants";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { BackupSection } from "@/features/backup";
import { ReminderSection } from "@/features/reminder";
import { SharedPagesSection, isSharingAvailable } from "@/features/share";
import {
  useFontScale,
  useLanguagePreference,
  useThemePreference,
  type ThemePreference,
} from "@/features/settings/preferences";
import { SegmentedControl } from "@/features/settings/segmented-control";
import type { LanguagePreference } from "@/i18n";
import {
  editorTypography,
  fontFamilies,
  fontScaleGlyph,
  iconSize,
  iconStroke,
  opacity,
  settingsLayout,
  uiTypography,
  type FontScaleKey,
} from "@/theme/tokens";

const themeOptions: {
  value: ThemePreference;
  labelKey: "settings.themeSystem" | "settings.themeLight" | "settings.themeDark";
}[] = [
  { value: "system", labelKey: "settings.themeSystem" },
  { value: "light", labelKey: "settings.themeLight" },
  { value: "dark", labelKey: "settings.themeDark" },
];

const languageOptions: {
  value: LanguagePreference;
  labelKey: "settings.languageSystem" | "settings.languageEnglish" | "settings.languagePortuguese";
}[] = [
  { value: "system", labelKey: "settings.languageSystem" },
  { value: "en", labelKey: "settings.languageEnglish" },
  { value: "pt-BR", labelKey: "settings.languagePortuguese" },
];

const fontScaleOptions: {
  value: FontScaleKey;
  labelKey:
    | "settings.textSizeSmall"
    | "settings.textSizeMedium"
    | "settings.textSizeLarge"
    | "settings.textSizeExtraLarge";
}[] = [
  { value: "s", labelKey: "settings.textSizeSmall" },
  { value: "m", labelKey: "settings.textSizeMedium" },
  { value: "l", labelKey: "settings.textSizeLarge" },
  { value: "xl", labelKey: "settings.textSizeExtraLarge" },
];

export default function SettingsScreen() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();
  const [themePreference, setThemePreference] = useThemePreference();
  const [fontScale, setFontScale] = useFontScale();
  const [languagePreference, setLanguagePreference] = useLanguagePreference();
  const version = Constants.expoConfig?.version ?? "";

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t("settings.back")}
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <ArrowLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
        </Pressable>
        <Text accessibilityRole="header" style={styles.title}>
          {t("settings.title")}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.section}>
            {t("settings.appearance")}
          </Text>
          <View style={styles.sectionRule} />
        </View>
        <View style={styles.setting}>
          <Text style={styles.settingTitle}>{t("settings.theme")}</Text>
          <SegmentedControl
            value={themePreference}
            onChange={setThemePreference}
            options={themeOptions.map((option) => ({
              value: option.value,
              accessibilityLabel: t(option.labelKey),
              render: (selected: boolean) => (
                <Text style={styles.segmentLabel(selected)}>{t(option.labelKey)}</Text>
              ),
            }))}
          />
        </View>
        <View style={styles.setting}>
          <Text style={styles.settingTitle}>{t("settings.textSize")}</Text>
          <SegmentedControl
            value={fontScale}
            onChange={setFontScale}
            options={fontScaleOptions.map((option) => ({
              value: option.value,
              accessibilityLabel: t(option.labelKey),
              render: (selected: boolean) => (
                <Text style={styles.glyph(selected, fontScaleGlyph[option.value])}>
                  {t("settings.textSizeGlyph")}
                </Text>
              ),
            }))}
          />
          <Text style={styles.preview(fontScale)}>{t("settings.textSizePreview")}</Text>
        </View>
        <View style={styles.setting}>
          <Text style={styles.settingTitle}>{t("settings.language")}</Text>
          <SegmentedControl
            value={languagePreference}
            onChange={setLanguagePreference}
            options={languageOptions.map((option) => ({
              value: option.value,
              accessibilityLabel: t(option.labelKey),
              render: (selected: boolean) => (
                <Text style={styles.segmentLabel(selected)}>{t(option.labelKey)}</Text>
              ),
            }))}
          />
          <Text style={styles.caption}>{t("settings.languageCaption")}</Text>
        </View>
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.section}>
            {t("reminder.section")}
          </Text>
          <View style={styles.sectionRule} />
        </View>
        <ReminderSection />
        <View style={styles.sectionHeader}>
          <Text accessibilityRole="header" style={styles.section}>
            {t("settings.backup")}
          </Text>
          <View style={styles.sectionRule} />
        </View>
        <BackupSection />
        {isSharingAvailable() ? (
          <>
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" style={styles.section}>
                {t("share.settingsSection")}
              </Text>
              <View style={styles.sectionRule} />
            </View>
            <SharedPagesSection />
          </>
        ) : null}
      </ScrollView>
      <View style={styles.footer}>
        <View style={styles.footerLinks}>
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/privacy")}
            style={styles.footerLink}
          >
            <Text style={styles.footerLinkText}>{t("settings.privacyPolicy")}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="link"
            onPress={() => Linking.openURL(SOURCE_CODE_URL)}
            style={styles.footerLink}
          >
            <Text style={styles.footerLinkText}>{t("settings.sourceCode")}</Text>
          </Pressable>
        </View>
        <Text style={styles.footerTitle}>{t("settings.appName")}</Text>
        <Text style={styles.footerVersion}>{t("settings.version", { version })}</Text>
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
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.xl,
  },
  sectionHeader: {
    gap: theme.spacing.sm,
  },
  section: {
    ...uiTypography.label,
    color: theme.colors.accent,
  },
  sectionRule: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.monthRule,
  },
  setting: {
    gap: theme.spacing.sm,
  },
  settingTitle: {
    ...uiTypography.settingTitle,
    color: theme.colors.ink,
  },
  segmentLabel: (selected: boolean) => ({
    ...uiTypography.button,
    color: selected ? theme.colors.onSegmentSelected : theme.colors.ink,
  }),
  caption: {
    ...uiTypography.hint,
    color: theme.colors.inkMuted,
  },
  glyph: (selected: boolean, size: number) => ({
    ...uiTypography.button,
    fontFamily: fontFamilies.serif,
    fontSize: size,
    color: selected ? theme.colors.onSegmentSelected : theme.colors.ink,
  }),
  preview: (scale: FontScaleKey) => ({
    ...editorTypography(scale).body,
    color: theme.colors.ink,
    paddingTop: theme.spacing.xs,
  }),
  footer: {
    alignItems: "center",
    gap: theme.spacing.xxs,
    paddingVertical: theme.spacing.lg,
  },
  footerLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
  },
  footerLink: {
    minHeight: theme.spacing.touchTarget,
    justifyContent: "center",
    paddingHorizontal: theme.spacing.md,
  },
  footerLinkText: {
    ...uiTypography.hint,
    color: theme.colors.accent,
    textDecorationLine: "underline",
  },
  footerTitle: {
    ...settingsLayout.footerTitle,
    color: theme.colors.inkMuted,
  },
  footerVersion: {
    ...settingsLayout.footerVersion,
    color: theme.colors.inkMuted,
  },
}));
