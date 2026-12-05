// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

import {
  isFastGame,
  normalizeChannel,
  oklchToHex,
  personalizeSources,
  replaceField,
} from "../../scripts/personalize.ts";

const webSource = readFileSync(
  fileURLToPath(new URL("../config/site.config.ts", import.meta.url)),
  "utf8",
);
const kitJson = readFileSync(
  fileURLToPath(new URL("../../../config/stream.config.example.json", import.meta.url)),
  "utf8",
);

describe("personalize helpers", () => {
  it("accepts usernames, @handles and twitch links", () => {
    expect(normalizeChannel("NovaTV")).toBe("novatv");
    expect(normalizeChannel("@nova_tv")).toBe("nova_tv");
    expect(normalizeChannel("https://www.twitch.tv/NovaTV?sr=a")).toBe("novatv");
    expect(() => normalizeChannel("bad name!")).toThrow(/valid Twitch username/);
  });

  it("knows which games want 60 fps", () => {
    for (const g of ["Valorant", "Counter-Strike 2", "CS2", "Apex Legends", "Call of Duty"]) {
      expect(isFastGame(g)).toBe(true);
    }
    for (const g of ["Minecraft", "Stardew Valley", "", undefined])
      expect(isFastGame(g)).toBe(false);
  });

  it("converts oklch to hex", () => {
    expect(oklchToHex("oklch(1 0 0)")).toBe("#ffffff");
    expect(oklchToHex("oklch(0 0 0)")).toBe("#000000");
    expect(oklchToHex("oklch(0.6279 0.2577 29.23)")).toBe("#ff0000");
  });

  it("replaces only the named string field", () => {
    const src = `x = {\n  name: "Your",\n  nameAccent: "Channel",\n};`;
    expect(replaceField(src, "name", 'Nova "the" TV')).toBe(
      `x = {\n  name: "Nova \\"the\\" TV",\n  nameAccent: "Channel",\n};`,
    );
    expect(replaceField(src, "missing", "x")).toBeNull();
  });

  it("also replaces a bare constant and switches the home page to the channel", () => {
    const src = `x = {\n  homepage: "kit",\n  twitchChannel: EXAMPLE_TWITCH_CHANNEL,\n};`;
    expect(replaceField(src, "twitchChannel", "novatv")).toContain(`twitchChannel: "novatv",`);
    const withHome = webSource
      .replace(`  theme: "tactical orange",`, `  homepage: "kit",\n  theme: "tactical orange",`)
      .replace(`twitchChannel: "yourchannel",`, "twitchChannel: EXAMPLE_TWITCH_CHANNEL,");
    const { web } = personalizeSources({ channel: "novatv" }, withHome, kitJson);
    expect(web).toContain(`homepage: "channel",`);
    expect(
      personalizeSources(
        { channel: "novatv" },
        withHome.replace(`"/avatar.svg"`, `"/streamkit.png"`),
        kitJson,
      ).web,
    ).toContain(`avatar: "/avatar.svg",`);
    expect(
      personalizeSources({ channel: "novatv", avatar: "/logo.png" }, webSource, kitJson).web,
    ).toContain(`avatar: "/logo.png",`);
    expect(web).toContain(`twitchChannel: "novatv",`);
  });
});

describe("personalizeSources", () => {
  it("personalizes the website and the local overlays together", () => {
    const { web, kit, result } = personalizeSources(
      {
        channel: "twitch.tv/NovaTV",
        name: "Nova",
        accentName: "TV",
        theme: "neon cyberpunk pink",
        game: "Valorant",
        siteUrl: "https://novatv.com/",
      },
      webSource,
      kitJson,
    );
    expect(web).toContain(`twitchChannel: "novatv",`);
    expect(web).toContain(`theme: "neon cyberpunk pink",`);
    expect(web).toContain(`name: "Nova",`);
    expect(web).toContain(`nameAccent: "TV",`);
    expect(web).toContain(`badge: "Valorant Streamer",`);
    expect(web).toContain(`siteUrl: "https://novatv.com",`);
    expect(web).toContain(`game: "Valorant",`);
    // Everything else (schedule, stats, links) is untouched.
    expect(web.slice(web.lastIndexOf("schedule: {"))).toBe(
      webSource.slice(webSource.lastIndexOf("schedule: {")),
    );

    const k = JSON.parse(kit);
    expect(k.channel).toBe("novatv");
    expect(k.brand.name).toBe("NovaTV");
    expect(k.game).toBe("fps");
    expect(k.theme.accent).toMatch(/^#[0-9a-f]{6}$/);
    expect(k.theme.accent).toBe(result.theme.accent);
    expect(k.theme.background).toMatch(/^rgba\(\d+, \d+, \d+, 0\.78\)$/);
    expect(k.theme.fontHref).toMatch(/^https:\/\/fonts\.googleapis\.com\//);
    expect(k.overlays.port).toBe(4466);
  });

  it("keeps the current theme and uses sensible defaults for a variety channel", () => {
    const { web, kit, result } = personalizeSources({ channel: "cozycat" }, webSource, kitJson);
    expect(result.theme.text).toBe("tactical orange");
    expect(web).toContain(`name: "cozycat",`);
    expect(web).toContain(`nameAccent: "",`);
    expect(web).toContain(`badge: "Live on Twitch",`);
    expect(web).toContain(`siteUrl: "https://example.com",`);
    expect(JSON.parse(kit).game).toBe("general");
  });
});
