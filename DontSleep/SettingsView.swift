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
                }

                Section {
                    Toggle(isOn: $showCountdown) {
                        Text("Show time left in the menu bar")
                        Text("While a timer runs, the countdown appears next to the icon.")
                    }
                } header: {
                    Text("Timer")
                } footer: {
                    Text("Start a timer from the menu bar icon › Keep Awake For.")
                        .foregroundStyle(.secondary)
                }

                Section("About") {
                    LabeledContent("Version", value: version)
                    Link(destination: URL(string: "https://dontsleep.app")!) {
                        LabeledContent("Website", value: "dontsleep.app")
                    }
                    Link(destination: URL(string: "https://github.com/silverbullet-apps/dont-sleep")!) {
                        LabeledContent("Source code", value: "GitHub")
                    }
                    Link(destination: URL(string: "https://denpo.dev")!) {
                        LabeledContent("More apps by Denis", value: "denpo.dev")
                    }
                }
            }
            .formStyle(.grouped)
        }
        .frame(width: 460, height: 650)
        .onAppear(perform: refreshLoginItemStatus)
    }

    private var header: some View {
        VStack(spacing: 6) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable()
                .frame(width: 64, height: 64)
            Text("DontSleep")
                .font(.title2.weight(.semibold))
            Text("Free, open source, works entirely offline.")
                .font(.callout)
                .foregroundStyle(.secondary)
        }
        .padding(.top, 20)
        .padding(.bottom, 4)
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
