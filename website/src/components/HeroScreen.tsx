import { useEffect, useState, type ReactNode } from "react";
import { MoonIcon, SunIcon } from "./Icons";

const PRESET_MINUTES = [15, 30, 60, 120, 240, 480];

/** null = sleep allowed; duration null = indefinitely. Mirrors the app's SleepPreventer. */
type Session = { endsAt: number | null; durationMin: number | null } | null;

function durationWords(minutes: number) {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = minutes / 60;
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

function clock(seconds: number) {
  const total = Math.ceil(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// Fixed positions (in %) so server and client render the same sky. Kept clear of the headline.
const STARS = [
  [4, 8, 1.5], [17, 5, 1], [31, 9, 2], [46, 6, 1], [58, 12, 1.5], [63, 58, 1],
  [68, 82, 2], [74, 66, 1], [79, 48, 1.5], [84, 88, 1], [88, 60, 2], [93, 74, 1],
  [97, 52, 1.5], [61, 94, 1], [3, 96, 1], [52, 97, 1.5],
] as const;

export function HeroScreen({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session>(null);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  // null until mounted: the clock depends on the visitor's time zone.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (session?.endsAt && now !== null && now >= session.endsAt) setSession(null);
  }, [now, session]);

  const awake = session !== null;
  const remaining =
    session?.endsAt && now !== null ? Math.max(0, (session.endsAt - now) / 1000) : null;

  const status = !session
    ? "Your Mac can sleep normally"
    : session.endsAt === null
      ? "Keeping your Mac awake"
      : `Awake until ${new Date(session.endsAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} · ${clock(remaining ?? 0)} left`;

  const start = (durationMin: number | null) => {
    setSession({ endsAt: durationMin ? Date.now() + durationMin * 60_000 : null, durationMin });
    setSubmenuOpen(false);
  };

  return (
    <div className="screen" data-awake={awake}>
      <div className="screen-sky screen-sky-night" aria-hidden="true">
        {STARS.map(([x, y, size], i) => (
          <span
            key={i}
            className="screen-star"
            style={{ left: `${x}%`, top: `${y}%`, width: size, height: size }}
          />
        ))}
      </div>
      <div className="screen-sky screen-sky-day" aria-hidden="true" />

      {/* Menu bar */}
      <div className="relative z-20 flex h-8 items-center justify-end gap-4 bg-white/10 px-4 text-[13px] font-medium text-(--fg) backdrop-blur-md transition-colors duration-1000 motion-reduce:transition-none sm:gap-5">
        <span className="flex items-center gap-1.5 rounded-md bg-white/20 px-2 py-0.5 tabular-nums">
          {awake ? <SunIcon className="size-4" /> : <MoonIcon className="size-4" />}
          {remaining !== null && <span>{clock(remaining)}</span>}
          <span className="sr-only">DontSleep: {status}</span>
        </span>
        <WifiIcon className="hidden size-4 sm:block" />
        <BatteryIcon className="hidden h-4 w-6 sm:block" />
        <span className="tabular-nums" suppressHydrationWarning>
          {now !== null
            ? new Intl.DateTimeFormat([], { weekday: "short", hour: "numeric", minute: "2-digit" }).format(now)
            : " "}
        </span>
      </div>

      <div className="relative z-10 grid gap-12 px-6 pb-14 pt-12 sm:px-10 md:grid-cols-[minmax(0,1fr)_17rem] md:gap-16 lg:grid-cols-[minmax(0,1fr)_19.5rem] md:pb-20 md:pt-16 lg:px-14">
        <div className="text-(--fg) transition-colors duration-1000 motion-reduce:transition-none">
          {children}
        </div>

        {/* The menu, hanging from the menu bar icon on wide screens */}
        <div className="relative z-10 md:-mt-14">
          <div className="relative w-full max-w-[17rem] md:ml-auto lg:max-w-[19.5rem]">
            <div
              role="group"
              aria-label="DontSleep menu demo"
              className="relative rounded-[10px] border border-black/10 bg-[#f6f6f8]/90 p-[5px] text-[13px] leading-none text-[#1d1d1f] lg:text-[14.5px] shadow-[0_12px_40px_-8px_rgba(10,20,48,0.45)] backdrop-blur-xl"
            >
              <p aria-live="polite" className="px-2.5 py-[5px] tabular-nums text-[#8a8a8e]">
                {status}
              </p>
              <MenuSeparator />
              <MenuButton onClick={() => (awake ? setSession(null) : start(null))}>
                {awake ? "Allow Sleep" : "Prevent Sleep"}
              </MenuButton>
              <MenuButton
                aria-expanded={submenuOpen}
                onClick={() => setSubmenuOpen((open) => !open)}
                trailing={<ChevronIcon className={`size-3 transition-transform ${submenuOpen ? "max-md:rotate-90" : ""}`} />}
              >
                Keep Awake For
              </MenuButton>

              {submenuOpen && (
                <div className="mx-1 mb-1 rounded-[7px] bg-black/[0.04] p-[3px] md:absolute md:right-[calc(100%-6px)] md:top-[34px] md:m-0 md:w-44 md:rounded-[10px] lg:top-[38px] lg:w-48 md:border md:border-black/10 md:bg-[#f6f6f8] md:p-[5px] md:shadow-[0_12px_40px_-8px_rgba(10,20,48,0.45)]">
                  {PRESET_MINUTES.map((minutes) => (
                    <MenuButton
                      key={minutes}
                      checked={awake && session?.durationMin === minutes}
                      onClick={() => start(minutes)}
                    >
                      {durationWords(minutes)}
                    </MenuButton>
                  ))}
                  <MenuSeparator />
                  <MenuButton checked={awake && session?.durationMin === null} onClick={() => start(null)}>
                    Indefinitely
                  </MenuButton>
                </div>
              )}

              <MenuSeparator />
              <MenuRow trailing="⌘,">Settings…</MenuRow>
              <MenuSeparator />
              <MenuRow trailing="⌘Q">Quit DontSleep</MenuRow>
            </div>
            <p className="mt-3 text-sm text-(--fg-muted) transition-colors duration-1000 motion-reduce:transition-none md:text-right">
              This menu works. Try a timer.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MenuSeparator() {
  return <div className="mx-2.5 my-[5px] h-px bg-black/10" />;
}

function MenuButton({
  children,
  onClick,
  checked,
  trailing,
  ...rest
}: {
  children: ReactNode;
  onClick: () => void;
  checked?: boolean;
  trailing?: ReactNode;
  "aria-expanded"?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={checked}
      className="group flex w-full items-center gap-1.5 rounded-[5px] py-[5px] pl-1 pr-2.5 text-left outline-none hover:bg-[#0a64d8] hover:text-white focus-visible:bg-[#0a64d8] focus-visible:text-white"
      {...rest}
    >
      <span className="w-3.5 text-center text-[11px]" aria-hidden="true">
        {checked ? "✓" : ""}
      </span>
      <span className="flex-1">{children}</span>
      {trailing && <span className="text-[#8a8a8e] group-hover:text-white/80 group-focus-visible:text-white/80">{trailing}</span>}
    </button>
  );
}

/** Items that exist in the real menu but do nothing on a web page. */
function MenuRow({ children, trailing }: { children: ReactNode; trailing: string }) {
  return (
    <div className="flex items-center gap-1.5 py-[5px] pl-1 pr-2.5 text-[#1d1d1f]/45" aria-hidden="true">
      <span className="w-3.5" />
      <span className="flex-1">{children}</span>
      <span>{trailing}</span>
    </div>
  );
}

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 12 12" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 2.5 8 6l-3.5 3.5" />
    </svg>
  );
}

function WifiIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M2 5.5a11.5 11.5 0 0 1 16 0M4.8 8.6a7.5 7.5 0 0 1 10.4 0M7.6 11.6a3.5 3.5 0 0 1 4.8 0" />
      <circle cx="10" cy="14" r="0.6" fill="currentColor" />
    </svg>
  );
}

function BatteryIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 26 13" className={className} fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="21.5" height="11.5" rx="3" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.2" />
      <rect x="2.5" y="2.5" width="14" height="8" rx="1.5" fill="currentColor" />
      <path d="M24 4.5v4" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
