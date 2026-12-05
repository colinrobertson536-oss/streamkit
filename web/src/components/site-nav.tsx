import { Link } from "@tanstack/react-router";
import { channelHomePath, fullName, siteConfig } from "@/config/site.config";

export const SECTION_TABS = [
  { id: "live", label: "Live" },
  ...(siteConfig.schedule.days.length > 0 ? [{ id: "schedule", label: "Schedule" }] : []),
  ...(siteConfig.stats.length > 0 ? [{ id: "stats", label: "Stats" }] : []),
  ...(siteConfig.merch ? [{ id: "merch", label: "Merch" }] : []),
];

const tabCls = (on: boolean) =>
  `clip-hud shrink-0 px-2.5 py-1.5 transition md:px-4 ${
    on
      ? "bg-primary font-semibold text-primary-foreground"
      : "text-muted-foreground hover:text-primary"
  }`;

export function SiteNav({ active }: { active: string }) {
  return (
    <nav className="fixed inset-x-0 top-0 z-20 border-b border-border bg-background/80 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 md:px-5">
        <Link to={channelHomePath} className="shrink-0" aria-label={`${fullName} home`}>
          <img
            src={siteConfig.avatar}
            alt=""
            width={36}
            height={36}
            className="clip-hud block size-8 border-2 border-primary object-cover md:size-9"
          />
        </Link>
        <div className="flex gap-1 text-xs uppercase tracking-widest md:gap-2 md:text-sm">
          {SECTION_TABS.map((t) => (
            <Link key={t.id} to={channelHomePath} hash={t.id} className={tabCls(active === t.id)}>
              {t.label}
            </Link>
          ))}
          {siteConfig.project && (
            <Link to="/project" className={tabCls(active === "project")}>
              {siteConfig.project.name}
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}
