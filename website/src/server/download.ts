import { env } from "cloudflare:workers";
import { createHash } from "node:crypto";

// Link previews, crawlers and scripts that follow the download link shouldn't count as downloads.
const BOT_PATTERN = /bot|crawl|spider|slurp|preview|facebookexternalhit|curl|wget|python|httpclient|headless/i;

// One-way hash so unique visitors can be counted without storing IP addresses.
// Changing the salt resets unique counts.
function hashIP(ip: string): string {
  return createHash("sha256").update(ip + "dontsleep-salt").digest("hex").substring(0, 16);
}

/** Records one download. Never throws: a failed insert must not block the download. */
export async function recordDownload(request: Request): Promise<void> {
  const userAgent = request.headers.get("User-Agent") || "Unknown";
  if (BOT_PATTERN.test(userAgent)) return;

  try {
    const clientIP = request.headers.get("CF-Connecting-IP") || "0.0.0.0";
    const country = request.headers.get("CF-IPCountry") || "";
    const city = request.headers.get("CF-IPCity") || "";
    const referrer = request.headers.get("Referer") || "";
    const today = new Date().toISOString().split("T")[0];

    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO downloads (ip_hash, user_agent, country, city, version, referrer, session_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).bind(hashIP(clientIP), userAgent, country, city, "latest", referrer, crypto.randomUUID().slice(0, 16)),
      env.DB.prepare(
        `INSERT INTO daily_stats (date, total_downloads, unique_ips) VALUES (?, 1, 1)
         ON CONFLICT(date) DO UPDATE SET total_downloads = total_downloads + 1, updated_at = unixepoch()`,
      ).bind(today),
    ]);
  } catch (error) {
    console.error("Download tracking failed:", error);
  }
}
