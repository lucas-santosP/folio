import { Redirect } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native-unistyles";

import { useFontScale } from "@/features/settings/preferences";
import { DayHeader } from "@/features/pager/day-header";
import { today } from "@/lib/dates";
import { editorTypography, uiTypography } from "@/theme/tokens";

export default function JournalScreen() {
  const { t } = useTranslation();
  const [fontScale] = useFontScale();
  const currentDay = today();

  if (__DEV__) {
    return <Redirect href="/spike" />;
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "bottom"]}>
      <DayHeader date={currentDay} today={currentDay} />
      <View style={styles.page}>
        <Text style={styles.placeholder(editorTypography(fontScale).body)}>
          {t("journal.placeholderToday")}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create((theme) => ({
  screen: {
    flex: 1,
    backgroundColor: theme.colors.paper,
  },
  page: {
    flex: 1,
    paddingTop: theme.spacing.pageTop,
    paddingLeft: theme.spacing.screen,
    paddingRight: theme.spacing.pageRight,
  },
  placeholder: (body: { fontSize: number; lineHeight: number }) => ({
    ...uiTypography.placeholder,
    fontSize: body.fontSize,
    lineHeight: body.lineHeight,
    color: theme.colors.inkMuted,
  }),
}));
