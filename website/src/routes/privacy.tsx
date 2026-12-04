import { createFileRoute } from "@tanstack/react-router";
import { DocumentPage } from "~/components/SiteChrome";
import { seo } from "~/utils/seo";
import { GITHUB_URL } from "~/utils/site";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: seo({
      title: "Privacy policy — DontSleep",
      description: "The DontSleep app collects no data. The website counts downloads anonymously.",
      path: "/privacy",
    }),
  }),
  component: Privacy,
});

function Privacy() {
  return (
    <DocumentPage title="Privacy policy" updated="December 4, 2026">
      <p>
        <strong>In short:</strong> the DontSleep app collects nothing and never connects to the internet.
        This website keeps an anonymous count of downloads, described below.
      </p>

      <h2>The app</h2>
      <p>
        DontSleep runs entirely on your Mac. It uses macOS power management to keep your Mac and display
        awake, and stores its settings (such as launch at login and the menu bar countdown) locally in your
        user preferences.
      </p>
      <ul>
        <li>No personal information is collected.</li>
        <li>No analytics, crash reporting or usage tracking.</li>
        <li>No account and no advertising.</li>
        <li>No network connections: the app runs in the macOS sandbox without network access.</li>
      </ul>
      <p>
        Links in the app’s Settings window, such as this website and GitHub, open in your web browser.
      </p>

      <h2>This website</h2>
      <p>
        When you choose Download, the site records the download so we can see how many people use
        DontSleep. Each record contains:
      </p>
      <ul>
        <li>the date and time;</li>
        <li>the country of your connection, as estimated by our host, Cloudflare;</li>
        <li>your platform (for example macOS or Windows), not the full browser details;</li>
        <li>the website that sent you here, such as a search engine (only its domain);</li>
        <li>a one-way hash of your IP address, used only to count unique downloads. The IP address itself is not stored.</li>
      </ul>
      <p>
        The site sets no cookies and loads no third-party scripts, fonts or trackers. The public{" "}
        <a href="/stats">download stats</a> page shows these records only as totals by month, country,
        platform and referring website, plus the country and time of the latest few downloads. The
        website is hosted on Cloudflare, which processes requests under its own privacy policy.
      </p>

      <h2>Open source</h2>
      <p>
        You can check all of this yourself: the source code of the app and this website is on{" "}
        <a href={GITHUB_URL}>GitHub</a>.
      </p>

      <h2>Changes</h2>
      <p>If this policy changes, the new version will be posted here with a new date.</p>

      <h2>Contact</h2>
      <p>
        Questions about privacy? Open an issue on <a href={`${GITHUB_URL}/issues`}>GitHub</a> or get in touch
        through <a href="https://denpo.dev">denpo.dev</a>.
      </p>
    </DocumentPage>
  );
}
