import { createServerFn } from "@tanstack/react-start";

import { siteConfig } from "@/config/site.config";
import { fetchStats, StatsError, type StatsResult } from "./providers";

const CACHE_MS = 10 * 60 * 1000;
const cache = new Map<number, { at: number; value: StatsCardData }>();

export type StatsCardData = { ok: true; result: StatsResult } | { ok: false; error: string };

/**
 * Loads one stats card. The client sends only the card's position in
 * `siteConfig.stats`, never a player name, so nobody can use your site (and your
 * API keys) to look up other players.
 */
export const getStatsCard = createServerFn({ method: "GET" })
  .validator((index: unknown) => {
    if (typeof index !== "number" || !Number.isInteger(index) || !siteConfig.stats[index]) {
      throw new Error("Unknown stats card");
    }
    return index;
  })
  .handler(async ({ data: index }): Promise<StatsCardData> => {
    const hit = cache.get(index);
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.value;

    const source = siteConfig.stats[index];
    if (!source) return { ok: false, error: "Unknown stats card" };

    let value: StatsCardData;
    try {
      // On Cloudflare, secrets set with `wrangler secret put` appear in process.env.
      const result = await fetchStats(source, (name) => process.env[name]);
      value = { ok: true, result };
    } catch (error) {
      console.error("[stats]", error);
      value = {
        ok: false,
        error: error instanceof StatsError ? error.message : "Couldn't reach the stats service.",
      };
    }
    // Cache failures for a shorter time so a fixed key or config shows up quickly.
    cache.set(index, { at: value.ok ? Date.now() : Date.now() - CACHE_MS + 60_000, value });
    return value;
  });
