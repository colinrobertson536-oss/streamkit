import { describe, expect, it, vi } from "vitest";

import type { StatsSource } from "@/config/site.config";
import { fetchStats, profileUrlFor, StatsError } from "@/lib/stats/providers";

/** A fake fetch that answers by URL substring and records every request. */
function mockFetch(routes: Record<string, unknown>, status = 200) {
  return vi.fn(async (url: string | URL | Request) => {
    const href = String(url);
    const match = Object.keys(routes).find((part) => href.includes(part));
    if (!match) return new Response("not found", { status: 404 });
    return new Response(JSON.stringify(routes[match]), { status });
  }) as unknown as typeof fetch & {
    mock: { calls: [string, { headers?: Record<string, string> }?][] };
  };
}

const keys = (name: string) => `test-${name}`;
const values = (r: { stats: { label: string; value: string }[] }) =>
  Object.fromEntries(r.stats.map((s) => [s.label, s.value]));

describe("stats providers", () => {
  it("FACEIT: Elo, level and lifetime stats", async () => {
    const f = mockFetch({
      "/players?nickname=": {
        player_id: "abc",
        nickname: "Ace",
        games: { cs2: { faceit_elo: 2150, skill_level: 10 } },
      },
      "/players/abc/stats/cs2": {
        lifetime: {
          "Average K/D Ratio": "1.21",
          "Win Rate %": "54",
          Matches: "812",
          "Average Headshots %": "48",
        },
      },
    });
    const r = await fetchStats({ provider: "faceit", nickname: "Ace" }, keys, f);
    expect(r.player).toBe("Ace");
    expect(values(r)).toEqual({
      "FACEIT Elo": "2,150",
      Level: "10",
      "K/D": "1.21",
      "Win rate": "54%",
      Headshots: "48%",
      Matches: "812",
    });
    expect(f.mock.calls[0]?.[1]?.headers?.["Authorization"]).toBe("Bearer test-FACEIT_API_KEY");
  });

  it("Steam CS2: resolves a vanity name and derives K/D and HS%", async () => {
    const f = mockFetch({
      ResolveVanityURL: { response: { success: 1, steamid: "76561190000000000" } },
      GetUserStatsForGame: {
        playerstats: {
          stats: [
            { name: "total_kills", value: 1000 },
            { name: "total_deaths", value: 800 },
            { name: "total_kills_headshot", value: 450 },
            { name: "total_wins", value: 300 },
            { name: "total_time_played", value: 360000 },
          ],
        },
      },
    });
    const r = await fetchStats({ provider: "steam-cs2", steamId: "myvanity" }, keys, f);
    expect(values(r)).toEqual({
      Kills: "1,000",
      "K/D": "1.25",
      Headshots: "45%",
      Wins: "300",
      "Hours played": "100 h",
    });
    expect(String(f.mock.calls[1]?.[0])).toContain("steamid=76561190000000000");
  });

  it("Valorant: rank, RR, peak and level", async () => {
    const f = mockFetch({
      "/v3/mmr/eu/pc/": {
        data: {
          current: { tier: { name: "Diamond 2" }, rr: 47 },
          peak: { tier: { name: "Ascendant 1" } },
        },
      },
      "/v2/account/": { data: { account_level: 212 } },
    });
    const r = await fetchStats(
      { provider: "valorant", name: "Ace", tag: "EUW", region: "eu" },
      keys,
      f,
    );
    expect(r.player).toBe("Ace#EUW");
    expect(values(r)).toEqual({
      Rank: "Diamond 2",
      RR: "47",
      Peak: "Ascendant 1",
      "Account level": "212",
    });
    expect(f.mock.calls[0]?.[1]?.headers?.["Authorization"]).toBe("test-HENRIK_API_KEY");
  });

  it("Overwatch: role ranks and summary, no key needed", async () => {
    const f = mockFetch({
      "/players/Ace-1234/summary": {
        username: "Ace",
        competitive: {
          pc: {
            tank: { division: "gold", tier: 3 },
            damage: null,
            support: { division: "platinum", tier: 1 },
          },
        },
      },
      "/players/Ace-1234/stats/summary": {
        general: { winrate: 52.4, kda: 3.1, time_played: 720000 },
      },
    });
    const r = await fetchStats(
      { provider: "overwatch", battleTag: "Ace#1234" },
      () => undefined,
      f,
    );
    expect(values(r)).toEqual({
      Tank: "Gold 3",
      Support: "Platinum 1",
      "Win rate": "52.4%",
      KDA: "3.1",
      "Hours played": "200 h",
    });
  });

  it("Apex: rank, RP, level, and API errors", async () => {
    const ok = mockFetch({
      "/bridge": {
        global: {
          name: "Ace",
          level: 500,
          rank: { rankName: "Diamond", rankDiv: 4, rankScore: 15200 },
        },
      },
    });
    const r = await fetchStats({ provider: "apex", player: "Ace", platform: "PC" }, keys, ok);
    expect(values(r)).toEqual({ Rank: "Diamond 4", RP: "15,200", Level: "500" });

    const err = mockFetch({ "/bridge": { Error: "Player not found" } });
    await expect(
      fetchStats({ provider: "apex", player: "x", platform: "PC" }, keys, err),
    ).rejects.toThrow("Player not found");
  });

  it("Fortnite: overall stats and Battle Pass", async () => {
    const f = mockFetch({
      "/v2/stats/br/v2": {
        data: {
          account: { name: "Ace" },
          battlePass: { level: 87 },
          stats: {
            all: { overall: { wins: 120, winRate: 6.25, kills: 4100, kd: 2.31, matches: 1920 } },
          },
        },
      },
    });
    const r = await fetchStats({ provider: "fortnite", name: "Ace" }, keys, f);
    expect(values(r)).toEqual({
      Wins: "120",
      "Win rate": "6.25%",
      Kills: "4,100",
      "K/D": "2.31",
      Matches: "1,920",
      "Battle Pass": "87",
    });
  });

  it("link: no request, just the URL", async () => {
    const f = mockFetch({});
    const source: StatsSource = {
      provider: "link",
      game: "Call of Duty",
      url: "https://example.com/me",
    };
    const r = await fetchStats(source, keys, f);
    expect(r.profileUrl).toBe("https://example.com/me");
    expect(f).not.toHaveBeenCalled();
  });

  it("explains a missing key and a rejected key", async () => {
    await expect(
      fetchStats({ provider: "faceit", nickname: "x" }, () => undefined, mockFetch({})),
    ).rejects.toThrow("Missing FACEIT_API_KEY");
    const denied = mockFetch({ "/players": {} }, 401);
    await expect(
      fetchStats({ provider: "faceit", nickname: "x" }, keys, denied),
    ).rejects.toBeInstanceOf(StatsError);
  });

  it("includes the API's own error message", async () => {
    const bad = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ error: "invalid_token", error_description: "Token was not recognised" }),
          {
            status: 400,
          },
        ),
    ) as unknown as typeof fetch;
    await expect(fetchStats({ provider: "faceit", nickname: "x" }, keys, bad)).rejects.toThrow(
      "HTTP 400: Token was not recognised",
    );
  });

  it("skips fields the API didn't return", async () => {
    const f = mockFetch({
      "/v2/stats/br/v2": { data: { stats: { all: { overall: { wins: 3 } } } } },
    });
    const r = await fetchStats({ provider: "fortnite", name: "Ace" }, keys, f);
    expect(r.stats).toEqual([{ label: "Wins", value: "3" }]);
  });

  it("builds profile links", () => {
    expect(profileUrlFor({ provider: "steam-cs2", steamId: "76561190000000000" })).toBe(
      "https://steamcommunity.com/profiles/76561190000000000",
    );
    expect(profileUrlFor({ provider: "overwatch", battleTag: "Ace#1234" })).toContain(
      "/career/Ace-1234/",
    );
  });
});
