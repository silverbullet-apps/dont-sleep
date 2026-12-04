import { createFileRoute, useRouter } from "@tanstack/react-router";
import { SiteFooter, SiteHeader } from "~/components/SiteChrome";
import { getStats, type DownloadStats } from "~/server/stats";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: seo({
      title: "Download stats — DontSleep",
      description: "How many people download DontSleep, and from where.",
      path: "/stats",
    }),
  }),
  loader: () => getStats(),
  component: Stats,
});

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return "Unknown";
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

function flag(code: string) {
  if (!/^[A-Z]{2}$/.test(code)) return "🌍";
  return String.fromCodePoint(...[...code].map((c) => 127397 + c.charCodeAt(0)));
}

function relativeTime(timestamp: number) {
  const seconds = Math.round(timestamp - Date.now() / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

/** The last 30 UTC days, including days without downloads. */
function lastThirtyDays(daily: DownloadStats["dailyStats"]) {
  const byDate = new Map(daily.map((d) => [d.date, d.downloads]));
  const today = new Date();
  return Array.from({ length: 30 }, (_, i) => {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - 29 + i));
    const date = day.toISOString().slice(0, 10);
    return { date, downloads: byDate.get(date) ?? 0 };
  });
}

const shortDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

function Stats() {
  const stats = Route.useLoaderData();
  const router = useRouter();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-ink sm:text-6xl">Download stats</h1>
        <p className="mt-4 max-w-[38rem] text-lg text-slate">
          Anonymous counts of downloads from this website. IP addresses are never stored, only a one-way hash.
        </p>

        {!stats ? (
          <div className="mt-14 border-t border-ink/10 pt-8">
            <p className="text-lg text-ink">The stats couldn’t be loaded from the database.</p>
            <button
              type="button"
              onClick={() => router.invalidate()}
              className="mt-4 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-night"
            >
              Try again
            </button>
          </div>
        ) : (
          <StatsBody stats={stats} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function StatsBody({ stats }: { stats: DownloadStats }) {
  const days = lastThirtyDays(stats.dailyStats);
  const max = Math.max(1, ...days.map((d) => d.downloads));
  const last30 = days.reduce((sum, d) => sum + d.downloads, 0);
  const topMax = Math.max(1, ...stats.topCountries.map((c) => c.count));

  const totals = [
    ["Downloads", stats.totalDownloads],
    ["Today (UTC)", stats.todayDownloads],
    ["Unique visitors", stats.uniqueDownloads],
    ["Countries", stats.countries],
  ] as const;

  return (
    <>
      <dl className="mt-14 grid grid-cols-2 border-t border-ink/10 lg:grid-cols-4">
        {totals.map(([label, value]) => (
          <div key={label} className="border-b border-ink/10 py-6 pr-6 lg:border-b-0">
            <dt className="text-sm text-slate">{label}</dt>
            <dd className="mt-1 font-display text-4xl font-bold tabular-nums tracking-[-0.02em] text-ink sm:text-5xl">
              {value.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>

      <section aria-labelledby="daily-heading" className="mt-16">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="daily-heading" className="font-display text-2xl font-bold tracking-[-0.015em] text-ink">
            Last 30 days
          </h2>
          <p className="text-sm text-slate">{last30.toLocaleString("en-US")} downloads</p>
        </div>
        <div className="mt-6 flex h-52 items-end gap-[3px] border-b border-ink/15" role="img" aria-label={`Daily downloads over the last 30 days, ${last30} in total, at most ${max} on one day.`}>
          {days.map((day) => (
            <div key={day.date} className="group relative flex h-full flex-1 items-end">
              <div
                className="w-full rounded-t-[3px] bg-night transition-colors group-hover:bg-sun"
                style={{ height: `${Math.max(day.downloads ? 4 : 1, (day.downloads / max) * 100)}%` }}
              />
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1.5 text-xs text-white group-hover:block">
                <span className="font-semibold">{day.downloads}</span> on {shortDate(day.date)}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-between text-xs text-slate">
          <span>{shortDate(days[0].date)}</span>
          <span>{shortDate(days[days.length - 1].date)}</span>
        </div>
      </section>

      <div className="mt-16 grid gap-16 lg:grid-cols-2">
        <section aria-labelledby="countries-heading">
          <h2 id="countries-heading" className="font-display text-2xl font-bold tracking-[-0.015em] text-ink">
            Top countries
          </h2>
          {stats.topCountries.length === 0 ? (
            <p className="mt-4 text-slate">No downloads with a known country yet.</p>
          ) : (
            <ol className="mt-6 space-y-3">
              {stats.topCountries.map((c) => (
                <li key={c.country} className="grid grid-cols-[1.75rem_minmax(0,9rem)_minmax(0,1fr)_3.5rem] items-center gap-3">
                  <span aria-hidden="true" className="text-xl">{flag(c.country)}</span>
                  <span className="truncate text-ink">{countryName(c.country)}</span>
                  <span className="h-2 rounded-full bg-night/10">
                    <span className="block h-full rounded-full bg-night" style={{ width: `${(c.count / topMax) * 100}%` }} />
                  </span>
                  <span className="text-right tabular-nums text-slate">{c.count.toLocaleString("en-US")}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="font-display text-2xl font-bold tracking-[-0.015em] text-ink">
            Latest downloads
          </h2>
          {stats.recentDownloads.length === 0 ? (
            <p className="mt-4 text-slate">No downloads yet.</p>
          ) : (
            <ul className="mt-6 divide-y divide-ink/10 border-y border-ink/10">
              {stats.recentDownloads.map((d, i) => (
                <li key={i} className="flex items-center justify-between gap-4 py-3">
                  <span className="flex items-center gap-3 text-ink">
                    <span aria-hidden="true" className="text-xl">{flag(d.country)}</span>
                    {countryName(d.country)}
                  </span>
                  <time dateTime={new Date(d.timestamp * 1000).toISOString()} className="text-sm text-slate" suppressHydrationWarning>
                    {relativeTime(d.timestamp)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
