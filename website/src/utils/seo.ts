import { SITE_URL } from "./site";

/** Title, description, Open Graph and Twitter tags for one page. */
export const seo = ({
  title,
  description,
  path = "/",
  image = `${SITE_URL}/og-image.png`,
}: {
  title: string;
  description: string;
  path?: string;
  image?: string;
}) => [
  { title },
  { name: "description", content: description },
  { property: "og:type", content: "website" },
  { property: "og:site_name", content: "DontSleep" },
  { property: "og:url", content: `${SITE_URL}${path}` },
  { property: "og:title", content: title },
  { property: "og:description", content: description },
  { property: "og:image", content: image },
  { property: "og:image:width", content: "1200" },
  { property: "og:image:height", content: "630" },
  { name: "twitter:card", content: "summary_large_image" },
  { name: "twitter:title", content: title },
  { name: "twitter:description", content: description },
  { name: "twitter:image", content: image },
];
