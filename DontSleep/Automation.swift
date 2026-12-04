//
//  Automation.swift
//  DontSleep
//
//  Ways to control DontSleep from outside the menu: dontsleep:// links and Shortcuts actions.
//

import AppIntents
import Foundation

// MARK: - URL scheme

/// dontsleep://on, dontsleep://on?minutes=90, dontsleep://on?hours=2, dontsleep://off, dontsleep://toggle
enum URLCommand: Equatable {
    case on(TimeInterval?)
    case off
    case toggle

    /// Longest timer a link can start: one week.
    static let maxDuration: TimeInterval = 7 * 24 * 3600

    init?(url: URL) {
        guard url.scheme?.lowercased() == "dontsleep" else { return nil }
        // dontsleep://on has "on" as its host; dontsleep:on has it as its path.
        let name = (url.host ?? url.path)
            .trimmingCharacters(in: CharacterSet(charactersIn: "/"))
            .lowercased()
        let items = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems ?? []
        func value(_ key: String) -> String? {
            items.first { $0.name.lowercased() == key }?.value
        }

        switch name {
        case "on", "start":
            if let minutes = value("minutes") {
                guard let duration = Self.duration(minutes, unit: 60) else { return nil }
                self = .on(duration)
            } else if let hours = value("hours") {
                guard let duration = Self.duration(hours, unit: 3600) else { return nil }
                self = .on(duration)
            } else {
                self = .on(nil)
            }
        case "off", "stop":
            self = .off
        case "toggle":
            self = .toggle
        default:
            return nil
        }
    }

    private static func duration(_ text: String, unit: TimeInterval) -> TimeInterval? {
        guard let number = Double(text), number.isFinite, number > 0 else { return nil }
        return min(number * unit, maxDuration)
    }
}

// MARK: - Shortcuts actions

struct KeepAwakeIntent: AppIntent {
    static let title: LocalizedStringResource = "Keep Mac Awake"
    static let description = IntentDescription(
        "Keeps your Mac awake for a number of minutes, or until you turn DontSleep off when Minutes is empty."
    )

    @Parameter(title: "Minutes", inclusiveRange: (1, 10080))
    var minutes: Int?

    static var parameterSummary: some ParameterSummary {
        Summary("Keep Mac awake for \(\.$minutes) minutes")
    }

    @MainActor
    func perform() async throws -> some IntentResult {
        SleepPreventer.shared.preventSleep(for: minutes.map { TimeInterval($0) * 60 })
        return .result()
    }
}

struct AllowSleepIntent: AppIntent {
    static let title: LocalizedStringResource = "Let Mac Sleep"
    static let description = IntentDescription("Turns DontSleep off so your Mac can sleep normally.")

    @MainActor
    func perform() async throws -> some IntentResult {
        SleepPreventer.shared.allowSleep()
        return .result()
    }
}

struct ToggleKeepAwakeIntent: AppIntent {
    static let title: LocalizedStringResource = "Turn DontSleep On or Off"
    static let description = IntentDescription(
        "Turns DontSleep on if it's off, and off if it's on. Assign it a keyboard shortcut in the Shortcuts app."
    )

    @MainActor
    func perform() async throws -> some IntentResult & ReturnsValue<Bool> {
        SleepPreventer.shared.toggleSleepPrevention()
        return .result(value: SleepPreventer.shared.isPreventingSleep)
    }
}

struct IsKeepingAwakeIntent: AppIntent {
    static let title: LocalizedStringResource = "Is DontSleep On"
    static let description = IntentDescription("Returns true while DontSleep is keeping your Mac awake.")

    @MainActor
    func perform() async throws -> some IntentResult & ReturnsValue<Bool> {
        .result(value: SleepPreventer.shared.isPreventingSleep)
    }
}

struct DontSleepShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: KeepAwakeIntent(), phrases: ["Keep my Mac awake with \(.applicationName)"])
        AppShortcut(intent: AllowSleepIntent(), phrases: ["Let my Mac sleep with \(.applicationName)"])
        AppShortcut(intent: ToggleKeepAwakeIntent(), phrases: ["Toggle \(.applicationName)"])
    }
}
