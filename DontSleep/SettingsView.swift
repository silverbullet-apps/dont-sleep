//
//  SettingsView.swift
//  DontSleep
//
//  Created by Denis Povarov on 11.07.2025.
//

import ServiceManagement
import SwiftUI

struct SettingsView: View {
    @AppStorage(Preferences.Key.startEnabled) private var startEnabled = true
    @AppStorage(Preferences.Key.showCountdown) private var showCountdown = true
    @AppStorage(Preferences.Key.keepDisplayAwake) private var keepDisplayAwake = true
    @AppStorage(Preferences.Key.clickToToggle) private var clickToToggle = false
    @AppStorage(Preferences.Key.batteryGuardEnabled) private var batteryGuardEnabled = false
    @AppStorage(Preferences.Key.batteryGuardThreshold) private var batteryGuardThreshold = 20
    /// Desktop Macs have no battery, so the battery setting would do nothing there.
    private let hasBattery = BatteryStatus.current() != nil
    @State private var loginItemStatus = SMAppService.mainApp.status
    @State private var loginItemError: String?

    private var version: String {
        let info = Bundle.main.infoDictionary
        let short = info?["CFBundleShortVersionString"] as? String ?? "?"
        let build = info?["CFBundleVersion"] as? String ?? "?"
        return "\(short) (\(build))"
    }

    var body: some View {
        VStack(spacing: 0) {
            header

            Form {
                Section("General") {
                    Toggle("Launch at login", isOn: launchAtLoginBinding)

                    if loginItemStatus == .requiresApproval {
                        HStack {
                            Text("Allow DontSleep in System Settings to finish turning this on.")
                                .font(.callout)
                                .foregroundStyle(.secondary)
                            Spacer()
                            Button("Open Login Items") {
                                SMAppService.openSystemSettingsLoginItems()
                            }
                        }
                    }

                    if let loginItemError {
                        Text(loginItemError)
                            .font(.callout)
                            .foregroundStyle(.red)
                    }

                    Toggle(isOn: $startEnabled) {
                        Text("Keep Mac awake when DontSleep starts")
                        Text("Sleep prevention turns on as soon as the app launches.")
                    }

                    Toggle(isOn: $clickToToggle) {
                        Text("Click the icon to turn DontSleep on or off")
                        Text("Right-click or Option-click the icon for the menu.")
                    }
                }

                Section("While awake") {
                    Toggle(isOn: $keepDisplayAwake) {
                        Text("Keep the display on")
                        Text("Turn this off to let the screen sleep while your Mac keeps working.")
                    }

                    Toggle(isOn: $showCountdown) {
                        Text("Show time left in the menu bar")
                        Text("While a timer runs, the countdown appears next to the icon.")
                    }

                    if hasBattery {
                        Picker(selection: batteryLimitBinding) {
                            Text("Never").tag(0)
                            Divider()
                            ForEach(Preferences.batteryThresholds, id: \.self) { percent in
                                Text("Below \(percent)%").tag(percent)
                            }
                        } label: {
                            Text("Turn off on low battery")
                            Text("Only while your Mac runs on battery.")
                        }
                    }
                }

                Section("Automation") {
                    LabeledContent {
                        Button("Open Shortcuts") {
                            NSWorkspace.shared.open(URL(fileURLWithPath: "/System/Applications/Shortcuts.app"))
                        }
                    } label: {
                        Text("Shortcuts and links")
                        Text("Add DontSleep's actions to a shortcut to give it a keyboard shortcut, or open dontsleep://on?minutes=30 from a script.")
                    }
                }
            }
            .formStyle(.grouped)

            links
        }
        .frame(width: 480, height: hasBattery ? 676 : 624)
        .onAppear(perform: refreshLoginItemStatus)
    }

    private var header: some View {
        HStack(spacing: 14) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable()
                .frame(width: 52, height: 52)
            VStack(alignment: .leading, spacing: 2) {
                Text("DontSleep")
                    .font(.title2.weight(.semibold))
                Text("Version \(version)")
                    .font(.callout)
                    .foregroundStyle(.secondary)
            }
            Spacer()
        }
        .padding(.horizontal, 24)
        .padding(.top, 18)
    }

    private var links: some View {
        HStack(spacing: 20) {
            Link("dontsleep.denpo.dev", destination: URL(string: "https://dontsleep.denpo.dev")!)
            Link("Source code", destination: URL(string: "https://github.com/silverbullet-apps/dont-sleep")!)
            Link("More apps by Denis", destination: URL(string: "https://denpo.dev")!)
        }
        .font(.callout)
        .padding(.bottom, 16)
    }

    /// 0 means never; any other value is the threshold with the guard on.
    private var batteryLimitBinding: Binding<Int> {
        Binding(
            get: { batteryGuardEnabled ? batteryGuardThreshold : 0 },
            set: { percent in
                batteryGuardEnabled = percent > 0
                if percent > 0 { batteryGuardThreshold = percent }
            }
        )
    }

    // MARK: - Launch at login

    /// SMAppService is the source of truth, so the toggle reads its status instead of a stored flag.
    private var launchAtLoginBinding: Binding<Bool> {
        Binding(
            get: { loginItemStatus == .enabled || loginItemStatus == .requiresApproval },
            set: setLaunchAtLogin
        )
    }

    private func setLaunchAtLogin(_ enabled: Bool) {
        loginItemError = nil
        do {
            if enabled {
                try SMAppService.mainApp.register()
            } else {
                try SMAppService.mainApp.unregister()
            }
        } catch {
            loginItemError = "Couldn't change the login item: \(error.localizedDescription)"
        }
        refreshLoginItemStatus()
    }

    private func refreshLoginItemStatus() {
        loginItemStatus = SMAppService.mainApp.status
    }
}

#Preview {
    SettingsView()
}
