import { fullName, siteConfig } from "@/config/site.config";

export const SITE_URL = siteConfig.siteUrl;

export function pageHead({
  path,
  title,
  description,
  image,
  imageAlt,
}: {
  path: "/" | "/project";
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}) {
  const url = new URL(path, SITE_URL).href;
  const imageUrl = new URL(image, SITE_URL).href;

  return {
    links: [{ rel: "canonical", href: url }],
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: fullName },
      { property: "og:url", content: url },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: imageUrl },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: path === "/" ? "summary" : "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
      { name: "twitter:image:alt", content: imageAlt },
    ],
  };
}
