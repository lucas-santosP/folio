# 0027 — In-app language choice

Status: Accepted · 2026-12-13 · Amends [0025](0025-pt-br-translation.md)

## Context

[0025](0025-pt-br-translation.md) let the first device locale pick the UI language and ruled out an in-app switch. Some people keep their phone in one language and want the diary in another, and the device-only rule gives no way to do that.

## Decision

- **Setting:** Settings → Appearance → Language, a segmented control with **System / English / Português**. Default is System, which keeps the 0025 rule (first device locale, `pt*` → pt-BR, else English).
- **Storage:** MMKV key `language` holding `system`, `en` or `pt-BR`. Missing or unknown values read as `system`.
- **Apply:** `src/i18n/index.ts` resolves the stored preference before `init`, so the first frame is already in the chosen language. Changing it calls `i18n.changeLanguage`; screens using `useTranslation` re-render, and `src/lib/format.ts` keeps formatting with `i18n.language`, so dates follow.
- **Labels:** language names are endonyms ("English", "Português") and read the same in every locale; only "System" is translated.
- **Reminder:** after a change the app reschedules the daily reminder ([0026](0026-daily-reminder-local-notification.md)) so its text and Android channel name use the new language.

## Consequences

- The privacy policy still falls back to English for pt-BR ([0025](0025-pt-br-translation.md)).
- **Device language changes while the app runs:** Android changes locale without restarting apps, so `useFollowSystemLanguage` (mounted in the root layout) re-reads the device language with `getLocales()` whenever the app returns to the foreground and, in System mode, switches language and reschedules the reminder. Changing the device language means leaving the app, so the new language shows as soon as the user comes back; no restart is needed. This follows the Expo SDK 57 `expo-localization` guidance (re-read `getLocales()` on foreground through `AppState`). iOS resets the app on a device language change.

## Alternatives rejected

- Android 13+ per-app language (system settings): Android-only setting hidden in system settings, and still needs the app to read it; the in-app control is discoverable and works the same everywhere.
- A separate language screen: three options fit a segmented control like Theme.
