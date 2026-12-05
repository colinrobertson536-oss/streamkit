import { useQuery } from "@tanstack/react-query";

import { siteConfig, type StatsSource } from "@/config/site.config";
import { GAME_NAMES, profileUrlFor } from "@/lib/stats/providers";
import { getStatsCard } from "@/lib/stats/server";

function gameName(source: StatsSource) {
  return source.provider === "link" ? source.game : GAME_NAMES[source.provider];
}

function ProfileLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="mt-4 inline-block text-sm font-semibold text-primary hover:underline"
    >
      {children}
    </a>
  );
}

function StatsCard({ source, index }: { source: StatsSource; index: number }) {
  const isLink = source.provider === "link";
  const query = useQuery({
    queryKey: ["stats", index],
    queryFn: () => getStatsCard({ data: index }),
    enabled: !isLink,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  const data = query.data;
  const result = data?.ok ? data.result : undefined;
  const failed = query.isError || data?.ok === false;

  return (
    <div className="clip-hud bg-card border-l-2 border-primary p-5">
      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{gameName(source)}</p>
      {result?.player && (
        <p className="font-display text-3xl uppercase leading-tight">{result.player}</p>
      )}

      {!isLink && query.isPending && (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-label="Loading stats">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 animate-pulse bg-muted" />
          ))}
        </div>
      )}

      {result && result.stats.length > 0 && (
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {result.stats.map((s) => (
            <div key={s.label}>
              <dt className="text-xs uppercase tracking-widest text-muted-foreground">{s.label}</dt>
              <dd className="font-display text-3xl text-primary">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {failed && (
        <p className="mt-3 text-sm text-muted-foreground">
          Live stats aren't available right now.
          {/* Setup problems (missing key, wrong name) are only spelled out while developing. */}
          {import.meta.env.DEV && data?.ok === false && (
            <span className="mt-1 block text-destructive">{data.error}</span>
          )}
        </p>
      )}

      <ProfileLink href={profileUrlFor(source)}>
        {isLink ? (source.label ?? "View my stats") : "Full stats"}
      </ProfileLink>
    </div>
  );
}

export function StatsSection() {
  const { stats } = siteConfig;
  if (stats.length === 0) return null;

  return (
    <section id="stats" className="mx-auto max-w-6xl px-5 py-20">
      <div className="mb-8">
        <p className="text-sm tracking-[0.3em] text-primary">// SCOREBOARD</p>
        <h2 className="font-display text-5xl uppercase leading-none md:text-6xl">Stats</h2>
      </div>
      <div className={`grid gap-4 ${stats.length > 1 ? "md:grid-cols-2" : ""}`}>
        {stats.map((source, i) => (
          <StatsCard key={i} source={source} index={i} />
        ))}
      </div>
    </section>
  );
}
