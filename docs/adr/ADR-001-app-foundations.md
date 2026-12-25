# ADR-001: App foundations

- Date: 2026-12-25
- Status: Accepted

## Context

MédiGuesdon is a personal medication tracker. It must:

- run on Android and be installable from an APK, without a store;
- store medications and how often to take them;
- show today's doses and let the user mark each one as taken;
- send a reminder with a "Taken" button;
- provide a home screen widget with today's doses and the same button;
- stay simple, light and usable offline.

The "Taken" button must work from the app, the notification and the widget, even when the app is closed.

## Decision

### Platform

- Expo SDK 58 with TypeScript, targeting Android only. npm is the package manager.
- Expo Router for navigation.
- Continuous Native Generation: `android/` is generated and not committed. Native settings live in `app.config.ts`.
- Development builds instead of Expo Go, which cannot run the widget.
- The release APK is built locally with Gradle and signed with a dedicated keystore kept outside the repository.

### Data

- One versioned JSON file, read and written with `expo-file-system`. No account, server or analytics.
- A medication has a name, a color, one or more times, and a frequency: every day, selected weekdays, or every N days from a start date.
- An intake records a medication, a local date and a scheduled time. Each dose is therefore marked separately.
- Today's doses are computed from this data by pure, tested functions and never stored.
- A single `markAsTaken` function serves the app, the notification and the widget. It saves the intake, dismisses or cancels the matching reminder, and refreshes the widget.
- React reads the data through a small store based on `useSyncExternalStore`. No state management library.
- Android cloud backup is disabled, because this is health data.

### Reminders

- `expo-notifications`, local notifications only.
- Reminders are one-off `DATE` notifications scheduled for a rolling window of 14 days, capped at 400 to stay below Android's limit of 500 alarms per app.
- The window is refilled when the app opens, when a dose is marked as taken, and on the widget's periodic update.
- The "Taken" action uses `opensAppToForeground: false` and is handled by a task registered with `expo-task-manager`.
- Exact alarms use `USE_EXACT_ALARM` on Android 13+ and `SCHEDULE_EXACT_ALARM` on Android 12.

### Widget

- `react-native-android-widget`, through its Expo config plugin.
- Its click handler runs as a headless JavaScript task, so it can call `markAsTaken` directly.

### UI

- React Native `StyleSheet` with one theme file holding all colors, also used by the widget.
- Labels in `locales/`, read with `i18next`, `react-i18next` and `expo-localization`. French only at first.

## Consequences

- All data stays on the phone. Uninstalling the app or losing the phone loses it, as there is no backup or export.
- One-off reminders support every frequency and can be cancelled individually when a dose is taken early.
- Reminders stop if nothing refills the window for 14 days. Opening the app or having the widget on the home screen prevents this.
- Android limits periodic widget updates to one every 30 minutes, so the widget may show the previous day for a while after midnight.
- Some manufacturers restrict background work. The user may have to exclude the app from battery optimization.
- Google Play restricts `USE_EXACT_ALARM` to alarm, timer and calendar apps. Publishing there would require revisiting this choice.
- Losing the keystore means uninstalling the app, and losing its data, before installing a new version.

### Validation

Checked on a Pixel 8 Pro (Android 17) on 2026-12-25 with a release APK: with the app process killed, "Taken" works from both the notification and the widget. In that case `expo-notifications` passes the notification data to the background task as a raw JSON string (`dataString`).

## Alternatives considered

- **`expo-widgets`**: the official library now supports Android. Its documentation says widget code cannot import other modules or access the app's runtime, so a tap could not directly save the intake and cancel the reminder. Its behavior on Android with the app closed is not documented.
- **Native Kotlin widget (Jetpack Glance)**: full control, but duplicates the business logic in a second language.
- **Repeating `DAILY` / `WEEKLY` notifications**: never need refilling, but cannot express "every N days" or skip a single dose already taken.
- **Notifee**: rich Android features, but its last release dates from December 2024.
- **SQLite**: more than needed for a few medications and a small history.
- **EAS Build**: no local toolchain, but requires an Expo account and a cloud build. The local toolchain is already installed.
