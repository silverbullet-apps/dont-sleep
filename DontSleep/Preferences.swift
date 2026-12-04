//
//  Preferences.swift
//  DontSleep
//

import Foundation

enum Preferences {
    enum Key {
        static let startEnabled = "StartWithSleepPreventionEnabled"
        static let showCountdown = "ShowCountdownInMenuBar"
        static let keepDisplayAwake = "KeepDisplayAwake"
        static let clickToToggle = "ClickIconToToggle"
        static let batteryGuardEnabled = "BatteryGuardEnabled"
        static let batteryGuardThreshold = "BatteryGuardThreshold"
    }

    static let batteryThresholds = [10, 20, 30, 50]

    static var startEnabled: Bool { bool(Key.startEnabled, default: true) }
    static var showCountdown: Bool { bool(Key.showCountdown, default: true) }
    static var keepDisplayAwake: Bool { bool(Key.keepDisplayAwake, default: true) }
    static var clickToToggle: Bool { bool(Key.clickToToggle, default: false) }
    static var batteryGuardEnabled: Bool { bool(Key.batteryGuardEnabled, default: false) }
    static var batteryGuardThreshold: Int {
        UserDefaults.standard.object(forKey: Key.batteryGuardThreshold) as? Int ?? 20
    }

    private static func bool(_ key: String, default value: Bool) -> Bool {
        UserDefaults.standard.object(forKey: key) as? Bool ?? value
    }
}

enum DurationFormat {
    /// "1:05:09" or "4:59". Rounds up so it never reads 0:00 while still running.
    static func clock(_ interval: TimeInterval) -> String {
        let total = Int(interval.rounded(.up))
        let hours = total / 3600
        let minutes = total % 3600 / 60
        let seconds = total % 60
        return hours > 0
            ? String(format: "%d:%02d:%02d", hours, minutes, seconds)
            : String(format: "%d:%02d", minutes, seconds)
    }

    /// "15 minutes", "1 hour", "8 hours". English only, like the rest of the UI.
    static func words(_ interval: TimeInterval) -> String {
        let minutes = Int(interval / 60)
        if minutes < 60 { return minutes == 1 ? "1 minute" : "\(minutes) minutes" }
        let hours = minutes / 60
        let rest = minutes % 60
        let hourText = hours == 1 ? "1 hour" : "\(hours) hours"
        return rest == 0 ? hourText : "\(hourText) \(rest) min"
    }
}
