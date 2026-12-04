import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { HeroScreen } from "~/components/HeroScreen";
import { MoonIcon, SunIcon } from "~/components/Icons";
import { DownloadLink, SiteFooter, SiteHeader } from "~/components/SiteChrome";
import { getHomeStats } from "~/server/stats";
import { GITHUB_URL } from "~/utils/site";

export const Route = createFileRoute("/")({
  loader: () => getHomeStats(),
  component: Home,
});

const TIMER_USES: { duration: string; use: string }[] = [
  { duration: "15 minutes", use: "Reading a long article or following a recipe without the screen dimming." },
  { duration: "30 minutes", use: "A call where you mostly listen and rarely touch the keyboard." },
  { duration: "1 hour", use: "A large download, a file transfer or a macOS update." },
  { duration: "2 hours", use: "A test suite, a render or a video export." },
  { duration: "4 hours", use: "An AI coding agent working through a long task while you step away." },
  { duration: "8 hours", use: "A backup or a batch job that runs overnight." },
  { duration: "Indefinitely", use: "Until you choose Allow Sleep." },
];

const FAQ: { question: string; answer: ReactNode }[] = [
  {
    question: "How do I set a timer?",
    answer: (
      <p>
        Click the DontSleep icon in the menu bar, choose Keep Awake For and pick a duration. The time left
        appears next to the icon; you can hide it in Settings. To stop early, choose Allow Sleep.
      </p>
    ),
  },
  {
    question: "Does it keep the display on too?",
    answer: (
      <p>
        Yes, by default. To let the screen sleep while your Mac keeps working, turn off Keep the display on in
        Settings. Closing the lid or choosing Sleep from the Apple menu still puts the Mac to sleep.
      </p>
    ),
  },
  {
    question: "Can I turn it on with a keyboard shortcut?",
    answer: (
      <p>
        Yes, through the Shortcuts app. Make a shortcut with DontSleep’s Turn DontSleep On or Off action, then
        choose Add Keyboard Shortcut in its details. Scripts can open <code>dontsleep://on?minutes=30</code>,{" "}
        <code>dontsleep://on</code> or <code>dontsleep://off</code> instead.
      </p>
    ),
  },
  {
    question: "Is it really free?",
    answer: <p>Yes. There’s no trial, subscription or paid version, and the source code is on GitHub.</p>,
  },
  {
    question: "Is DontSleep signed and notarized?",
    answer: (
      <p>
        Yes. It’s signed with an Apple Developer ID and notarized by Apple, so macOS opens it without a
        security warning.
      </p>
    ),
  },
  {
    question: "Does DontSleep collect any data?",
    answer: (
      <p>
        No. The app never connects to the internet: no analytics, no account, no update checks. Its
        settings stay on your Mac. This website counts downloads anonymously, as described in the{" "}
        <a href="/privacy">privacy policy</a>.
      </p>
    ),
  },
  {
    question: "How do I uninstall it?",
    answer: (
      <p>
        If you turned on Launch at login, turn it off in Settings first. Then choose Quit DontSleep from the
        menu and drag the app from Applications to the Trash.
      </p>
    ),
  },
];

