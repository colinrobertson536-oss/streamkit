/**
 * Everything personal about your site lives in this one file.
 *
 * Replace the example values below with your own, save, and the whole site updates.
 * Nothing in here is secret: it's all shown publicly on your site. Never put a stream
 * key, password or API key in this file (or anywhere in this repo). Your stream key
 * belongs only in OBS.
 */

export type ScheduleDay = {
  /** Short label shown on the card, e.g. "MON". */
  day: string;
  /** Time range like "7 PM – 11 PM", or null for a day off. */
  time: string | null;
  /** What you're streaming that day, e.g. "Ranked grind" or "Community night". */
  title?: string;
};

/**
 * One game-stats card. Pick a provider for your game. Providers marked "key" need a
 * free API key, set as an environment variable (see "Game stats" in the README).
 */
export type StatsSource =
  /** Counter-Strike 2 via FACEIT: Elo, level, K/D, win rate. Key: FACEIT_API_KEY. */
  | { provider: "faceit"; nickname: string }
  /** Counter-Strike 2 lifetime totals from Steam. Profile must be public. Key: STEAM_API_KEY. */
  | { provider: "steam-cs2"; steamId: string }
  /** Valorant rank and RR via the unofficial HenrikDev API. Key: HENRIK_API_KEY. */
  | {
      provider: "valorant";
      name: string;
      tag: string;
      region: "na" | "eu" | "ap" | "kr" | "br" | "latam";
      platform?: "pc" | "console";
    }
  /** Overwatch 2 role ranks and win rate. Career profile must be public. No key needed. */
  | { provider: "overwatch"; battleTag: string; platform?: "pc" | "console" }
  /** Apex Legends rank, RP and level. Key: APEX_API_KEY. */
  | { provider: "apex"; player: string; platform: "PC" | "PS4" | "X1" }
  /** Fortnite Battle Royale wins, K/D, matches. Key: FORTNITE_API_KEY. */
  | { provider: "fortnite"; name: string; accountType?: "epic" | "psn" | "xbl" }
  /** Any other game (Call of Duty, Rainbow Six...): a button linking to your stats page. */
  | { provider: "link"; game: string; url: string; label?: string };

export type SiteConfig = {
  /** Choose the StreamKit download guide or your Twitch channel website as the home page. */
  homepage?: "kit" | "channel";

  /**
   * Describe the look you want in plain words, and the site AND your OBS overlays
   * restyle to match. Mix a style, colors and extras, for example:
   *   "cozy pastel pink", "neon cyberpunk", "dark fantasy gold", "8-bit retro arcade",
   *   "minimal #7c3aed", "spooky halloween green", "synthwave teal and pink rounded".
   * Try ideas live at /studio before you pick one.
   */
  theme: string;

  /** Your streamer name, shown big in the hero and in page titles. */
  name: string;
  /** Optional part of the name drawn in your accent color, e.g. "TV" in "NovaTV". */
  nameAccent?: string;
  /** Short badge next to the live player, e.g. "Variety Streamer". */
  badge: string;
  /** One or two sentences for search engines and link previews. */
  description: string;
  /** The address your site will live at once deployed (no trailing slash). */
  siteUrl: string;
  /** Path to your logo in /public (square, 300×300 or larger), or a full image URL. */
  avatar: string;

  /** Your Twitch username: the part after twitch.tv/. */
  twitchChannel: string;

  /** Optional: the main game you play. Leave empty for a variety channel. */
  game?: string;

  /** Weekly schedule. Use an empty array to hide the schedule section. */
  schedule: {
    /** Time zone label shown after each time, e.g. "ET", "PT", "GMT". */
    timeZone: string;
    days: ScheduleDay[];
  };

  /** Optional merch section. Set to null to hide it. */
  merch: {
    /** Link to your store. Leave empty to show the "coming soon" text instead. */
    url: string;
    comingSoonText: string;
    /** Optional products to preview. Leave empty to show just the button or text. */
    items: { name: string; price: string }[];
  } | null;

  /**
   * Optional page for something you're building or promoting (an app, a mod, a
   * Discord server, a charity drive...). It shows up at /project with a nav tab.
   * Set to null to hide it.
   */
  project: {
    name: string;
    /** Small label above the name, e.g. "In development" or "Out now". */
    status: string;
    /** A one-line pitch for the card on the home page. */
    summary: string;
    /** Longer description for the project page. Each string is a paragraph. */
    details: string[];
    /** Where the "Open" button goes. Leave empty to hide the button. */
    url: string;
    /** Optional screenshot in /public or a full image URL. */
    image?: { src: string; alt: string; caption?: string };
  } | null;

  /**
   * Optional live game stats, one card per entry. Use an empty array to hide the
   * section. Example: [{ provider: "faceit", nickname: "yourname" }]
   */
  stats: StatsSource[];

  /** Extra links for the footer: YouTube, Discord, X, TikTok, stats sites... */
  links: { label: string; url: string }[];
};

const EXAMPLE_TWITCH_CHANNEL = "yourchannel";

export const siteConfig: SiteConfig = {
  homepage: "kit",
  theme: "tactical orange",

  name: "Stream",
  nameAccent: "Kit",
  badge: "Live on Twitch",
  description: "Watch live on Twitch, hang out in chat, and check when the next stream starts.",
  siteUrl: "https://example.com",
  avatar: "/streamkit.png",

  twitchChannel: EXAMPLE_TWITCH_CHANNEL,

  game: "",

  schedule: {
    timeZone: "ET",
    days: [
      { day: "MON", time: "7 PM – 11 PM", title: "Ranked grind" },
      { day: "TUE", time: null },
      { day: "WED", time: "7 PM – 11 PM", title: "Viewer games" },
      { day: "THU", time: null },
      { day: "FRI", time: "8 PM – 1 AM", title: "Late night stream" },
      { day: "SAT", time: "2 PM – 6 PM", title: "New game Saturday" },
      { day: "SUN", time: null },
    ],
  },

  merch: {
    url: "",
    comingSoonText: "First merch drop coming soon.",
    items: [],
  },

  project: null,

  stats: [
    // { provider: "faceit", nickname: "yourname" },
    // { provider: "valorant", name: "yourname", tag: "NA1", region: "na" },
    // { provider: "overwatch", battleTag: "yourname#1234" },
    // { provider: "link", game: "Call of Duty", url: "https://cod.tracker.gg/..." },
  ],

  links: [
    // { label: "YouTube", url: "https://www.youtube.com/@yourchannel" },
    // { label: "Discord", url: "https://discord.gg/your-invite" },
  ],
};

export const TWITCH_URL = `https://www.twitch.tv/${siteConfig.twitchChannel}`;
export const fullName = `${siteConfig.name}${siteConfig.nameAccent ?? ""}`;
export const channelHomePath = siteConfig.homepage === "kit" ? "/channel" : "/";
export const isDemoChannel = siteConfig.twitchChannel === EXAMPLE_TWITCH_CHANNEL;
