import { createFileRoute } from "@tanstack/react-router";
import { recordDownload } from "~/server/download";
import { RELEASE_DMG_URL } from "~/utils/site";

// A plain link to /download works everywhere, including Safari, which blocks
// window.open() after an awaited request. Counting happens before the redirect.
export const Route = createFileRoute("/download")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        await recordDownload(request);
        return new Response(null, {
          status: 302,
          headers: { Location: RELEASE_DMG_URL, "Cache-Control": "no-store" },
        });
      },
    },
  },
});
