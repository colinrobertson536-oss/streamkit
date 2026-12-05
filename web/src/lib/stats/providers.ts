/**
 * Game stats providers. Each one turns a `stats` entry from site.config.ts into a
 * small, uniform result the Stats section can render.
 *
 * These run on the server only (see ./server.ts), because most of the APIs need a
 * key, and a key in browser code would be visible to every visitor.
 *
 * Adding a game: add a source type in site.config.ts, a key below in STATS_KEYS if it
 * needs one, and a case in `fetchStats`. Missing fields are skipped, never shown
 * as "undefined".
 */
import type { StatsSource } from "@/config/site.config";

export type Stat = { label: string; value: string };

export type StatsResult = {
  game: string;
  player: string;
  stats: Stat[];
  profileUrl?: string;
};

/** Environment variable that holds each provider's API key (null = no key needed). */
export const STATS_KEYS: Record<StatsSource["provider"], string | null> = {
  faceit: "FACEIT_API_KEY",
  "steam-cs2": "STEAM_API_KEY",
  valorant: "HENRIK_API_KEY",
  overwatch: null,
  apex: "APEX_API_KEY",
  fortnite: "FORTNITE_API_KEY",
  link: null,
};

export const GAME_NAMES: Record<StatsSource["provider"], string> = {
  faceit: "Counter-Strike 2",
  "steam-cs2": "Counter-Strike 2",
  valorant: "Valorant",
  overwatch: "Overwatch 2",
  apex: "Apex Legends",
  fortnite: "Fortnite",
  link: "",
};

export class StatsError extends Error {}

type Fetch = typeof fetch;
type Json = Record<string, unknown>;

/** Reads a nested field like "data.current.rr" without throwing on missing parts. */
export function pick(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((cur, key) => {
    if (cur && typeof cur === "object" && key in (cur as Json)) return (cur as Json)[key];
    return undefined;
  }, obj);
}

function fmt(value: unknown, suffix = ""): string | null {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    const rounded = Number.isInteger(value) ? value : Math.round(value * 100) / 100;
    return `${rounded.toLocaleString("en-US")}${suffix}`;
  }
  return `${String(value)}${suffix}`;
}

/** Builds the stat list, dropping any field the API didn't return. */
function stats(entries: [string, string | null][]): Stat[] {
  return entries
    .filter((e): e is [string, string] => e[1] !== null)
    .map(([label, value]) => ({ label, value }));
}

function hours(seconds: unknown): string | null {
  return typeof seconds === "number" ? fmt(Math.round(seconds / 3600), " h") : null;
}

function capitalize(s: unknown): string | null {
  return typeof s === "string" && s ? s.charAt(0).toUpperCase() + s.slice(1) : null;
}

async function getJson(
  fetchImpl: Fetch,
  url: string,
  headers: Record<string, string> = {},
): Promise<Json> {
  const res = await fetchImpl(url, { headers: { Accept: "application/json", ...headers } });
  if (res.status === 404)
    throw new StatsError("Player not found. Check the name in site.config.ts.");
  if (res.status === 401 || res.status === 403) throw new StatsError("The API key was rejected.");
  if (res.status === 429) throw new StatsError("Rate limited by the stats API. Try again shortly.");
  if (!res.ok) {
    const detail = apiErrorMessage(await res.text().catch(() => ""));
    throw new StatsError(`Stats API returned HTTP ${res.status}${detail ? `: ${detail}` : "."}`);
  }
  return (await res.json()) as Json;
}

/** Pulls a readable message out of an API's error body, e.g. FACEIT's invalid_token. */
function apiErrorMessage(body: string): string | null {
  try {
    const json = JSON.parse(body) as unknown;
    for (const path of ["error_description", "message", "error", "errors.0.message"]) {
      const value = pick(json, path);
      if (typeof value === "string" && value) return value.slice(0, 200);
    }
  } catch {
    // Not JSON: fall through.
  }
  return null;
}

const enc = encodeURIComponent;

