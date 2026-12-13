import "@/i18n";

import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { Text } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StyleSheet, useUnistyles } from "react-native-unistyles";

import { ensureFirstOpenDate, seedDevEntries, useDatabaseMigrations } from "@/features/entries";
import { syncReminder } from "@/features/reminder";
import { useFollowSystemLanguage } from "@/features/settings/preferences";

SplashScreen.preventAutoHideAsync();
ensureFirstOpenDate();
syncReminder().catch(() => undefined);

export default function RootLayout() {
  const { success, error } = useDatabaseMigrations();
  const { rt } = useUnistyles();
  useFollowSystemLanguage();

  useEffect(() => {
    if (success || error) {
      SplashScreen.hideAsync();
    }
  }, [success, error]);

  if (error) {
    return <Text style={styles.error}>{error.message}</Text>;
  }

  if (!success) {
    return null;
  }

  seedDevEntries();

  return (
    <GestureHandlerRootView style={styles.root}>
      <KeyboardProvider>
        <SafeAreaProvider>
          <StatusBar style={rt.themeName === "dark" ? "light" : "dark"} />
          <Stack screenOptions={{ headerShown: false, contentStyle: styles.content }} />
        </SafeAreaProvider>
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create((theme) => ({
  root: {
    flex: 1,
    backgroundColor: theme.colors.paper,
  },
  content: {
    backgroundColor: theme.colors.paper,
  },
  error: {
    flex: 1,
    padding: theme.spacing.screen,
    color: theme.colors.danger,
    backgroundColor: theme.colors.paper,
  },
}));
