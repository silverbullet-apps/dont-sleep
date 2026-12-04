import { createFileRoute } from "@tanstack/react-router";
import { DownloadLink, SiteFooter, SiteHeader } from "~/components/SiteChrome";
import { releases } from "~/utils/changelog";
import { seo } from "~/utils/seo";
import { GITHUB_URL } from "~/utils/site";

export const Route = createFileRoute("/changelog")({
  head: () => ({
    meta: seo({
      title: "Changelog — DontSleep",
      description: "What changed in each release of DontSleep, the free macOS menu bar app that keeps your Mac awake.",
      path: "/changelog",
    }),
  }),
  component: Changelog,
});

const longDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });

function Changelog() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-10 sm:px-8 sm:pt-16">
        <h1 className="font-display text-5xl font-extrabold tracking-[-0.03em] text-ink sm:text-6xl">Changelog</h1>
        <p className="mt-4 max-w-[38rem] text-lg leading-relaxed text-slate">
          What changed in each release. Older versions are on{" "}
          <a href={`${GITHUB_URL}/releases`} className="text-ink underline underline-offset-4">
            GitHub
          </a>
          .
        </p>

        <ol className="mt-14">
          {releases.map((release, index) => (
            <li
              key={release.version}
              className="grid gap-4 border-t border-ink/10 py-10 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-12"
            >
              <div>
                <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-ink">{release.version}</h2>
                <p className="mt-1 text-sm text-slate">
                  {release.date ? <time dateTime={release.date}>{longDate(release.date)}</time> : "Not released yet"}
                </p>
                {index === 0 && release.date && (
                  <DownloadLink className="mt-5 inline-block rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-night">
                    Download {release.version}
                  </DownloadLink>
                )}
              </div>
              <div className="prose-doc max-w-[40rem]">
                {release.intro.map((paragraph) => (
                  <p key={paragraph} className="text-ink" dangerouslySetInnerHTML={{ __html: paragraph }} />
                ))}
                {release.sections.map((section) => (
                  <div key={section.title} className="mt-7 first:mt-0">
                    <h3 className="mb-2 font-sans text-sm font-semibold text-slate">{section.title}</h3>
                    <ul>
                      {section.items.map((item) => (
                        <li key={item} dangerouslySetInnerHTML={{ __html: item }} />
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </>
  );
}
