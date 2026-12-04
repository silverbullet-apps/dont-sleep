//
//  AppDelegate.swift
//  DontSleep
//
//  Created by Denis Povarov on 11.07.2025.
//

import Cocoa
import Combine
import SwiftUI

@MainActor
final class AppDelegate: NSObject, NSApplicationDelegate {
    private static let presetDurations: [TimeInterval] = [15, 30, 60, 120, 240, 480].map { $0 * 60 }

    private let sleepPreventer = SleepPreventer.shared
    private lazy var batteryGuard = BatteryGuard(sleepPreventer: sleepPreventer)
    private var statusItem: NSStatusItem!
    private var menu: NSMenu!
    private var settingsWindow: NSWindow?
    private var cancellables = Set<AnyCancellable>()

    /// A dontsleep:// URL that arrives while launching decides the initial state instead of the setting.
    private var didFinishLaunching = false
    private var handledURLDuringLaunch = false

    private let statusLineItem = NSMenuItem(title: "", action: nil, keyEquivalent: "")
    private let toggleItem = NSMenuItem(title: "", action: #selector(toggleSleepPrevention), keyEquivalent: "")
    private let durationMenu = NSMenu()

    private lazy var endTimeFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.timeStyle = .short
        formatter.dateStyle = .none
        return formatter
    }()

    func applicationDidFinishLaunching(_ notification: Notification) {
        // Pure menu bar app: no Dock icon.
        NSApp.setActivationPolicy(.accessory)

        statusItem = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        menu = makeMenu()
        statusItem.button?.target = self
        statusItem.button?.action = #selector(statusItemClicked(_:))
        statusItem.button?.sendAction(on: [.leftMouseUp, .rightMouseUp])

        // objectWillChange fires before the new value is stored; the main-queue hop
        // renders after it. The main queue also drains while the menu is open.
        sleepPreventer.objectWillChange
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in self?.render() }
            .store(in: &cancellables)

