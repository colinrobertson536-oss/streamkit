import { Link } from "@tanstack/react-router";

import { fullName, isDemoChannel, siteConfig, TWITCH_URL } from "@/config/site.config";

const { links } = siteConfig;

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-10 text-center text-sm text-muted-foreground">
      {!isDemoChannel && (
        <a href={TWITCH_URL} target="_blank" rel="noreferrer" className="hover:text-primary">
          twitch.tv/{siteConfig.twitchChannel}
        </a>
      )}
      {links.length > 0 && (
        <p className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1">
          {links.map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-primary"
            >
              {l.label}
            </a>
          ))}
        </p>
      )}
      <p className="mt-2">
        <Link to="/download" className="hover:text-primary">
          StreamKit download guide
        </Link>
      </p>
      <p className="mt-2">
        © {new Date().getFullYear()} {fullName}. GG.
      </p>
    </footer>
  );
}