function Home() {
  const stats = Route.useLoaderData();

  return (
    <>
      <SiteHeader />
      <main>
        <section className="mx-auto max-w-6xl px-3 sm:px-8">
          <HeroScreen>
            <h1 className="max-w-[12ch] text-balance font-display text-[clamp(2.75rem,6.4vw,5rem)] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Your Mac stays awake until you say so.
            </h1>
            <p className="mt-6 max-w-[33rem] text-lg leading-relaxed text-(--fg-muted)">
              DontSleep lives in the menu bar. Turn it on for a download, a build or a long call, or set a timer
              and let your Mac sleep again when it runs out.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <DownloadLink className="btn-sun">Download for macOS</DownloadLink>
              <a href={GITHUB_URL} className="font-medium underline decoration-current/30 underline-offset-4 hover:decoration-current">
                View the source on GitHub
              </a>
            </div>
            <p className="mt-6 text-sm text-(--fg-muted)">
              Free. Needs macOS 13 or later and runs natively on Apple silicon and Intel.
              {stats && stats.totalDownloads > 0 && (
                <>
                  {" "}
                  <Link to="/stats" className="underline decoration-current/30 underline-offset-4 hover:decoration-current">
                    Downloaded {stats.totalDownloads.toLocaleString("en-US")} times in {stats.countries} countries
                  </Link>
                  .
                </>
              )}
            </p>
          </HeroScreen>
        </section>

        <section aria-labelledby="timer-heading" className="mx-auto mt-28 max-w-6xl px-5 sm:mt-36 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div className="lg:sticky lg:top-12 lg:self-start">
              <h2 id="timer-heading" className="text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl">
                Set it for the job, then forget about it.
              </h2>
              <p className="mt-6 max-w-[30rem] text-lg leading-relaxed text-slate">
                Choose Keep Awake For in the menu. When the time is up, DontSleep lets your Mac sleep on its own
                schedule again, and the countdown next to the icon shows how long is left.
              </p>
              <p className="mt-4 text-slate">
                New in version 1.1.{" "}
                <Link to="/changelog" className="text-ink underline underline-offset-4">
                  See what else changed
                </Link>
                .
              </p>
            </div>
            <dl className="border-b border-ink/10">
              {TIMER_USES.map(({ duration, use }) => (
                <div
                  key={duration}
                  className="grid gap-1 border-t border-ink/10 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8 sm:py-6"
                >
                  <dt className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">{duration}</dt>
                  <dd className="text-slate sm:pt-1">{use}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="details-heading" className="mx-auto mt-28 max-w-6xl px-5 sm:mt-36 sm:px-8">
          <h2 id="details-heading" className="max-w-[18ch] text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl">
            Everything else is small on purpose.
          </h2>
          <div className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            <Detail title="Sun or moon">
              The menu bar icon shows the state at a glance: <SunIcon className="inline size-4 -translate-y-px text-[#C88A12]" />{" "}
              means awake, <MoonIcon className="inline size-4 -translate-y-px text-night" /> means your Mac sleeps as usual.
              Turn on one-click mode to switch it without opening the menu.
            </Detail>
            <Detail title="Screen on or off">
              Keep the display awake for slides and video calls, or let it sleep while a download or a build keeps
              running.
            </Detail>
            <Detail title="Stops on low battery">
              On battery, DontSleep can turn itself off below 10, 20, 30 or 50 percent, so a forgotten session never
              drains your Mac.
            </Detail>
            <Detail title="Shortcuts and scripts">
              Use DontSleep’s actions in the Shortcuts app to give it a keyboard shortcut, or open a{" "}
              <code>dontsleep://</code> link from a script.
            </Detail>
            <Detail title="Launch at login">
              Start DontSleep with your Mac and, if you like, have it keep the Mac awake straight away.
            </Detail>
            <Detail title="Nothing leaves your Mac">
              No account, no analytics, no network access. Settings are stored locally.
            </Detail>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-heading" className="mx-auto mt-28 max-w-6xl scroll-mt-8 px-5 sm:mt-36 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div>
              <h2 id="faq-heading" className="text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl">
                Questions
              </h2>
              <p className="mt-5 max-w-[26rem] text-lg leading-relaxed text-slate">
                Something missing? Ask in{" "}
                <a href={`${GITHUB_URL}/issues`} className="text-ink underline underline-offset-4">
                  GitHub issues
                </a>
                .
              </p>
            </div>
            <div className="border-b border-ink/10">
              {FAQ.map(({ question, answer }) => (
                <details key={question} className="faq group border-t border-ink/10">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 rounded-md py-5 text-lg font-semibold text-ink">
                    {question}
                    <span aria-hidden="true" className="relative size-4 shrink-0">
                      <span className="absolute left-0 top-1/2 h-0.5 w-4 -translate-y-1/2 rounded bg-current" />
                      <span className="absolute left-1/2 top-0 h-4 w-0.5 -translate-x-1/2 rounded bg-current transition-transform group-open:rotate-90 motion-reduce:transition-none" />
                    </span>
                  </summary>
                  <div className="max-w-[38rem] pb-6 leading-relaxed text-slate [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">
                    {answer}
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter stats={stats} />
    </>
  );
}

function Detail({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="font-display text-xl font-bold tracking-[-0.01em] text-ink">{title}</h3>
      <p className="mt-2 leading-relaxed text-slate">{children}</p>
    </div>
  );
}
