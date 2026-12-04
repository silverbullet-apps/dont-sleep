# DontSleep

A small macOS menu bar app that keeps your Mac awake: indefinitely, or for a set time.
Free, open source, and fully offline.

**[Download from dontsleep.denpo.dev](https://dontsleep.denpo.dev)** · [All releases](https://github.com/silverbullet-apps/dont-sleep/releases) · [Changelog](CHANGELOG.md)

## What it does

- **One switch.** A moon in the menu bar means your Mac sleeps normally; a sun means it stays awake.
- **Timers.** Keep Awake For 15 or 30 minutes, or 1, 2, 4 or 8 hours. When time is up, your Mac sleeps on its usual schedule again. A countdown shows next to the icon (you can hide it).
- **Display on or off.** Keep the screen on, or let it sleep while the Mac keeps working on downloads, builds or renders.
- **Low battery stop.** Optionally turn off when the battery drops below 10, 20, 30 or 50 percent, so a forgotten session never drains it flat.
- **One-click mode.** Optionally click the icon to turn DontSleep on or off; right-click opens the menu.
- **Shortcuts and links.** Control it from the Shortcuts app, a keyboard shortcut, or a script (see below).
- **Launch at login**, and an option to start with sleep prevention already on.

DontSleep uses the same IOKit power assertions as `caffeinate`, so macOS shows it in Activity Monitor › Energy and in `pmset -g assertions`. It doesn't change any system settings, and nothing it does survives quitting the app.

## Automation

### Shortcuts

DontSleep adds four actions to the Shortcuts app:

| Action | What it does |
| --- | --- |
| Keep Mac Awake | Turns DontSleep on. Set Minutes for a timer, or leave it empty to stay on until you turn it off. |
| Let Mac Sleep | Turns DontSleep off. |
| Turn DontSleep On or Off | Switches it and returns whether it's now on. |
| Is DontSleep On | Returns `true` while your Mac is being kept awake. |

To give DontSleep a keyboard shortcut, put one of these actions in a shortcut, then open the shortcut's details and choose Add Keyboard Shortcut.

### Links

Open these from a script, a terminal or another app:

```sh
open "dontsleep://on"              # stay awake until turned off
open "dontsleep://on?minutes=45"   # stay awake for 45 minutes
open "dontsleep://on?hours=2"      # stay awake for 2 hours
open "dontsleep://off"             # let the Mac sleep again
open "dontsleep://toggle"
```

A link that starts DontSleep decides its state on launch, ahead of the “Keep Mac awake when DontSleep starts” setting.

## Requirements

macOS 13 Ventura or later, on Apple silicon or Intel.

## Privacy

The app makes no network requests and collects nothing. The website counts downloads without cookies; see [dontsleep.denpo.dev/privacy](https://dontsleep.denpo.dev/privacy). Download totals are public at [dontsleep.denpo.dev/stats](https://dontsleep.denpo.dev/stats).

## Building from source

1. Install Xcode 16 or later.
2. Open `DontSleep.xcodeproj` and run the DontSleep scheme.

Without the project's Apple team, sign locally instead:

```sh
xcodebuild -project DontSleep.xcodeproj -scheme DontSleep -configuration Debug \
  CODE_SIGN_IDENTITY=- CODE_SIGN_STYLE=Manual DEVELOPMENT_TEAM= build
```

### Project layout

| Path | Contents |
| --- | --- |
| `DontSleep/SleepPreventer.swift` | Power assertions and the timer |
| `DontSleep/AppDelegate.swift` | Menu bar icon, menu and Settings window |
| `DontSleep/SettingsView.swift` | Settings (SwiftUI) |
| `DontSleep/Battery.swift` | Battery level and the low battery stop |
| `DontSleep/Automation.swift` | `dontsleep://` links and Shortcuts actions |
| `website/` | dontsleep.denpo.dev (TanStack Start on Cloudflare Workers) |
| `scripts/release.sh` | Signed, notarized release build |

## Releasing

1. Set `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION` in the Xcode project and date the release in `CHANGELOG.md`.
2. Once per machine, save notarization credentials: `xcrun notarytool store-credentials dontsleep-notary`.
3. Run `scripts/release.sh`. It archives, signs with Developer ID, notarizes and staples the app and the disk image, and writes `build/release/<version>/DontSleep-Installer.dmg`.
4. Publish it: `gh release create <version> build/release/<version>/DontSleep-Installer.dmg`. Keep the asset name: dontsleep.denpo.dev/download points to `DontSleep-Installer.dmg` on the latest release.
5. Deploy the website (`cd website && npm run deploy`), which also publishes the changelog.

## License

[MIT](LICENSE) © Denis Povarov
