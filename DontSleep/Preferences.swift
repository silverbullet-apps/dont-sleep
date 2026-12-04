//
//  Preferences.swift
//  DontSleep
//

import Foundation

enum Preferences {
    enum Key {
        static let startEnabled = "StartWithSleepPreventionEnabled"
        static let showCountdown = "ShowCountdownInMenuBar"
    }

    static var startEnabled: Bool {
        UserDefaults.standard.object(forKey: Key.startEnabled) as? Bool ?? true
    }

    static var showCountdown: Bool {
        UserDefaults.standard.object(forKey: Key.showCountdown) as? Bool ?? true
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
        if minutes < 60 { return "\(minutes) minutes" }
        let hours = minutes / 60
        return hours == 1 ? "1 hour" : "\(hours) hours"
    }
}
