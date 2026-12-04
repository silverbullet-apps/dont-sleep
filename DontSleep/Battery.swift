//
//  Battery.swift
//  DontSleep
//

import Combine
import Foundation
import IOKit.ps

/// The internal battery's charge, or nil on Macs without one.
struct BatteryStatus: Equatable {
    let percent: Int
    let isOnBatteryPower: Bool

    static func current() -> BatteryStatus? {
        guard let snapshot = IOPSCopyPowerSourcesInfo()?.takeRetainedValue(),
              let sources = IOPSCopyPowerSourcesList(snapshot)?.takeRetainedValue() as? [CFTypeRef]
        else { return nil }

        for source in sources {
            guard let info = IOPSGetPowerSourceDescription(snapshot, source)?.takeUnretainedValue() as? [String: Any],
                  info[kIOPSTypeKey] as? String == kIOPSInternalBatteryType,
                  let current = info[kIOPSCurrentCapacityKey] as? Int,
                  let max = info[kIOPSMaxCapacityKey] as? Int, max > 0
            else { continue }
            return BatteryStatus(
                percent: current * 100 / max,
                isOnBatteryPower: info[kIOPSPowerSourceStateKey] as? String == kIOPSBatteryPowerValue
            )
        }
        return nil
    }
}

/// Ends a session when the Mac runs on battery below the threshold set in Settings,
/// so keeping it awake never drains the battery flat.
@MainActor
final class BatteryGuard {
    private let sleepPreventer: SleepPreventer
    private var timer: AnyCancellable?
    private var cancellables = Set<AnyCancellable>()

    init(sleepPreventer: SleepPreventer) {
        self.sleepPreventer = sleepPreventer

        sleepPreventer.$isPreventingSleep
            .removeDuplicates()
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in self?.update() }
            .store(in: &cancellables)

        NotificationCenter.default.publisher(for: UserDefaults.didChangeNotification)
            .receive(on: DispatchQueue.main)
            .sink { [weak self] _ in self?.update() }
            .store(in: &cancellables)
    }

    /// Checks once a minute, only while a session runs and the guard is on.
    private func update() {
        let shouldWatch = sleepPreventer.isPreventingSleep && Preferences.batteryGuardEnabled
        guard shouldWatch else {
            timer = nil
            return
        }
        check()
        guard timer == nil else { return }
        timer = Timer.publish(every: 60, tolerance: 10, on: .main, in: .common)
            .autoconnect()
            .sink { [weak self] _ in self?.check() }
    }

    private func check() {
        let threshold = Preferences.batteryGuardThreshold
        guard sleepPreventer.isPreventingSleep,
              Preferences.batteryGuardEnabled,
              let battery = BatteryStatus.current(),
              battery.isOnBatteryPower,
              battery.percent < threshold
        else { return }
        sleepPreventer.allowSleep(reason: .lowBattery(threshold: threshold))
    }
}
