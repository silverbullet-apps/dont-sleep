const LABELS = ["macOS", "iOS", "Android", "Windows", "Linux", "Other"] as const;

/**
 * A coarse platform instead of the full user agent string. Accepts both raw user agents
 * (older rows) and labels this function already produced (newer rows).
 */
export function platform(userAgent: string): string {
  if ((LABELS as readonly string[]).includes(userAgent)) return userAgent;
  if (/iPhone|iPad|iPod/.test(userAgent)) return "iOS";
  if (/Macintosh|Mac OS X/.test(userAgent)) return "macOS";
  if (/Android/.test(userAgent)) return "Android";
  if (/Windows/.test(userAgent)) return "Windows";
  if (/Linux|CrOS/.test(userAgent)) return "Linux";
  return "Other";
}
