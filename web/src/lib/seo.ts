import { fullName, siteConfig } from "@/config/site.config";

const SITE_URL = siteConfig.siteUrl;

export function pageHead({
  path,
  title,
  description,
  image,
  imageAlt,
}: {
  path: "/" | "/channel" | "/project";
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
      { name: "twitter:card", content: path === "/project" ? "summary_large_image" : "summary" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
      { name: "twitter:image:alt", content: imageAlt },
    ],
  };
}

export function channelHomeHead(path: "/" | "/channel") {
  const { avatar, description, game } = siteConfig;
  return {
    ...pageHead({
      path,
      title: `${fullName} | Live${game ? ` ${game}` : ""} Streams & Schedule`,
      description,
      image: avatar,
      imageAlt: `${fullName} channel logo`,
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: fullName,
          url: new URL(path, SITE_URL).href,
        }),
      },
    ],
  };
}
