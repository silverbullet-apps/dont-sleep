//
//  SleepPreventer.swift
//  DontSleep
//
//  Created by Denis Povarov on 11.07.2025.
//

import Combine
import Foundation
import IOKit.pwr_mgt

/// Holds the IOKit power assertions that keep the Mac and its display awake,
/// either indefinitely or until a timer runs out.
@MainActor
final class SleepPreventer: ObservableObject {
    @Published private(set) var isPreventingSleep = false
    /// When the current session ends on its own; `nil` while off or running indefinitely.
    @Published private(set) var endDate: Date?
    /// The duration the current timed session was started with; `nil` while off or indefinite.
    @Published private(set) var sessionDuration: TimeInterval?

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
        guard isPreventingSleep || acquireAssertions() else { return }
        endDate = duration.map { Date().addingTimeInterval($0) }
        sessionDuration = duration
        isPreventingSleep = true
        updateTicker()
    }

    func allowSleep() {
        releaseAssertions()
        endDate = nil
        sessionDuration = nil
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

    private func acquireAssertions() -> Bool {
        var systemID: IOPMAssertionID = 0
        var displayID: IOPMAssertionID = 0
        let systemResult = IOPMAssertionCreateWithName(
            kIOPMAssertionTypePreventUserIdleSystemSleep as CFString,
            IOPMAssertionLevel(kIOPMAssertionLevelOn),
            Self.assertionReason,
            &systemID
        )
        let displayResult = IOPMAssertionCreateWithName(
            kIOPMAssertionTypePreventUserIdleDisplaySleep as CFString,
            IOPMAssertionLevel(kIOPMAssertionLevelOn),
            Self.assertionReason,
            &displayID
        )

        guard systemResult == kIOReturnSuccess, displayResult == kIOReturnSuccess else {
            // Don't leak the one that did succeed.
            if systemResult == kIOReturnSuccess { IOPMAssertionRelease(systemID) }
            if displayResult == kIOReturnSuccess { IOPMAssertionRelease(displayID) }
            NSLog("DontSleep: failed to create power assertions (system: %d, display: %d)", systemResult, displayResult)
            return false
        }

        systemAssertionID = systemID
        displayAssertionID = displayID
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