        // Settings write to UserDefaults.
        NotificationCenter.default.publisher(for: UserDefaults.didChangeNotification)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in self?.preferencesChanged() }
            .store(in: &cancellables)

        _ = batteryGuard

        if Preferences.startEnabled, !handledURLDuringLaunch {
            sleepPreventer.preventSleep()
        }
        didFinishLaunching = true
        preferencesChanged()
    }

    func applicationWillTerminate(_ notification: Notification) {
        sleepPreventer.allowSleep()
    }

    // MARK: - URL scheme

    /// dontsleep://on, dontsleep://on?minutes=90 (or ?hours=2), dontsleep://off, dontsleep://toggle
    func application(_ application: NSApplication, open urls: [URL]) {
        for url in urls {
            guard let command = URLCommand(url: url) else {
                NSLog("DontSleep: ignoring URL %@", url.absoluteString)
                continue
            }
            if !didFinishLaunching { handledURLDuringLaunch = true }
            switch command {
            case .on(let duration): sleepPreventer.preventSleep(for: duration)
            case .off: sleepPreventer.allowSleep()
            case .toggle: sleepPreventer.toggleSleepPrevention()
            }
        }
    }

    // MARK: - Status item

    private func preferencesChanged() {
        sleepPreventer.setKeepsDisplayAwake(Preferences.keepDisplayAwake)
        // With click to toggle the menu is attached only for the moment it's shown.
        statusItem?.menu = Preferences.clickToToggle ? nil : menu
        render()
    }

    @objc private func statusItemClicked(_ sender: NSStatusBarButton) {
        // Only reached when no menu is attached, i.e. click to toggle is on.
        let event = NSApp.currentEvent
        let wantsMenu = event?.type == .rightMouseUp
            || event?.modifierFlags.contains(.option) == true
            || event?.modifierFlags.contains(.control) == true
        if wantsMenu {
            statusItem.menu = menu
            statusItem.button?.performClick(nil)
            statusItem.menu = nil
        } else {
            sleepPreventer.toggleSleepPrevention()
        }
    }

    // MARK: - Menu

    private func makeMenu() -> NSMenu {
        let menu = NSMenu()

        // No action, so the menu shows it greyed out as a status line.
        menu.addItem(statusLineItem)
        menu.addItem(.separator())

        toggleItem.target = self
        menu.addItem(toggleItem)

        let durationItem = NSMenuItem(title: "Keep Awake For", action: nil, keyEquivalent: "")
        durationItem.submenu = durationMenu
        for duration in Self.presetDurations {
            let item = NSMenuItem(
                title: DurationFormat.words(duration),
                action: #selector(startTimedSession(_:)),
                keyEquivalent: ""
            )
            item.target = self
            item.representedObject = duration
            durationMenu.addItem(item)
        }
        durationMenu.addItem(.separator())
        let indefiniteItem = NSMenuItem(
            title: "Indefinitely",
            action: #selector(startIndefiniteSession),
            keyEquivalent: ""
        )
        indefiniteItem.target = self
        durationMenu.addItem(indefiniteItem)
        menu.addItem(durationItem)

        menu.addItem(.separator())

        let settingsItem = NSMenuItem(title: "Settings…", action: #selector(openSettings), keyEquivalent: ",")
        settingsItem.target = self
        menu.addItem(settingsItem)

        menu.addItem(.separator())

        let quitItem = NSMenuItem(title: "Quit DontSleep", action: #selector(quitApplication), keyEquivalent: "q")
        quitItem.target = self
        menu.addItem(quitItem)

        return menu
    }

    private var statusText: String {
        guard sleepPreventer.isPreventingSleep else {
            if case .lowBattery(let threshold) = sleepPreventer.lastStopReason {
                return "Turned off: battery below \(threshold)%"
            }
            return "Your Mac can sleep normally"
        }
        let what = Preferences.keepDisplayAwake ? "your Mac" : "your Mac (display can sleep)"
        guard let endDate = sleepPreventer.endDate, let remaining = sleepPreventer.remainingTime else {
            return "Keeping \(what) awake"
        }
        return "Awake until \(endTimeFormatter.string(from: endDate)) · \(DurationFormat.clock(remaining)) left"
    }

    private func render() {
        guard let button = statusItem?.button else { return }
        let isOn = sleepPreventer.isPreventingSleep

        let image = NSImage(
            systemSymbolName: isOn ? "sun.max.fill" : "moon.stars.fill",
            accessibilityDescription: isOn ? "Sleep prevention on" : "Sleep prevention off"
        )
        image?.size = NSSize(width: 20, height: 20)
        image?.isTemplate = true
        button.image = image

        if let remaining = sleepPreventer.remainingTime, Preferences.showCountdown {
            button.font = .monospacedDigitSystemFont(ofSize: NSFont.systemFontSize, weight: .regular)
            button.title = DurationFormat.clock(remaining)
            button.imagePosition = .imageLeading
        } else {
            button.title = ""
            button.imagePosition = .imageOnly
        }

        let text = statusText
        button.toolTip = Preferences.clickToToggle ? "\(text)\nClick to turn on or off. Right-click for the menu." : text
        statusLineItem.title = text
        toggleItem.title = isOn ? "Allow Sleep" : "Prevent Sleep"

        for item in durationMenu.items where item.action != nil {
            let duration = item.representedObject as? TimeInterval
            let isCurrent = isOn && duration == sleepPreventer.sessionDuration
            item.state = isCurrent ? .on : .off
        }
    }

    // MARK: - Actions

    @objc private func toggleSleepPrevention() {
        sleepPreventer.toggleSleepPrevention()
    }

    @objc private func startTimedSession(_ sender: NSMenuItem) {
        guard let duration = sender.representedObject as? TimeInterval else { return }
        sleepPreventer.preventSleep(for: duration)
    }

    @objc private func startIndefiniteSession() {
        sleepPreventer.preventSleep()
    }

    @objc private func openSettings() {
        if settingsWindow == nil {
            let window = SettingsWindow(contentViewController: NSHostingController(rootView: SettingsView()))
            window.title = "DontSleep Settings"
            window.styleMask = [.titled, .closable]
            window.isReleasedWhenClosed = false
            window.delegate = self
            window.center()
            settingsWindow = window
        }
        NSApp.activate(ignoringOtherApps: true)
        settingsWindow?.makeKeyAndOrderFront(nil)
    }

    @objc private func quitApplication() {
        NSApp.terminate(nil)
    }
}

// MARK: - NSWindowDelegate

extension AppDelegate: NSWindowDelegate {
    func windowWillClose(_ notification: Notification) {
        if notification.object as? NSWindow == settingsWindow {
            settingsWindow = nil
        }
    }
}

/// A menu bar app has no main menu, so Esc and ⌘W have to be handled by the window itself.
private final class SettingsWindow: NSWindow {
    override func cancelOperation(_ sender: Any?) {
        close()
    }

    override func performKeyEquivalent(with event: NSEvent) -> Bool {
        if event.modifierFlags.intersection(.deviceIndependentFlagsMask) == .command,
           event.charactersIgnoringModifiers == "w" {
            close()
            return true
        }
        return super.performKeyEquivalent(with: event)
    }
}