/** Public profile page for a source, used for the "Full stats" button and as a fallback. */
export function profileUrlFor(source: StatsSource): string {
  switch (source.provider) {
    case "faceit":
      return `https://www.faceit.com/en/players/${enc(source.nickname)}`;
    case "steam-cs2":
      return /^\d{17}$/.test(source.steamId)
        ? `https://steamcommunity.com/profiles/${source.steamId}`
        : `https://steamcommunity.com/id/${enc(source.steamId)}`;
    case "valorant":
      return `https://tracker.gg/valorant/profile/riot/${enc(`${source.name}#${source.tag}`)}/overview`;
    case "overwatch":
      return `https://overwatch.blizzard.com/en-us/career/${enc(source.battleTag.replace("#", "-"))}/`;
    case "apex":
      return `https://apexlegendsstatus.com/profile/${source.platform}/${enc(source.player)}`;
    case "fortnite":
      return `https://fortnitetracker.com/profile/all/${enc(source.name)}`;
    case "link":
      return source.url;
  }
}

export async function fetchStats(
  source: StatsSource,
  getKey: (name: string) => string | undefined,
  fetchImpl: Fetch = fetch,
): Promise<StatsResult> {
  const keyName = STATS_KEYS[source.provider];
  const key = keyName ? getKey(keyName) : undefined;
  if (keyName && !key) throw new StatsError(`Missing ${keyName}. See "Game stats" in the README.`);
  const auth = { Authorization: key ?? "" };
  const game = GAME_NAMES[source.provider];

  switch (source.provider) {
    case "faceit": {
      const base = "https://open.faceit.com/data/v4";
      const bearer = { Authorization: `Bearer ${key}` };
      const player = await getJson(
        fetchImpl,
        `${base}/players?nickname=${enc(source.nickname)}&game=cs2`,
        bearer,
      );
      const id = pick(player, "player_id");
      if (typeof id !== "string") throw new StatsError("Player not found on FACEIT.");
      const life = pick(
        await getJson(fetchImpl, `${base}/players/${enc(id)}/stats/cs2`, bearer),
        "lifetime",
      ) as Json;
      const lf = (...names: string[]) => names.map((n) => life?.[n]).find((v) => v !== undefined);
      return {
        game,
        player: String(pick(player, "nickname") ?? source.nickname),
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["FACEIT Elo", fmt(pick(player, "games.cs2.faceit_elo"))],
          ["Level", fmt(pick(player, "games.cs2.skill_level"))],
          ["K/D", fmt(lf("Average K/D Ratio", "K/D Ratio"))],
          ["Win rate", fmt(lf("Win Rate %"), "%")],
          ["Headshots", fmt(lf("Average Headshots %"), "%")],
          ["Matches", fmt(lf("Matches"))],
        ]),
      };
    }

    case "steam-cs2": {
      const base = "https://api.steampowered.com";
      let steamId = source.steamId;
      if (!/^\d{17}$/.test(steamId)) {
        const vanity = await getJson(
          fetchImpl,
          `${base}/ISteamUser/ResolveVanityURL/v1/?key=${enc(key!)}&vanityurl=${enc(steamId)}`,
        );
        if (pick(vanity, "response.success") !== 1)
          throw new StatsError("Steam profile not found.");
        steamId = String(pick(vanity, "response.steamid"));
      }
      const data = await getJson(
        fetchImpl,
        `${base}/ISteamUserStats/GetUserStatsForGame/v2/?appid=730&key=${enc(key!)}&steamid=${enc(steamId)}`,
      );
      const list =
        (pick(data, "playerstats.stats") as { name: string; value: number }[] | undefined) ?? [];
      const all = new Map(list.map((x) => [x.name, x.value]));
      const s = {
        kills: all.get("total_kills"),
        deaths: all.get("total_deaths"),
        headshots: all.get("total_kills_headshot"),
        wins: all.get("total_wins"),
        time: all.get("total_time_played"),
      };
      const kd = s.kills && s.deaths ? s.kills / s.deaths : undefined;
      const hs = s.kills && s.headshots ? (s.headshots / s.kills) * 100 : undefined;
      return {
        game,
        player: source.steamId,
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["Kills", fmt(s.kills)],
          ["K/D", fmt(kd)],
          ["Headshots", fmt(hs === undefined ? undefined : Math.round(hs), "%")],
          ["Wins", fmt(s.wins)],
          ["Hours played", hours(s.time)],
        ]),
      };
    }

    case "valorant": {
      const base = "https://api.henrikdev.xyz/valorant";
      const who = `${enc(source.name)}/${enc(source.tag)}`;
      const [mmr, account] = await Promise.all([
        getJson(
          fetchImpl,
          `${base}/v3/mmr/${source.region}/${source.platform ?? "pc"}/${who}`,
          auth,
        ),
        getJson(fetchImpl, `${base}/v2/account/${who}`, auth).catch(() => ({})),
      ]);
      return {
        game,
        player: `${source.name}#${source.tag}`,
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["Rank", fmt(pick(mmr, "data.current.tier.name"))],
          ["RR", fmt(pick(mmr, "data.current.rr"))],
          ["Peak", fmt(pick(mmr, "data.peak.tier.name"))],
          ["Account level", fmt(pick(account, "data.account_level"))],
        ]),
      };
    }

    case "overwatch": {
      const base = "https://overfast-api.tekrop.fr";
      const id = enc(source.battleTag.replace("#", "-"));
      const platform = source.platform ?? "pc";
      const [summary, overview] = await Promise.all([
        getJson(fetchImpl, `${base}/players/${id}/summary`),
        getJson(fetchImpl, `${base}/players/${id}/stats/summary`).catch(() => ({})),
      ]);
      const rank = (role: string) => {
        const division = capitalize(pick(summary, `competitive.${platform}.${role}.division`));
        const tier = pick(summary, `competitive.${platform}.${role}.tier`);
        return division ? `${division}${tier ? ` ${tier}` : ""}` : null;
      };
      return {
        game,
        player: String(pick(summary, "username") ?? source.battleTag),
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["Tank", rank("tank")],
          ["Damage", rank("damage")],
          ["Support", rank("support")],
          ["Win rate", fmt(pick(overview, "general.winrate"), "%")],
          ["KDA", fmt(pick(overview, "general.kda"))],
          ["Hours played", hours(pick(overview, "general.time_played"))],
        ]),
      };
    }

    case "apex": {
      const data = await getJson(
        fetchImpl,
        `https://api.apexlegendsstatus.com/bridge?player=${enc(source.player)}&platform=${source.platform}`,
        auth,
      );
      if (typeof data["Error"] === "string") throw new StatsError(data["Error"]);
      const rankName = pick(data, "global.rank.rankName");
      const rankDiv = pick(data, "global.rank.rankDiv");
      return {
        game,
        player: String(pick(data, "global.name") ?? source.player),
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["Rank", fmt(rankName ? `${rankName}${rankDiv ? ` ${rankDiv}` : ""}` : null)],
          ["RP", fmt(pick(data, "global.rank.rankScore"))],
          ["Level", fmt(pick(data, "global.level"))],
        ]),
      };
    }

    case "fortnite": {
      const data = await getJson(
        fetchImpl,
        `https://fortnite-api.com/v2/stats/br/v2?name=${enc(source.name)}&accountType=${source.accountType ?? "epic"}`,
        auth,
      );
      const o = (field: string) => pick(data, `data.stats.all.overall.${field}`);
      return {
        game,
        player: String(pick(data, "data.account.name") ?? source.name),
        profileUrl: profileUrlFor(source),
        stats: stats([
          ["Wins", fmt(o("wins"))],
          ["Win rate", fmt(o("winRate"), "%")],
          ["Kills", fmt(o("kills"))],
          ["K/D", fmt(o("kd"))],
          ["Matches", fmt(o("matches"))],
          ["Battle Pass", fmt(pick(data, "data.battlePass.level"))],
        ]),
      };
    }

    case "link":
      return { game: source.game, player: source.label ?? "", stats: [], profileUrl: source.url };
  }
}
