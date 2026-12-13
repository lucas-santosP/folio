# 0025 — Daily reminder as a local notification

Status: Accepted · 2026-12-13

## Context

Users asked for an optional nudge to write ([#4](https://github.com/lucas-santosP/folio/issues/4)). Folio has no server for the diary ([0001](0001-local-first-no-backend-mvp.md)), so the reminder must work fully on the device. Reminders-as-tasks stay out of scope forever ([product](../product.md)).

## Decision

- **Library:** `expo-notifications` (SDK 57, `~57.0.26`), local notifications only. No push token, no FCM, no server. It is an Expo SDK module with New Architecture support; it needs a dev client rebuild. The config plugin in `app.json` sets the small icon to the existing white-on-transparent `android-icon-monochrome.png` and the icon color to the light `accent`; no custom sounds.
- **Time picker:** `@react-native-community/datetimepicker` (`9.1.0`, the version `expo install` picks for SDK 57, documented in the Expo SDK reference). On Android it opens the system time dialog through `DateTimePickerAndroid.open`, which follows the device 12/24-hour setting. It ships Fabric codegen specs (New Architecture). `@expo/ui` also offers a drop-in compatible picker (Jetpack Compose); the community package was chosen because the imperative Android dialog is all Folio needs and it keeps the picker on the same API that `@expo/ui` mirrors, so switching later is cheap.
- **Preferences:** MMKV keys `reminderEnabled` (boolean, default off) and `reminderTime` (`HH:MM`, default `21:00`).
- **Scheduling:** one notification with the fixed identifier `daily-reminder` and a `DAILY` trigger (`hour`, `minute`, `channelId`). Changing the time cancels and schedules it again; turning it off cancels it. On every launch the app reschedules it when the preference is on (this refreshes the text language) and turns the preference off when notification permission was revoked or never granted (for example after an Android Auto Backup restore on a new phone).
- **Channel:** id `daily-reminder`, name "Daily reminder" (translated), default importance, `sound: null`. Android only lets an app change a channel's name and description after creation; importance and sound then belong to the user.
- **Permission:** `POST_NOTIFICATIONS` is asked only when the user turns the reminder on. The channel is created first, because Android 13+ shows the prompt only once a channel exists. If permission is refused, the switch stays off and Settings explains how to allow it, with a button that calls `Linking.openSettings()`.
- **Exact time:** no `SCHEDULE_EXACT_ALARM`. The reminder can arrive a few minutes late under Doze; that is fine for a gentle nudge and avoids a sensitive permission.
- **Foreground:** no `setNotificationHandler`. Without a handler `expo-notifications` does not show notifications while the app is open, which is what we want: the user is already in the diary.
- **Tap:** the notification carries `data.kind = "daily-reminder"`. The Journal (always the root of the stack) listens with `addNotificationResponseReceivedListener` and navigates to `/?date=<today>` (`dismissTo` when another screen is on top, `setParams` otherwise); the Journal validates the date against a freshly computed today, so a session left open since yesterday still lands on today. On a cold start the Journal already opens on today, so the launch response (`getLastNotificationResponse`) is only cleared. `useLastNotificationResponse` was not used: it compares request identifiers, and the daily notification reuses the same identifier every day, so a second tap in a long-lived session would be ignored.
- **Reboot:** the library's manifest registers `RECEIVE_BOOT_COMPLETED` and a receiver for `BOOT_COMPLETED`, `REBOOT`, `QUICKBOOT_POWERON` and `MY_PACKAGE_REPLACED` that restores scheduled notifications. Nothing extra is needed; the launch-time reschedule is a second safety net.
- **Skip when today is written:** deferred. A repeating trigger cannot read the diary; skipping would need one-off `DATE` triggers scheduled day by day (and rescheduled on every save and launch), which can silently stop if the app is not opened. The fixed daily reminder is simpler and its copy is optional in tone, so it reads fine even on a day already written.
- **Copy:** title "How was your day?", body "A few lines are enough, whenever you feel like it." No streaks, counts or guilt. The text is set when the notification is scheduled, so a language change applies at the next launch.

## Consequences

- New native dependencies: the dev client and every variant must be rebuilt.
- One reminder only; multiple reminders or reminders for plans are out of scope.
- The reminder fires even on days already written (see "Skip when today is written").
- E2E: the Maestro flow covers turning the reminder on and off in Settings, including the permission dialog. Delivery at the chosen time, reboot survival and tap-to-open need manual checks on an Android 13+ device.
