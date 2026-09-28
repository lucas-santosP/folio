import { router } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { iconSize, iconStroke, uiTypography } from "@/theme/tokens";

export default function DaysScreen() {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <Pressable
          accessibilityLabel={t("days.back")}
          onPress={() => router.back()}
          style={styles.iconButton}
        >
          <ArrowLeft size={iconSize} strokeWidth={iconStroke} color={theme.colors.ink} />
        </Pressable>
        <Text style={styles.title}>{t("days.title")}</Text>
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
    paddingBottom: theme.spacing.md,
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
}));
