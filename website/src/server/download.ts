import { env } from "cloudflare:workers";
import { createHash } from "node:crypto";
import { platform } from "./platform";

// Link previews, crawlers and scripts that follow the download link shouldn't count as downloads.
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|httpclient|headless/i;

// One-way hash so unique visitors can be counted without storing IP addresses.
// Changing the salt resets unique counts.
function hashIP(ip: string): string {
  return createHash("sha256").update(ip + "dontsleep-salt").digest("hex").substring(0, 16);
}

/**
 * The site the visitor came from before landing on dontsleep.denpo.dev. The Referer header of a
 * /download request is our own page, so the link passes the landing page's referrer as ?from=.
 * Only the origin is kept, never the full URL.
 */
function originalReferrer(request: Request): string {
  const own = new URL(request.url).hostname;
  const candidates = [new URL(request.url).searchParams.get("from"), request.headers.get("Referer")];
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const url = new URL(candidate);
      if (url.hostname !== own && /^https?:$/.test(url.protocol)) return url.origin;
    } catch {
      // not a URL; ignore
    }
  }
  return "";
}

/** Records one download. Never throws: a failed insert must not block the download. */
export async function recordDownload(request: Request): Promise<void> {
  const userAgent = request.headers.get("User-Agent") || "Unknown";
  if (BOT_PATTERN.test(userAgent)) return;

  try {
    const clientIP = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
    const country = request.headers.get("CF-IPCountry") || "";
    const referrer = originalReferrer(request);
    const today = new Date().toISOString().split("T")[0];

    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO downloads (ip_hash, user_agent, country, city, version, referrer, session_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).bind(hashIP(clientIP), platform(userAgent), country, "", "latest", referrer, crypto.randomUUID().slice(0, 16)),
      env.DB.prepare(
        `INSERT INTO daily_stats (date, total_downloads, unique_ips) VALUES (?, 1, 1)
         ON CONFLICT(date) DO UPDATE SET total_downloads = total_downloads + 1, updated_at = unixepoch()`,
      ).bind(today),
    ]);
  } catch (error) {
    console.error("Download tracking failed:", error);
  }
}
