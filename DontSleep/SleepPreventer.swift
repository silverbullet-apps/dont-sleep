//
//  SleepPreventer.swift
//  DontSleep
//
//  Created by Denis Povarov on 11.07.2025.
//

import Combine
import Foundation
import IOKit.pwr_mgt

/// Holds the IOKit power assertions that keep the Mac (and optionally its display) awake,
/// either indefinitely or until a timer runs out.
@MainActor
final class SleepPreventer: ObservableObject {
    /// One instance for the menu, the URL scheme and Shortcuts actions.
    static let shared = SleepPreventer()

    enum StopReason: Equatable {
        case lowBattery(threshold: Int)
    }

    @Published private(set) var isPreventingSleep = false
    /// When the current session ends on its own; `nil` while off or running indefinitely.
    @Published private(set) var endDate: Date?
    /// The duration the current timed session was started with; `nil` while off or indefinite.
    @Published private(set) var sessionDuration: TimeInterval?
    /// Why the last session ended, if DontSleep ended it rather than the user or the timer.
    @Published private(set) var lastStopReason: StopReason?

    /// 0 is `kIOPMNullAssertionID`: no assertion held.
    private var systemAssertionID: IOPMAssertionID = 0
    private var displayAssertionID: IOPMAssertionID = 0
    private var ticker: AnyCancellable?

    private static let assertionReason = "DontSleep is keeping this Mac awake" as CFString

    var remainingTime: TimeInterval? {
        endDate.map { max(0, $0.timeIntervalSinceNow) }
    }

    /// Keeps the Mac awake, for `duration` seconds or indefinitely when `nil`.
    /// While already active this restarts the session with the new duration.
    func preventSleep(for duration: TimeInterval? = nil) {
        guard isPreventingSleep || acquireAssertions(keepDisplayAwake: Preferences.keepDisplayAwake) else { return }
        endDate = duration.map { Date().addingTimeInterval($0) }
        sessionDuration = duration
        lastStopReason = nil
        isPreventingSleep = true
        updateTicker()
    }

    func allowSleep(reason: StopReason? = nil) {
        releaseAssertions()
        endDate = nil
        sessionDuration = nil
        lastStopReason = reason
        isPreventingSleep = false
        updateTicker()
    }

    func toggleSleepPrevention() {
        if isPreventingSleep {
            allowSleep()
        } else {
            preventSleep()
        }
    }

    /// Applies the "keep the display on" setting to a running session.
    func setKeepsDisplayAwake(_ keepDisplayAwake: Bool) {
        guard isPreventingSleep else { return }
        if keepDisplayAwake, displayAssertionID == 0 {
            displayAssertionID = createAssertion(kIOPMAssertionTypePreventUserIdleDisplaySleep) ?? 0
        } else if !keepDisplayAwake, displayAssertionID != 0 {
            IOPMAssertionRelease(displayAssertionID)
            displayAssertionID = 0
        }
    }

    // MARK: - Timer

    private func updateTicker() {
        guard endDate != nil else {
            ticker = nil
            return
        }
        guard ticker == nil else { return }
        // .common mode keeps the countdown moving while the status menu is open.
        ticker = Timer.publish(every: 1, tolerance: 0.25, on: .main, in: .common)
            .autoconnect()
            .sink { [weak self] _ in self?.tick() }
    }

    private func tick() {
        guard let endDate else { return }
        // Compare with the wall clock: timers pause while the Mac sleeps (lid closed),
        // so counting ticks would end the session late.
        if Date() >= endDate {
            allowSleep()
        } else {
            objectWillChange.send()
        }
    }

    // MARK: - Power assertions

    private func createAssertion(_ type: String) -> IOPMAssertionID? {
        var id: IOPMAssertionID = 0
        let result = IOPMAssertionCreateWithName(
            type as CFString,
            IOPMAssertionLevel(kIOPMAssertionLevelOn),
            Self.assertionReason,
            &id
        )
        guard result == kIOReturnSuccess else {
            NSLog("DontSleep: failed to create %@ assertion (%d)", type, result)
            return nil
        }
        return id
    }

    private func acquireAssertions(keepDisplayAwake: Bool) -> Bool {
        guard let systemID = createAssertion(kIOPMAssertionTypePreventUserIdleSystemSleep) else { return false }
        if keepDisplayAwake {
            guard let displayID = createAssertion(kIOPMAssertionTypePreventUserIdleDisplaySleep) else {
                // Don't leak the one that did succeed.
                IOPMAssertionRelease(systemID)
                return false
            }
            displayAssertionID = displayID
        }
        systemAssertionID = systemID
        return true
    }

    private func releaseAssertions() {
        for id in [systemAssertionID, displayAssertionID] where id != 0 {
            IOPMAssertionRelease(id)
        }
        systemAssertionID = 0
        displayAssertionID = 0
    }
}
