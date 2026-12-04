import { createServerFn } from "@tanstack/react-start";
import { env } from "cloudflare:workers";

export type DownloadStats = {
  totalDownloads: number;
  todayDownloads: number;
  uniqueDownloads: number;
  countries: number;
  topCountries: { country: string; count: number }[];
  /** Country and time only: city and browser stay private. */
  recentDownloads: { timestamp: number; country: string }[];
  dailyStats: { date: string; downloads: number }[];
};

type Row = Record<string, unknown>;
const num = (row: Row | null | undefined, key: string) => Number(row?.[key] ?? 0);

/** Download count and number of countries for the home page footer. */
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

export const getStats = createServerFn({ method: "GET" }).handler(async (): Promise<DownloadStats | null> => {
  try {
    const [totals, countries, recent, daily] = await env.DB.batch<Row>([
      env.DB.prepare(
        `SELECT COUNT(*) AS total,
                COUNT(DISTINCT ip_hash) AS uniq,
                COUNT(DISTINCT NULLIF(country, '')) AS countries,
                SUM(date(timestamp, 'unixepoch') = date('now')) AS today
         FROM downloads`,
      ),
      env.DB.prepare(
        `SELECT country, COUNT(*) AS count FROM downloads
         WHERE country != '' GROUP BY country ORDER BY count DESC LIMIT 10`,
      ),
      env.DB.prepare(`SELECT timestamp, country FROM downloads ORDER BY timestamp DESC LIMIT 10`),
      env.DB.prepare(
        `SELECT date(timestamp, 'unixepoch') AS date, COUNT(*) AS downloads FROM downloads
         WHERE timestamp >= unixepoch() - 30 * 86400
         GROUP BY 1 ORDER BY 1`,
      ),
    ]);

    const t = totals.results[0];
    return {
      totalDownloads: num(t, "total"),
      todayDownloads: num(t, "today"),
      uniqueDownloads: num(t, "uniq"),
      countries: num(t, "countries"),
      topCountries: countries.results.map((r) => ({ country: String(r.country), count: num(r, "count") })),
      recentDownloads: recent.results.map((r) => ({ timestamp: num(r, "timestamp"), country: String(r.country ?? "") })),
      dailyStats: daily.results.map((r) => ({ date: String(r.date), downloads: num(r, "downloads") })),
    };
  } catch (error) {
    console.error("Stats failed:", error);
    return null;
  }
});
