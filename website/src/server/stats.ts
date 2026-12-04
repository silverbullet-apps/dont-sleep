import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";
import { platform } from "./platform";

export type DownloadStats = {
  totalDownloads: number;
  uniqueDownloads: number;
  countries: number;
  last30Days: number;
  /** First month with a download, "YYYY-MM". */
  since: string | null;
  /** Every month since the first download, zero-filled. */
  monthly: { month: string; downloads: number }[];
  /** All countries, most downloads first. */
  topCountries: { country: string; count: number }[];
  /** Where visitors came from before downloading, grouped by site. */
  sources: { source: string; count: number }[];
  platforms: { platform: string; count: number }[];
  /** Country and time only: city and browser stay private. */
  recentDownloads: { timestamp: number; country: string }[];
};

type Row = Record<string, unknown>;
const num = (row: Row | null | undefined, key: string) => Number(row?.[key] ?? 0);

/** Download count and number of countries for the home page. */
export const getHomeStats = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const row = await env.DB.prepare(
      `SELECT COUNT(*) AS total, COUNT(DISTINCT NULLIF(country, '')) AS countries FROM downloads`,
    ).first<Row>();
    return { totalDownloads: num(row, "total"), countries: num(row, "countries") };
  } catch (error) {
    console.error("Home stats failed:", error);
    return null;
  }
});

const SOURCE_NAMES: [RegExp, string][] = [
  [/(^|\.)chatgpt\.com$|(^|\.)openai\.com$/, "ChatGPT"],
  [/(^|\.)google\./, "Google"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/(^|\.)claude\.ai$/, "Claude"],
  [/(^|\.)github\.com$/, "GitHub"],
  [/(^|\.)yandex\./, "Yandex"],
  [/(^|\.)qwant\.com$/, "Qwant"],
  [/(^|\.)reddit\.com$/, "Reddit"],
  [/(^|\.)ycombinator\.com$/, "Hacker News"],
];

function sourceName(referrer: string): string {
  let host = "";
  try {
    host = new URL(referrer).hostname.replace(/^www\./, "");
  } catch {
    return "Direct or unknown";
  }
  if (!host || host === "dontsleep.denpo.dev" || host === "localhost") return "Direct or unknown";
  return SOURCE_NAMES.find(([pattern]) => pattern.test(host))?.[1] ?? host;
}

/** Folds anything past the top `keep` rows into one "Other" row. */
function topWithOther(rows: { source: string; count: number }[], keep: number) {
  const sorted = [...rows].sort((a, b) => b.count - a.count);
  const head = sorted.slice(0, keep);
  const rest = sorted.slice(keep).reduce((sum, r) => sum + r.count, 0);
  return rest > 0 ? [...head, { source: "Other sites", count: rest }] : head;
}

function monthsBetween(first: string, last: string) {
  const months: string[] = [];
  let [year, month] = first.split("-").map(Number);
  const [lastYear, lastMonth] = last.split("-").map(Number);
  while (year < lastYear || (year === lastYear && month <= lastMonth)) {
    months.push(`${year}-${String(month).padStart(2, "0")}`);
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }
  return months;
}

export const getStats = createServerFn({ method: "GET" }).handler(async (): Promise<DownloadStats | null> => {
  try {
    const [totals, countries, referrers, monthly, recent, agents] = await env.DB.batch<Row>([
      env.DB.prepare(
        `SELECT COUNT(*) AS total,
                COUNT(DISTINCT ip_hash) AS uniq,
                COUNT(DISTINCT NULLIF(country, '')) AS countries,
                SUM(timestamp >= unixepoch() - 30 * 86400) AS last30
         FROM downloads`,
      ),
      env.DB.prepare(
        `SELECT country, COUNT(*) AS count FROM downloads
         WHERE country != '' GROUP BY country ORDER BY count DESC`,
      ),
      env.DB.prepare(`SELECT referrer, COUNT(*) AS count FROM downloads GROUP BY referrer`),
      env.DB.prepare(
        `SELECT strftime('%Y-%m', timestamp, 'unixepoch') AS month, COUNT(*) AS downloads
         FROM downloads GROUP BY 1 ORDER BY 1`,
      ),
      env.DB.prepare(`SELECT timestamp, country FROM downloads ORDER BY timestamp DESC LIMIT 8`),
      env.DB.prepare(`SELECT user_agent, COUNT(*) AS count FROM downloads GROUP BY user_agent`),
    ]);

    const byPlatform = new Map<string, number>();
    for (const row of agents.results) {
      const name = platform(String(row.user_agent ?? ""));
      byPlatform.set(name, (byPlatform.get(name) ?? 0) + num(row, "count"));
    }

    const bySource = new Map<string, number>();
    for (const row of referrers.results) {
      const name = sourceName(String(row.referrer ?? ""));
      bySource.set(name, (bySource.get(name) ?? 0) + num(row, "count"));
    }

    const monthCounts = new Map(monthly.results.map((r) => [String(r.month), num(r, "downloads")]));
    const firstMonth = monthly.results[0] ? String(monthly.results[0].month) : null;
    const thisMonth = new Date().toISOString().slice(0, 7);

    const t = totals.results[0];
    return {
      totalDownloads: num(t, "total"),
      uniqueDownloads: num(t, "uniq"),
      countries: num(t, "countries"),
      last30Days: num(t, "last30"),
      since: firstMonth,
      monthly: firstMonth
        ? monthsBetween(firstMonth, thisMonth).map((month) => ({ month, downloads: monthCounts.get(month) ?? 0 }))
        : [],
      topCountries: countries.results.map((r) => ({ country: String(r.country), count: num(r, "count") })),
      sources: topWithOther(
        [...bySource].map(([source, count]) => ({ source, count })),
        7,
      ),
      platforms: [...byPlatform]
        .map(([platform, count]) => ({ platform, count }))
        .sort((a, b) => b.count - a.count),
      recentDownloads: recent.results.map((r) => ({ timestamp: num(r, "timestamp"), country: String(r.country ?? "") })),
    };
  } catch (error) {
    console.error("Stats failed:", error);
    return null;
  }
});
