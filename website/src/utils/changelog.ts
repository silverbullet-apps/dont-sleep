// CHANGELOG.md at the repository root is the single source of truth; the site renders it.
import source from "../../../CHANGELOG.md?raw";

export type Release = {
  version: string;
  /** "2025-11-10", or null while unreleased. */
  date: string | null;
  /** Paragraphs before the first ### section, as HTML. */
  intro: string[];
  sections: { title: string; items: string[] }[];
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The little inline Markdown the changelog uses: **bold**, `code` and [links](url). Input is escaped first. */
function inline(text: string) {
  return escapeHtml(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`(.+?)`/g, "<code>$1</code>")
    .replace(/\[(.+?)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2">$1</a>');
}

function parse(markdown: string): Release[] {
  const releases: Release[] = [];
  let release: Release | null = null;
  let section: Release["sections"][number] | null = null;

  for (const raw of markdown.split("\n")) {
    const line = raw.trim();
    const releaseHeading = line.match(/^## (\S+)\s+—\s+(.+)$/);
    if (releaseHeading) {
      const [, version, when] = releaseHeading;
      release = { version, date: /^\d{4}-\d{2}-\d{2}$/.test(when) ? when : null, intro: [], sections: [] };
      section = null;
      releases.push(release);
    } else if (!release) {
      continue;
    } else if (line.startsWith("### ")) {
      section = { title: line.slice(4), items: [] };
      release.sections.push(section);
    } else if (line.startsWith("- ") && section) {
      section.items.push(inline(line.slice(2)));
    } else if (line && !section) {
      release.intro.push(inline(line));
    }
  }
  return releases;
}

export const releases = parse(source);
