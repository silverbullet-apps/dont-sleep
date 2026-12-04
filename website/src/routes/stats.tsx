import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "~/components/SiteChrome";
import { getStats, type DownloadStats } from "~/server/stats";
import { seo } from "~/utils/seo";

export const Route = createFileRoute("/stats")({
  head: () => ({
    meta: seo({
      title: "Download stats — DontSleep",
      description: "How many people download DontSleep, from which countries, and how they find it. Public and anonymous.",
      path: "/stats",
    }),
  }),
  loader: () => getStats(),
  component: Stats,
});

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const fmt = (n: number) => n.toLocaleString("en-US");
const pct = (part: number, whole: number) => `${Math.round((part / Math.max(1, whole)) * 100)}%`;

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

function monthLabel(month: string, style: "short" | "long" = "long") {
  return new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", {
    month: style,
    year: "numeric",
    timeZone: "UTC",
  });
}

function relativeTime(timestamp: number) {
  const seconds = Math.round(timestamp - Date.now() / 1000);
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["month", 30 * 86400],
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

function Stats() {
  const stats = Route.useLoaderData();
  const router = useRouter();

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-ink sm:text-6xl">Download stats</h1>
        <p className="mt-4 max-w-[40rem] text-lg leading-relaxed text-slate">
          Every download from this site{stats?.since ? ` since ${monthLabel(stats.since)}` : ""}, counted in public.
          Nothing here identifies a person; the <Link to="/privacy" className="text-ink underline underline-offset-4">privacy policy</Link>{" "}
          lists exactly what is recorded.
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
  const figures = [
    ["Downloads", stats.totalDownloads],
    ["Unique visitors", stats.uniqueDownloads],
    ["Countries", stats.countries],
    ["In the last 30 days", stats.last30Days],
  ] as const;

  return (
    <>
      <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-ink/10 ring-1 ring-ink/10 lg:grid-cols-4">
        {figures.map(([label, value]) => (
          <div key={label} className="bg-paper px-5 py-5 sm:px-6">
            <dt className="text-sm text-slate">{label}</dt>
            <dd className="mt-1 text-4xl font-semibold tracking-[-0.02em] text-ink sm:text-5xl">{fmt(value)}</dd>
          </div>
        ))}
      </dl>

      {stats.monthly.length > 0 && <MonthlyChart monthly={stats.monthly} />}

      <div className="mt-20 grid gap-x-16 gap-y-16 lg:grid-cols-2">
        <Section
          id="sources"
          title="How people find DontSleep"
          note="The site visitors came from before downloading. Only the domain is kept."
        >
          <BarList
            rows={stats.sources.map((s) => ({ key: s.source, label: s.source, count: s.count }))}
            total={stats.totalDownloads}
          />
        </Section>

        <Section id="countries" title="Countries" note={`Downloads came from ${stats.countries} countries.`}>
          <BarList
            rows={stats.topCountries.slice(0, 10).map((c) => ({
              key: c.country,
              label: (
                <>
                  <span aria-hidden="true" className="mr-2">{flag(c.country)}</span>
                  {countryName(c.country)}
                </>
              ),
              count: c.count,
            }))}
            total={stats.totalDownloads}
          />
          {stats.topCountries.length > 10 && (
            <details className="group mt-5">
              <summary className="cursor-pointer list-none text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                <span className="group-open:hidden">Show all {stats.topCountries.length} countries</span>
                <span className="hidden group-open:inline">Show fewer</span>
              </summary>
              <ul className="mt-4 columns-2 gap-8 text-sm sm:columns-3">
                {stats.topCountries.slice(10).map((c) => (
                  <li key={c.country} className="flex justify-between gap-3 py-1 break-inside-avoid">
                    <span className="truncate text-ink">
                      <span aria-hidden="true" className="mr-1.5">{flag(c.country)}</span>
                      {countryName(c.country)}
                    </span>
                    <span className="tabular-nums text-slate">{c.count}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </Section>

        <Section id="platforms" title="Platforms" note="The device the download was started from.">
          <BarList
            rows={stats.platforms.map((p) => ({ key: p.platform, label: p.platform, count: p.count }))}
            total={stats.totalDownloads}
          />
        </Section>

        <Section id="latest" title="Latest downloads" note="Country and time only.">
          {stats.recentDownloads.length === 0 ? (
            <p className="text-slate">No downloads yet.</p>
          ) : (
            <ul className="divide-y divide-ink/10 border-y border-ink/10">
              {stats.recentDownloads.map((d, i) => (
                <li key={i} className="flex items-center justify-between gap-4 py-2.5">
                  <span className="text-ink">
                    <span aria-hidden="true" className="mr-2">{flag(d.country)}</span>
                    {countryName(d.country)}
                  </span>
                  <time
                    dateTime={new Date(d.timestamp * 1000).toISOString()}
                    className="text-sm text-slate"
                    suppressHydrationWarning
                  >
                    {relativeTime(d.timestamp)}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  );
}

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="font-display text-2xl font-bold tracking-[-0.015em] text-ink">
        {title}
      </h2>
      <p className="mt-1 text-sm text-slate">{note}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** Ranked horizontal bars, one series: name, bar, count and share. */
function BarList({ rows, total }: { rows: { key: string; label: ReactNode; count: number }[]; total: number }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <ol className="space-y-3">
      {rows.map((row) => (
        <li key={row.key} className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_4.5rem] items-center gap-4">
          <span className="truncate text-ink">{row.label}</span>
          <span className="h-2" aria-hidden="true">
            <span
              className="block h-full rounded-r-[4px] bg-dusk"
              style={{ width: `max(2px, ${(row.count / max) * 100}%)` }}
            />
          </span>
          <span className="text-right text-sm tabular-nums text-slate">
            <span className="font-semibold text-ink">{fmt(row.count)}</span>
            <span className="ml-2">{pct(row.count, total)}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function niceStep(max: number) {
  const rough = max / 3;
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, rough)));
  const step = [1, 2, 5, 10].map((m) => m * magnitude).find((s) => s >= rough) ?? magnitude * 10;
  return Math.max(1, step);
}

function MonthlyChart({ monthly }: { monthly: DownloadStats["monthly"] }) {
  const max = Math.max(1, ...monthly.map((m) => m.downloads));
  const step = niceStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const peak = monthly.reduce((a, b) => (b.downloads > a.downloads ? b : a));
  const current = new Date().toISOString().slice(0, 7);
  const showLabel = (month: string, i: number) =>
    i === 0 || i === monthly.length - 1 || (month.endsWith("-01") && i > 1 && i < monthly.length - 2);

  return (
    <section aria-labelledby="monthly-heading" className="mt-20">
      <h2 id="monthly-heading" className="font-display text-2xl font-bold tracking-[-0.015em] text-ink">
        Downloads per month
      </h2>
      <p className="mt-1 text-sm text-slate">
        Busiest month: {monthLabel(peak.month)}, with {fmt(peak.downloads)} downloads.
      </p>

      <figure className="mt-8">
        <div className="relative ml-8 h-64">
          {ticks.map((tick) => (
            <div
              key={tick}
              className="absolute inset-x-0 border-t border-ink/10"
              style={{ bottom: `${(tick / top) * 100}%` }}
              aria-hidden="true"
            >
              <span className="absolute -left-8 w-6 -translate-y-1/2 text-right text-xs tabular-nums text-slate">{tick}</span>
            </div>
          ))}
          <div className="absolute inset-0 flex items-end">
            {monthly.map((m) => {
              const height = (m.downloads / top) * 100;
              const partial = m.month === current;
              return (
                <div
                  key={m.month}
                  tabIndex={0}
                  aria-label={`${monthLabel(m.month)}: ${m.downloads} downloads${partial ? " so far" : ""}`}
                  className="group relative flex h-full flex-1 items-end justify-center px-px outline-none"
                >
                  <div
                    className={`w-full max-w-6 rounded-t-[4px] transition-colors group-hover:bg-night group-focus-visible:bg-night ${partial ? "bg-dusk/45" : "bg-dusk"}`}
                    style={{ height: m.downloads ? `max(2px, ${height}%)` : 0 }}
                  />
                  {m === peak && (
                    <span
                      className="absolute text-xs font-semibold text-ink group-hover:hidden group-focus-visible:hidden"
                      style={{ bottom: `calc(${height}% + 6px)` }}
                      aria-hidden="true"
                    >
                      {m.downloads}
                    </span>
                  )}
                  <div
                    role="tooltip"
                    className="pointer-events-none absolute z-10 hidden -translate-x-1/2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg group-hover:block group-focus-visible:block"
                    style={{ bottom: `calc(${height}% + 10px)`, left: "50%" }}
                  >
                    <div className="text-sm font-semibold">{fmt(m.downloads)} downloads</div>
                    <div className="text-white/70">
                      {monthLabel(m.month)}
                      {partial ? " (so far)" : ""}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="ml-8 mt-2 flex" aria-hidden="true">
          {monthly.map((m, i) => (
            <div key={m.month} className="relative flex-1">
              {showLabel(m.month, i) && (
                <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-xs text-slate">
                  {monthLabel(m.month, "short")}
                </span>
              )}
            </div>
          ))}
        </div>

        <details className="group mt-10">
          <summary className="cursor-pointer list-none text-sm font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
            <span className="group-open:hidden">Show as a table</span>
            <span className="hidden group-open:inline">Hide the table</span>
          </summary>
          <table className="mt-4 w-full max-w-sm text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-left text-slate">
                <th className="py-2 font-medium">Month</th>
                <th className="py-2 text-right font-medium">Downloads</th>
              </tr>
            </thead>
            <tbody>
              {monthly.map((m) => (
                <tr key={m.month} className="border-b border-ink/10">
                  <td className="py-1.5 text-ink">
                    {monthLabel(m.month)}
                    {m.month === current ? " (so far)" : ""}
                  </td>
                  <td className="py-1.5 text-right tabular-nums text-ink">{fmt(m.downloads)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </figure>
    </section>
  );
}
