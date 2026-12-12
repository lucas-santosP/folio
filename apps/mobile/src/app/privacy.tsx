import { privacyPolicyFor, type PolicyBlock } from "@folio/shared";
import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { iconSize, iconStroke, opacity, uiTypography } from "@/theme/tokens";

function PolicyBlockView({ block }: { block: PolicyBlock }) {
  if (block.kind === "link") {
    return (
      <Text
        accessibilityRole="link"
        onPress={() => Linking.openURL(block.url)}
        style={[styles.body, styles.link]}
      >
        {block.text}
      </Text>
    );
  }
  if (block.kind === "paragraph") {
    return (
      <Text style={styles.body} selectable>
        {block.text}
      </Text>
    );
  }
  return (
    <View style={styles.list}>
      {block.items.map((item) => (
        <Text key={item.text} style={styles.body} selectable>
          {item.label ? <Text style={styles.lead}>{`${item.label} `}</Text> : null}
          {item.text}
        </Text>
      ))}
    </View>
  );
}

export default function PrivacyScreen() {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const policy = privacyPolicyFor(i18n.language);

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
          {policy.title}
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.updated}>{policy.lastUpdated}</Text>
        <Text style={styles.body}>{policy.summary}</Text>
        {policy.sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                {section.heading}
              </Text>
              <View style={styles.sectionRule} />
            </View>
            {section.blocks.map((block, index) => (
              <PolicyBlockView key={index} block={block} />
            ))}
          </View>
        ))}
      </ScrollView>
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
  content: {
    paddingHorizontal: theme.spacing.screen,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.xl,
    gap: theme.spacing.lg,
  },
  updated: {
    ...uiTypography.settingCaption,
    color: theme.colors.inkMuted,
  },
  section: {
    gap: theme.spacing.md,
  },
  sectionHeader: {
    gap: theme.spacing.sm,
  },
  sectionTitle: {
    ...uiTypography.label,
    color: theme.colors.accent,
  },
  sectionRule: {
    height: 1,
    backgroundColor: theme.colors.rule,
    opacity: opacity.monthRule,
  },
  body: {
    ...uiTypography.policyBody,
    color: theme.colors.ink,
  },
  lead: {
    ...uiTypography.policyLead,
    color: theme.colors.ink,
  },
  link: {
    color: theme.colors.accent,
    textDecorationLine: "underline",
  },
  list: {
    gap: theme.spacing.md,
  },
}));
