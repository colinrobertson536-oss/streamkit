/**
 * Personalize the whole kit in one go: the channel website, its themed OBS overlays,
 * and StreamKit's local chat and alert overlays.
 *
 *   npm run setup -- --channel novatv --name Nova --accent-name TV \
 *     --theme "neon cyberpunk pink" --game Valorant
 *
 *   --channel      Twitch username (or twitch.tv/... link). Required.
 *   --name         Display name. Default: the channel name.
 *   --accent-name  Optional part of the name drawn in the theme color ("TV" in NovaTV).
 *   --theme        The look in plain words. Default: keep the current theme.
 *   --game         Main game. Leave out for a variety channel. Shooters get 60 fps settings.
 *   --badge        Label next to the player. Default: "<game> Streamer" or "Live on Twitch".
 *   --site-url     Where the website will live, e.g. https://novatv.com
 *   --avatar       Your logo: a file in web/public (e.g. /logo.png) or an image URL.
 *   --dry-run      Show what would change without writing anything.
 *   --json         Machine-readable output (for AI agents).
 *
 * Writes web/src/config/site.config.ts and config/stream.config.json. Nothing here is
 * secret, and no stream key or password is ever asked for.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { buildTheme, type Theme } from "../src/lib/theme/engine.ts";

const WEB_CONFIG = fileURLToPath(new URL("../src/config/site.config.ts", import.meta.url));
const KIT_DIR = fileURLToPath(new URL("../../config/", import.meta.url));

export type PersonalizeInput = {
  channel: string;
  name?: string | undefined;
  accentName?: string | undefined;
  theme?: string | undefined;
  game?: string | undefined;
  badge?: string | undefined;
  siteUrl?: string | undefined;
  avatar?: string | undefined;
};

/** Games where 60 fps matters more than resolution. */
const FAST_GAMES =
  /\b(cs2|cs ?go|counter[- ]?strike|valorant|overwatch|apex|fortnite|call of duty|cod|warzone|rainbow six|r6|siege|pubg|battlefield|halo|destiny|the finals|marvel rivals|deadlock|xdefiant|rocket league|tarkov|quake|doom)\b/i;

export function isFastGame(game: string | undefined): boolean {
  return !!game && FAST_GAMES.test(game);
}

/** Accepts "name", "@name", "twitch.tv/name" or a full URL; returns the bare username. */
export function normalizeChannel(input: string): string {
  const name = input
    .trim()
    .replace(/^@/, "")
    .replace(/^(https?:\/\/)?(www\.|m\.)?twitch\.tv\//i, "")
    .replace(/[/?#].*$/, "");
  if (!/^[A-Za-z0-9_]{3,25}$/.test(name)) {
    throw new Error(
      `"${input}" isn't a valid Twitch username (3-25 letters, numbers or underscores).`,
    );
  }
  return name.toLowerCase();
}

/**
 * Replaces the value of a `key: "..."` line (a quoted string or a bare constant such as
 * `EXAMPLE_TWITCH_CHANNEL`) with a string. Returns null if there is no such line.
 */
export function replaceField(source: string, key: string, value: string): string | null {
  const re = new RegExp(
    `^(\\s*${key}:\\s*)(?:(["'\`])(?:\\\\.|(?!\\2).)*\\2|[A-Za-z_$][\\w$.]*)(\\s*,)`,
    "m",
  );
  if (!re.test(source)) return null;
  return source.replace(re, (_m, lead: string, _q, tail: string) => {
    return `${lead}${JSON.stringify(value)}${tail}`;
  });
}

/** Converts a CSS `oklch(L C H)` value from the theme engine to 0-255 sRGB channels. */
export function oklchToRgb(value: string): [number, number, number] {
  const m = /oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)/.exec(value);
  if (!m) throw new Error(`Not an oklch() color: ${value}`);
  const L = Number(m[1]) / (m[2] ? 100 : 1);
  const C = Number(m[3]);
  const h = (Number(m[4]) * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;
  const [l, mm, s] = [l_ ** 3, m_ ** 3, s_ ** 3];
  const linear = [
    4.0767416621 * l - 3.3077115913 * mm + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * mm - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * mm + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.max(c, 0) ** (1 / 2.4) - 0.055;
    return Math.round(Math.min(1, Math.max(0, v)) * 255);
  }) as [number, number, number];
}

/** Converts a CSS `oklch(L C H)` value from the theme engine to #rrggbb. */
export function oklchToHex(value: string): string {
  return (
    "#" +
    oklchToRgb(value)
      .map((c) => c.toString(16).padStart(2, "0"))
      .join("")
  );
}

export type PersonalizeResult = {
  channel: string;
  displayName: string;
  theme: { text: string; summary: string; accent: string; fonts: Theme["fonts"] };
  game: string;
  streamProfile: "fps" | "general";
  siteConfig: string;
  streamConfig: string;
  written: boolean;
};

/** Applies the input to the two config sources. Pure: returns the new file contents. */
export function personalizeSources(
  input: PersonalizeInput,
  webSource: string,
  kitJson: string,
): {
  web: string;
  kit: string;
  result: Omit<PersonalizeResult, "written" | "siteConfig" | "streamConfig">;
} {
  const channel = normalizeChannel(input.channel);
  const name = (input.name ?? "").trim() || channel;
  const accentName = (input.accentName ?? "").trim();
  const game = (input.game ?? "").trim();
  const themeText =
    input.theme?.trim() ||
    /^\s*theme:\s*"((?:\\.|[^"])*)"/m.exec(webSource)?.[1]?.replace(/\\"/g, '"') ||
    "";
  const theme = buildTheme(themeText);
  const displayName = `${name}${accentName}`;
  const badge = input.badge?.trim() || (game ? `${game} Streamer` : "Live on Twitch");
  const description = game
    ? `Watch ${displayName} play ${game} live on Twitch, hang out in chat, and see when the next stream starts.`
    : `Watch ${displayName} live on Twitch, hang out in chat, and see when the next stream starts.`;

  const fields: Record<string, string> = {
    theme: themeText,
    name,
    nameAccent: accentName,
    badge,
    description,
    twitchChannel: channel,
    game,
  };
  if (input.siteUrl) fields["siteUrl"] = input.siteUrl.trim().replace(/\/+$/, "");
  const currentAvatar = /^\s*avatar:\s*"([^"]*)"/m.exec(webSource)?.[1];
  if (input.avatar?.trim()) fields["avatar"] = input.avatar.trim();
  // The StreamKit logo belongs to the kit's own demo site, not to a streamer's.
  else if (currentAvatar === "/streamkit.png") fields["avatar"] = "/avatar.svg";

  let web = webSource;
  for (const [key, value] of Object.entries(fields)) {
    const next = replaceField(web, key, value);
    if (next === null) throw new Error(`Couldn't find "${key}:" in site.config.ts.`);
    web = next;
  }
  // A personalized kit is a streamer's site, so their channel page becomes the home page
  // (only if this version of the config has the option).
  web = replaceField(web, "homepage", "channel") ?? web;

  const accent = oklchToHex(theme.vars.primary);
  const kit = JSON.parse(kitJson) as Record<string, unknown> & {
    brand?: Record<string, unknown>;
    theme?: Record<string, unknown>;
  };
  const streamProfile = isFastGame(game) ? "fps" : "general";
  kit["channel"] = channel;
  kit.brand = { ...kit.brand, name: displayName };
  kit.theme = {
    ...kit.theme,
    accent,
    background: `rgba(${oklchToRgb(theme.vars.background).join(", ")}, 0.78)`,
    text: oklchToHex(theme.vars.foreground),
    font: `'${theme.fonts.body}', system-ui, 'Segoe UI', sans-serif`,
    fontHref: theme.fonts.href,
  };
  kit["game"] = streamProfile;

  return {
    web,
    kit: JSON.stringify(kit, null, 2) + "\n",
    result: {
      channel,
      displayName,
      theme: { text: themeText, summary: theme.summary, accent, fonts: theme.fonts },
      game,
      streamProfile,
    },
  };
}

