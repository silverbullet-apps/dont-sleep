import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DOWNLOAD_PATH, GITHUB_URL } from "~/utils/site";
import { GitHubIcon, LogoMark } from "./Icons";

/**
 * A plain link, not a router Link: /download is a server route that counts the download and
 * redirects to the DMG. On click it passes along the site the visitor arrived from, since the
 * request's own Referer is this page.
 */
export function DownloadLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a
      href={DOWNLOAD_PATH}
      rel="nofollow"
      className={className}
      onClick={(event) => {
        const from = document.referrer;
        if (from && !from.startsWith(window.location.origin)) {
          event.currentTarget.href = `${DOWNLOAD_PATH}?from=${encodeURIComponent(from)}`;
        }
      }}
    >
      {children}
    </a>
  );
}

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
      <Link to="/" className="flex items-center gap-2.5 rounded-md font-display text-lg font-bold tracking-tight text-ink">
        <LogoMark className="size-8" />
        DontSleep
      </Link>
      <nav aria-label="Main" className="flex items-center gap-1 text-sm font-medium">
        <Link to="/changelog" className="hidden rounded-md px-3 py-2 text-slate hover:text-ink sm:block" activeProps={{ className: "text-ink" }}>
          Changelog
        </Link>
        <Link to="/stats" className="hidden rounded-md px-3 py-2 text-slate hover:text-ink sm:block" activeProps={{ className: "text-ink" }}>
          Stats
        </Link>
        <a href={GITHUB_URL} className="flex items-center gap-2 rounded-md px-3 py-2 text-slate hover:text-ink">
          <GitHubIcon className="size-4" />
          <span className="hidden sm:inline">GitHub</span>
          <span className="sr-only sm:hidden">GitHub</span>
        </a>
        <DownloadLink className="ml-1 rounded-full bg-ink px-4 py-2 text-white transition-colors hover:bg-night">
          Download
        </DownloadLink>
      </nav>
    </header>
  );
}

export function SiteFooter({ stats }: { stats?: { totalDownloads: number; countries: number } | null }) {
  return (
    <footer className="mt-24 bg-night-deep text-[#C9D2EE]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <LogoMark className="mb-5 size-12" />
            <p className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Keep your Mac awake.
            </p>
            {stats && stats.totalDownloads > 0 && (
              <p className="mt-3 text-[#9AA6CC]">
                <Link to="/stats" className="underline decoration-white/25 underline-offset-4 hover:text-white hover:decoration-white/60">
                  Downloaded {stats.totalDownloads.toLocaleString("en-US")} times
                  {stats.countries > 1 ? ` in ${stats.countries} countries` : ""}
                </Link>
                .
              </p>
            )}
          </div>
          <DownloadLink className="btn-sun self-start md:self-auto">Download for macOS</DownloadLink>
        </div>

        <div className="mt-14 flex flex-col gap-6 border-t border-white/10 pt-8 text-sm sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
            <Link to="/privacy" className="hover:text-white">Privacy</Link>
            <Link to="/terms" className="hover:text-white">Terms</Link>
            <Link to="/changelog" className="hover:text-white">Changelog</Link>
            <Link to="/stats" className="hover:text-white">Download stats</Link>
            <Link to="/" hash="faq" className="hover:text-white">FAQ</Link>
            <a href={GITHUB_URL} className="hover:text-white">GitHub</a>
            <a href="https://denpo.dev" className="hover:text-white">More apps by Denis</a>
          </nav>
          <p className="text-[#7F8BB3]">© {new Date().getFullYear()} Denis Povarov</p>
        </div>
      </div>
    </footer>
  );
}

/** Shared layout for the text pages (privacy, terms). */
export function DocumentPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16">
        <div className="max-w-[42rem]">
          <h1 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-ink sm:text-6xl">{title}</h1>
          <p className="mt-4 text-slate">Last updated {updated}</p>
          <div className="prose-doc mt-12">{children}</div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
