# Changelog

What changed in each release of DontSleep. The newest release is at the top.

## 1.1.0 — Unreleased

Timers, plus new ways to control DontSleep: one click, Shortcuts, links and a low battery stop.

### Added
- **Keep Awake For**: keep your Mac awake for 15 minutes, 30 minutes, or 1, 2, 4 or 8 hours, and let it sleep on its own schedule again when time is up.
- A countdown next to the menu bar icon while a timer runs. You can hide it in Settings.
- A status line at the top of the menu that says whether your Mac is awake and until when.
- **Keep the display on** can now be turned off, so the screen sleeps while your Mac keeps working.
- **Turn off on low battery**: DontSleep can stop when the battery drops below 10, 20, 30 or 50 percent.
- **Click the icon to turn DontSleep on or off**, as an option. Right-click opens the menu.
- **Shortcuts actions**: Keep Mac Awake, Let Mac Sleep, Turn DontSleep On or Off, and Is DontSleep On. Put one in a shortcut to give DontSleep a keyboard shortcut.
- **Links for scripts**: `dontsleep://on`, `dontsleep://on?minutes=30`, `dontsleep://off` and `dontsleep://toggle`.
- A new app icon.

### Changed
- Runs on macOS 13 Ventura and later. The previous version needed macOS 15.
- A cleaner Settings window.
- Launch at login uses the current macOS login item API and tells you when macOS needs your approval in System Settings.
- Asks macOS for fewer permissions: the app no longer requests access to Apple Events or to files you pick, which it never used.

### Fixed
- Launch at login didn’t always turn on.
- If macOS refused one of the two sleep blocks, the other one was never released.

## 0.0.2 — 2025-11-10

Shown as version 1.0 inside the app.

### Changed
- Signed with an Apple Developer ID and notarized by Apple, so macOS opens it without a security warning.
- Sharper menu bar icons.

## 0.0.1 — 2025-07-11

The first release.

### Added
- A menu bar icon that turns sleep prevention on and off: a moon when your Mac can sleep, a sun when it stays awake.
- Keeps both the Mac and its display awake.
- Launch at startup, and an option to start with sleep prevention already on.