export function parseArgs(argv: string[]): Record<string, string | true> {
  const out: Record<string, string | true> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]!;
    if (!arg.startsWith("--")) continue;
    const [key, inline] = arg.slice(2).split(/=(.*)/s, 2) as [string, string | undefined];
    const next = argv[i + 1];
    if (inline !== undefined) out[key] = inline;
    else if (next !== undefined && !next.startsWith("--")) {
      out[key] = next;
      i++;
    } else out[key] = true;
  }
  return out;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const str = (k: string) => (typeof args[k] === "string" ? (args[k] as string) : undefined);
  const json = args["json"] === true;
  const dryRun = args["dry-run"] === true;
  const channel = str("channel");
  if (!channel) {
    console.error(
      'Usage: npm run setup -- --channel <twitch name> [--name "Nova"] [--accent-name TV] [--theme "neon pink"] [--game Valorant] [--dry-run]',
    );
    process.exit(1);
  }

  const kitOwn = `${KIT_DIR}stream.config.json`;
  const kitSource = existsSync(kitOwn) ? kitOwn : `${KIT_DIR}stream.config.example.json`;
  const { web, kit, result } = personalizeSources(
    {
      channel,
      name: str("name"),
      accentName: str("accent-name"),
      theme: str("theme"),
      game: str("game"),
      badge: str("badge"),
      siteUrl: str("site-url"),
      avatar: str("avatar"),
    },
    readFileSync(WEB_CONFIG, "utf8"),
    readFileSync(kitSource, "utf8"),
  );
  if (!dryRun) {
    writeFileSync(WEB_CONFIG, web);
    writeFileSync(kitOwn, kit);
  }
  const out: PersonalizeResult = {
    ...result,
    siteConfig: "web/src/config/site.config.ts",
    streamConfig: "config/stream.config.json",
    written: !dryRun,
  };

  if (json) {
    console.log(JSON.stringify(out, null, 2));
    return;
  }
  console.log(
    `${dryRun ? "Would personalize" : "Personalized"} the kit for ${result.displayName} (twitch.tv/${result.channel})`,
  );
  console.log(`  Look:     ${result.theme.summary}`);
  console.log(`  Fonts:    ${result.theme.fonts.display} / ${result.theme.fonts.body}`);
  console.log(`  Accent:   ${result.theme.accent}`);
  console.log(
    `  Game:     ${result.game || "variety"} (${result.streamProfile === "fps" ? "60 fps first" : "standard"} stream settings)`,
  );
  if (dryRun) {
    console.log("  (dry run: nothing written)");
    return;
  }
  console.log(`  Wrote ${out.siteConfig} and ${out.streamConfig}`);
  console.log(`
Next:
  npm run plan -- --upload <Mbps>         # stream settings for this computer
  npm run dev --prefix web                # website + themed overlays on localhost:8080
  npm run obs:live -- --dry-run           # then without --dry-run, to build your OBS scenes
  npm run serve                           # local chat + alert overlays on port 4466

Edit your schedule, links and stats in web/src/config/site.config.ts.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    main();
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
