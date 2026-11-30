/**
 * Text-to-theme engine.
 *
 * Type what you want ("cozy pastel pink", "neon cyberpunk", "dark fantasy gold",
 * "#7c3aed minimal") and get a full theme: colors, fonts, corner style, effects and
 * overlay wording. Runs locally, needs no API key, and always returns something:
 * words it doesn't recognise still pick a unique color from the text itself.
 *
 * How the text is read:
 *   1. Style words pick a preset (fonts, shape, effects, mood): "cyberpunk", "cozy"...
 *   2. Color words or hex codes set the main and accent colors: "pink", "#ff6600"...
 *   3. Modifiers tweak it: "light"/"dark", "neon"/"glow", "muted", "rounded"/"sharp".
 */

export type ThemeMode = "dark" | "light";

/** Every CSS custom property a theme sets (names without the leading --). */
export type ThemeVar =
  | "background"
  | "foreground"
  | "card"
  | "card-foreground"
  | "popover"
  | "popover-foreground"
  | "primary"
  | "primary-foreground"
  | "secondary"
  | "secondary-foreground"
  | "muted"
  | "muted-foreground"
  | "accent"
  | "accent-foreground"
  | "border"
  | "input"
  | "ring"
  | "live"
  | "grid-line"
  | "shadow-glow"
  | "text-glow"
  | "hud-cut"
  | "radius"
  | "theme-font-display"
  | "theme-font-body";

export type Theme = {
  /** The text the theme was built from. */
  input: string;
  /** Human-readable explanation of what was picked. */
  summary: string;
  preset: string;
  mode: ThemeMode;
  /** CSS custom properties (name without the leading --) → value. */
  vars: Record<ThemeVar, string>;
  fonts: { display: string; body: string; href: string };
  effects: { glow: boolean; grid: boolean; scanlines: boolean };
  /** Wording for the OBS overlay screens. */
  phrases: { starting: string; brb: string; ending: string };
};

type FontPair = { display: string; body: string; families: string[] };

const FONTS = {
  tactical: {
    display: "Teko",
    body: "Chakra Petch",
    families: ["Teko:wght@500;600;700", "Chakra+Petch:wght@400;500;600"],
  },
  cyber: {
    display: "Orbitron",
    body: "Rajdhani",
    families: ["Orbitron:wght@500;700;900", "Rajdhani:wght@400;500;600"],
  },
  synth: { display: "Audiowide", body: "Exo 2", families: ["Audiowide", "Exo+2:wght@400;500;600"] },
  pixel: {
    display: "Press Start 2P",
    body: "Space Mono",
    families: ["Press+Start+2P", "Space+Mono:wght@400;700"],
  },
  cozy: {
    display: "Fredoka",
    body: "Nunito",
    families: ["Fredoka:wght@500;600;700", "Nunito:wght@400;600;700"],
  },
  cute: {
    display: "Fredoka",
    body: "Quicksand",
    families: ["Fredoka:wght@500;600;700", "Quicksand:wght@400;500;600"],
  },
  horror: { display: "Creepster", body: "Special Elite", families: ["Creepster", "Special+Elite"] },
  fantasy: {
    display: "Cinzel",
    body: "Cormorant Garamond",
    families: ["Cinzel:wght@500;700", "Cormorant+Garamond:wght@400;500;600"],
  },
  space: {
    display: "Orbitron",
    body: "Exo 2",
    families: ["Orbitron:wght@500;700;900", "Exo+2:wght@400;500;600"],
  },
  mono: { display: "Share Tech Mono", body: "Share Tech Mono", families: ["Share+Tech+Mono"] },
  nature: {
    display: "Bree Serif",
    body: "Nunito Sans",
    families: ["Bree+Serif", "Nunito+Sans:wght@400;600;700"],
  },
  beach: {
    display: "Righteous",
    body: "Nunito",
    families: ["Righteous", "Nunito:wght@400;600;700"],
  },
  bold: {
    display: "Bebas Neue",
    body: "Barlow",
    families: ["Bebas+Neue", "Barlow:wght@400;500;600"],
  },
  clean: { display: "Inter", body: "Inter", families: ["Inter:wght@400;500;600;800"] },
  luxury: {
    display: "Playfair Display",
    body: "Lato",
    families: ["Playfair+Display:wght@500;700", "Lato:wght@400;700"],
  },
} satisfies Record<string, FontPair>;

type Preset = {
  id: string;
  label: string;
  keywords: string[];
  hue: number;
  accentHue: number;
  /** Primary color strength (OKLCH chroma). */
  chroma: number;
  /** How much color tints the background. */
  bgChroma: number;
  /** Background hue; defaults to the primary hue. */
  bgHue?: number;
  mode: ThemeMode;
  fonts: FontPair;
  /** Size of the cut-off corners on cards and buttons, in px (0 = none). */
  cut: number;
  radius: number;
  glow: boolean;
  grid: boolean;
  scanlines: boolean;
  phrases: Theme["phrases"];
};

const DEFAULT_PHRASES = {
  starting: "Starting soon",
  brb: "Be right back",
  ending: "Thanks for watching",
};

export const PRESETS: Preset[] = [
  {
    id: "tactical",
    label: "Tactical",
    keywords: [
      "tactical",
      "military",
      "army",
      "fps",
      "shooter",
      "cs2",
      "csgo",
      "counterstrike",
      "valorant",
      "combat",
      "ops",
      "soldier",
      "camo",
      "battlefield",
      "warzone",
    ],
    hue: 55,
    accentHue: 90,
    chroma: 0.17,
    bgChroma: 0.01,
    bgHue: 60,
    mode: "dark",
    fonts: FONTS.tactical,
    cut: 14,
    radius: 2,
    glow: true,
    grid: true,
    scanlines: false,
    phrases: { starting: "Deploying soon", brb: "Regrouping", ending: "GG. Thanks for watching" },
  },
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    keywords: [
      "cyberpunk",
      "cyber",
      "futuristic",
      "future",
      "dystopian",
      "techno",
      "netrunner",
      "blade",
    ],
    hue: 100,
    accentHue: 205,
    chroma: 0.18,
    bgChroma: 0.03,
    bgHue: 290,
    mode: "dark",
    fonts: FONTS.cyber,
    cut: 18,
    radius: 0,
    glow: true,
    grid: true,
    scanlines: true,
    phrases: {
      starting: "Jacking in soon",
      brb: "Rebooting",
      ending: "Logging off. Thanks for watching",
    },
  },
  {
    id: "synthwave",
    label: "Synthwave",
    keywords: [
      "synthwave",
      "retrowave",
      "outrun",
      "80s",
      "eighties",
      "vaporwave",
      "miami",
      "sunset",
      "vhs",
    ],
    hue: 350,
    accentHue: 300,
    chroma: 0.2,
    bgChroma: 0.05,
    bgHue: 295,
    mode: "dark",
    fonts: FONTS.synth,
    cut: 0,
    radius: 6,
    glow: true,
    grid: true,
    scanlines: true,
    phrases: {
      starting: "Tuning in soon",
      brb: "Rewinding the tape",
      ending: "Fade out. Thanks for watching",
    },
  },
  {
    id: "arcade",
    label: "Retro arcade",
    keywords: [
      "retro",
      "arcade",
      "pixel",
      "pixels",
      "8bit",
      "16bit",
      "nes",
      "snes",
      "gameboy",
      "minecraft",
      "terraria",
      "oldschool",
    ],
    hue: 25,
    accentHue: 100,
    chroma: 0.2,
    bgChroma: 0.02,
    bgHue: 270,
    mode: "dark",
    fonts: FONTS.pixel,
    cut: 0,
    radius: 0,
    glow: false,
    grid: false,
    scanlines: true,
    phrases: { starting: "Insert coin", brb: "Paused", ending: "Game over. Thanks for playing" },
  },
  {
    id: "cozy",
    label: "Cozy",
    keywords: [
      "cozy",
      "cosy",
      "comfy",
      "chill",
      "coffee",
      "lofi",
      "warm",
      "autumn",
      "fall",
      "cottage",
      "cottagecore",
      "stardew",
      "relaxed",
      "wholesome",
    ],
    hue: 45,
    accentHue: 85,
    chroma: 0.13,
    bgChroma: 0.02,
    bgHue: 70,
    mode: "light",
    fonts: FONTS.cozy,
    cut: 0,
    radius: 16,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Getting cozy, starting soon",
      brb: "Grabbing a snack",
      ending: "Thanks for hanging out",
    },
  },
  {
    id: "pastel",
    label: "Pastel",
    keywords: ["pastel", "cute", "kawaii", "anime", "sanrio", "bubbly", "dreamy", "fairy", "uwu"],
    hue: 350,
    accentHue: 295,
    chroma: 0.11,
    bgChroma: 0.02,
    mode: "light",
    fonts: FONTS.cute,
    cut: 0,
    radius: 20,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Starting soon ♡",
      brb: "Be right back ♡",
      ending: "Thank you for watching ♡",
    },
  },
  {
    id: "horror",
    label: "Horror",
    keywords: [
      "horror",
      "spooky",
      "scary",
      "halloween",
      "creepy",
      "gothic",
      "goth",
      "blood",
      "zombie",
      "haunted",
      "survival",
      "eerie",
    ],
    hue: 25,
    accentHue: 55,
    chroma: 0.2,
    bgChroma: 0.008,
    bgHue: 20,
    mode: "dark",
    fonts: FONTS.horror,
    cut: 0,
    radius: 0,
    glow: true,
    grid: false,
    scanlines: true,
    phrases: {
      starting: "Something is coming",
      brb: "Don't look behind you",
      ending: "You survived. Thanks for watching",
    },
  },
  {
    id: "fantasy",
    label: "Fantasy",
    keywords: [
      "fantasy",
      "medieval",
      "rpg",
      "dnd",
      "magic",
      "wizard",
      "elden",
      "skyrim",
      "dragon",
      "dragons",
      "kingdom",
      "castle",
      "knight",
      "mmo",
      "wow",
    ],
    hue: 85,
    accentHue: 300,
    chroma: 0.13,
    bgChroma: 0.015,
    bgHue: 290,
    mode: "dark",
    fonts: FONTS.fantasy,
    cut: 0,
    radius: 4,
    glow: true,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "The quest begins soon",
      brb: "Resting at the inn",
      ending: "Farewell, adventurers",
    },
  },
  {
    id: "space",
    label: "Space",
    keywords: [
      "space",
      "galaxy",
      "cosmic",
      "stars",
      "starry",
      "astro",
      "astronaut",
      "nebula",
      "scifi",
      "starfield",
      "planet",
      "orbit",
    ],
    hue: 280,
    accentHue: 205,
    chroma: 0.16,
    bgChroma: 0.03,
    bgHue: 275,
    mode: "dark",
    fonts: FONTS.space,
    cut: 10,
    radius: 2,
    glow: true,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Launching soon",
      brb: "Orbiting",
      ending: "Mission complete. Thanks for watching",
    },
  },
  {
    id: "hacker",
    label: "Hacker",
    keywords: [
      "hacker",
      "hacking",
      "matrix",
      "terminal",
      "code",
      "coding",
      "programmer",
      "programming",
      "dev",
      "console",
      "linux",
    ],
    hue: 145,
    accentHue: 145,
    chroma: 0.19,
    bgChroma: 0.01,
    bgHue: 150,
    mode: "dark",
    fonts: FONTS.mono,
    cut: 0,
    radius: 0,
    glow: true,
    grid: false,
    scanlines: true,
    phrases: {
      starting: "> booting stream...",
      brb: "> process paused",
      ending: "> exit 0. thanks for watching",
    },
  },
  {
    id: "nature",
    label: "Nature",
    keywords: [
      "nature",
      "forest",
      "earthy",
      "plant",
      "plants",
      "jungle",
      "woods",
      "garden",
      "zelda",
      "botanical",
    ],
    hue: 140,
    accentHue: 85,
    chroma: 0.12,
    bgChroma: 0.02,
    bgHue: 130,
    mode: "dark",
    fonts: FONTS.nature,
    cut: 0,
    radius: 10,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: { starting: "Starting soon", brb: "Out for a walk", ending: "Thanks for watching" },
  },
  {
    id: "ocean",
    label: "Ocean",
    keywords: [
      "ocean",
      "sea",
      "beach",
      "water",
      "tropical",
      "summer",
      "island",
      "wave",
      "waves",
      "surf",
      "underwater",
    ],
    hue: 210,
    accentHue: 85,
    chroma: 0.14,
    bgChroma: 0.03,
    bgHue: 235,
    mode: "dark",
    fonts: FONTS.beach,
    cut: 0,
    radius: 14,
    glow: true,
    grid: false,
    scanlines: false,
    phrases: { starting: "Riding in soon", brb: "Catching a wave", ending: "Thanks for diving in" },
  },
  {
    id: "frost",
    label: "Frost",
    keywords: [
      "ice",
      "icy",
      "frost",
      "frosty",
      "frozen",
      "winter",
      "snow",
      "snowy",
      "arctic",
      "glacier",
    ],
    hue: 230,
    accentHue: 200,
    chroma: 0.12,
    bgChroma: 0.02,
    mode: "light",
    fonts: FONTS.space,
    cut: 10,
    radius: 4,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Thawing out soon",
      brb: "Chilling for a sec",
      ending: "Stay frosty. Thanks for watching",
    },
  },
  {
    id: "inferno",
    label: "Inferno",
    keywords: [
      "fire",
      "fiery",
      "lava",
      "flame",
      "flames",
      "inferno",
      "volcano",
      "hell",
      "doom",
      "burning",
      "heat",
    ],
    hue: 40,
    accentHue: 75,
    chroma: 0.2,
    bgChroma: 0.02,
    bgHue: 30,
    mode: "dark",
    fonts: FONTS.bold,
    cut: 12,
    radius: 0,
    glow: true,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Heating up soon",
      brb: "Cooling down",
      ending: "That was fire. Thanks for watching",
    },
  },
  {
    id: "esports",
    label: "Esports",
    keywords: [
      "esports",
      "sport",
      "sports",
      "competitive",
      "pro",
      "league",
      "racing",
      "fifa",
      "tournament",
      "ranked",
    ],
    hue: 25,
    accentHue: 260,
    chroma: 0.19,
    bgChroma: 0.015,
    bgHue: 260,
    mode: "dark",
    fonts: FONTS.bold,
    cut: 10,
    radius: 2,
    glow: false,
    grid: true,
    scanlines: false,
    phrases: {
      starting: "Match starts soon",
      brb: "Timeout",
      ending: "Final whistle. Thanks for watching",
    },
  },
  {
    id: "candy",
    label: "Candy",
    keywords: [
      "candy",
      "sweet",
      "bubblegum",
      "fun",
      "colorful",
      "colourful",
      "rainbow",
      "party",
      "playful",
      "silly",
    ],
    hue: 350,
    accentHue: 200,
    chroma: 0.2,
    bgChroma: 0.03,
    mode: "light",
    fonts: FONTS.cozy,
    cut: 0,
    radius: 24,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "Party starts soon!",
      brb: "Sugar break!",
      ending: "That was sweet. Thanks for watching!",
    },
  },
  {
    id: "luxury",
    label: "Luxury",
    keywords: [
      "luxury",
      "luxurious",
      "classy",
      "rich",
      "premium",
      "royal",
      "vip",
      "elegant",
      "regal",
      "fancy",
    ],
    hue: 85,
    accentHue: 85,
    chroma: 0.12,
    bgChroma: 0.008,
    bgHue: 70,
    mode: "dark",
    fonts: FONTS.luxury,
    cut: 0,
    radius: 2,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: {
      starting: "The show begins shortly",
      brb: "Intermission",
      ending: "Thank you for joining",
    },
  },
  {
    id: "minimal",
    label: "Minimal",
    keywords: [
      "minimal",
      "minimalist",
      "clean",
      "simple",
      "modern",
      "sleek",
      "professional",
      "plain",
      "flat",
    ],
    hue: 260,
    accentHue: 260,
    chroma: 0.13,
    bgChroma: 0.005,
    mode: "dark",
    fonts: FONTS.clean,
    cut: 0,
    radius: 8,
    glow: false,
    grid: false,
    scanlines: false,
    phrases: DEFAULT_PHRASES,
  },
];

/** Used when no style word matches. */
const FALLBACK: Preset = {
  id: "custom",
  label: "Custom",
  keywords: [],
  hue: 55,
  accentHue: 90,
  chroma: 0.17,
  bgChroma: 0.015,
  mode: "dark",
  fonts: FONTS.bold,
  cut: 10,
  radius: 2,
  glow: true,
  grid: true,
  scanlines: false,
  phrases: DEFAULT_PHRASES,
};

type ColorWord = { hue: number; chroma: number; lightness?: number };

export const COLOR_WORDS: Record<string, ColorWord> = {
  red: { hue: 25, chroma: 0.21 },
  crimson: { hue: 18, chroma: 0.2 },
  scarlet: { hue: 30, chroma: 0.21 },
  maroon: { hue: 20, chroma: 0.13, lightness: 0.5 },
  burgundy: { hue: 10, chroma: 0.13, lightness: 0.5 },
  orange: { hue: 55, chroma: 0.18 },
  amber: { hue: 70, chroma: 0.17 },
  peach: { hue: 50, chroma: 0.1 },
  gold: { hue: 85, chroma: 0.14 },
  golden: { hue: 85, chroma: 0.14 },
  yellow: { hue: 100, chroma: 0.18 },
  lime: { hue: 130, chroma: 0.2 },
  green: { hue: 145, chroma: 0.18 },
  emerald: { hue: 160, chroma: 0.16 },
  mint: { hue: 165, chroma: 0.11 },
  olive: { hue: 115, chroma: 0.1, lightness: 0.6 },
  teal: { hue: 185, chroma: 0.13 },
  turquoise: { hue: 192, chroma: 0.14 },
  aqua: { hue: 200, chroma: 0.14 },
  cyan: { hue: 205, chroma: 0.15 },
  sky: { hue: 230, chroma: 0.13 },
  blue: { hue: 260, chroma: 0.19 },
  navy: { hue: 265, chroma: 0.13, lightness: 0.5 },
  cobalt: { hue: 262, chroma: 0.2 },
  indigo: { hue: 280, chroma: 0.2 },
  purple: { hue: 300, chroma: 0.2 },
  violet: { hue: 295, chroma: 0.19 },
  lavender: { hue: 300, chroma: 0.1 },
  lilac: { hue: 310, chroma: 0.1 },
  magenta: { hue: 330, chroma: 0.24 },
  fuchsia: { hue: 335, chroma: 0.24 },
  pink: { hue: 350, chroma: 0.17 },
  rose: { hue: 10, chroma: 0.15 },
  coral: { hue: 35, chroma: 0.15 },
  brown: { hue: 55, chroma: 0.08, lightness: 0.55 },
  tan: { hue: 70, chroma: 0.06 },
  white: { hue: 0, chroma: 0 },
  black: { hue: 0, chroma: 0 },
  gray: { hue: 0, chroma: 0 },
  grey: { hue: 0, chroma: 0 },
  silver: { hue: 250, chroma: 0.01 },
  monochrome: { hue: 0, chroma: 0 },
};

const LIGHT_WORDS = ["light", "bright", "day", "daytime", "airy"];
const DARK_WORDS = ["dark", "night", "midnight", "darkmode", "moody", "shadow"];
const GLOW_WORDS = ["neon", "glow", "glowing", "electric", "vibrant", "rgb", "rave"];
const MUTED_WORDS = ["muted", "subtle", "calm", "desaturated", "soft"];
const ROUND_WORDS = ["rounded", "round", "smooth", "soft", "curvy"];
const SHARP_WORDS = ["sharp", "angular", "edgy", "jagged", "aggressive"];

// ---------------------------------------------------------------------------
// Color helpers
// ---------------------------------------------------------------------------

type Lch = { l: number; c: number; h: number };

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const round = (n: number, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

export function oklch({ l, c, h }: Lch, alpha?: number): string {
  const base = `${round(l)} ${round(c)} ${round(((h % 360) + 360) % 360, 1)}`;
  return alpha === undefined ? `oklch(${base})` : `oklch(${base} / ${alpha})`;
}

/** Converts #rgb or #rrggbb to OKLCH. */
export function hexToOklch(hex: string): Lch | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim());
  if (!m?.[1]) return null;
  const raw = m[1].length === 3 ? [...m[1]].map((ch) => ch + ch).join("") : m[1];
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(raw.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;
  const h = (Math.atan2(B, A) * 180) / Math.PI;
  return { l: L, c: Math.hypot(A, B), h: h < 0 ? h + 360 : h };
}

/** Pleasant default lightness for a primary color of this hue on a dark background. */
function primaryLightness(hue: number, mode: ThemeMode): number {
  if (mode === "light") return hue >= 80 && hue <= 120 ? 0.62 : 0.56;
  if (hue >= 80 && hue <= 125) return 0.84; // yellows look muddy when dark
  if (hue >= 240 && hue <= 310) return 0.66; // blues and purples look washed out when light
  return 0.72;
}

function hashHue(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 360;
}

// ---------------------------------------------------------------------------
// Parsing
// ---------------------------------------------------------------------------

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/(\d+)-bit/g, "$1bit")
    .replace(/lo-fi/g, "lofi")
    .replace(/sci-fi/g, "scifi")
    .replace(/d&d/g, "dnd")
    .split(/[^a-z0-9#]+/)
    .filter(Boolean);
}

/** Exact match, or a longer form of the word ("spookiest" → "spooky" doesn't count, "cyberpunky" → "cyberpunk" does). */
const matches = (token: string, word: string) =>
  token === word || (word.length >= 5 && token.startsWith(word));

function findPreset(tokens: string[]): Preset | null {
  let best: { preset: Preset; score: number } | null = null;
  for (const preset of PRESETS) {
    const score = tokens.filter((t) => preset.keywords.some((k) => matches(t, k))).length;
    if (score > 0 && (!best || score > best.score)) best = { preset, score };
  }
  return best?.preset ?? null;
}

type FoundColor = { name: string; lch: Lch; exact: boolean };

function findColors(input: string, tokens: string[]): FoundColor[] {
  const found: { index: number; color: FoundColor }[] = [];
  for (const m of input.matchAll(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const lch = hexToOklch(m[0]);
    if (lch)
      found.push({ index: m.index ?? 0, color: { name: m[0].toLowerCase(), lch, exact: true } });
  }
  const lower = input.toLowerCase();
  tokens.forEach((t) => {
    const word = COLOR_WORDS[t];
    if (word) {
      const lch = { l: word.lightness ?? 0, c: word.chroma, h: word.hue };
      found.push({ index: lower.indexOf(t), color: { name: t, lch, exact: false } });
    }
  });
  return found.sort((a, b) => a.index - b.index).map((f) => f.color);
}

// ---------------------------------------------------------------------------
// Building the theme
// ---------------------------------------------------------------------------

export const DEFAULT_THEME_TEXT = "tactical orange";

export function buildTheme(rawInput: string | undefined | null): Theme {
  const input = (rawInput ?? "").trim() || DEFAULT_THEME_TEXT;
  const tokens = tokenize(input);
  const has = (words: string[]) => tokens.some((t) => words.includes(t));

  const matched = findPreset(tokens);
  const preset = matched ?? FALLBACK;
  const colors = findColors(input, tokens);
  const notes: string[] = [`${preset.label} style`];

  let mode: ThemeMode = preset.mode;
  if (has(LIGHT_WORDS)) mode = "light";
  if (has(DARK_WORDS)) mode = "dark";
  const monochrome =
    colors.some((c) => c.lch.c === 0 && !c.exact) && colors.every((c) => c.lch.c === 0);
  if (has(["white"]) && !has(DARK_WORDS)) mode = "light";
  if (has(["black"]) && !has(LIGHT_WORDS)) mode = "dark";

  let glow = preset.glow;
  let chromaScale = 1;
  if (has(GLOW_WORDS)) {
    glow = true;
    chromaScale = 1.2;
    notes.push("neon glow");
  }
  if (has(MUTED_WORDS)) {
    chromaScale *= 0.65;
    if (!has(GLOW_WORDS)) glow = false;
    notes.push("muted colors");
  }

  let { cut, radius } = preset;
  if (has(ROUND_WORDS)) {
    cut = 0;
    radius = Math.max(radius, 16);
  }
  if (has(SHARP_WORDS)) {
    cut = Math.max(cut, 16);
    radius = 0;
  }

  // Primary and accent colors.
  const first = colors[0];
  const second = colors[1];
  const primaryHue = first?.lch.h ?? (matched ? preset.hue : hashHue(input));
  let primaryChroma = first ? first.lch.c : preset.chroma;
  if (!first && !matched) notes.push("color picked from your text");
  let accentHue =
    second?.lch.h ??
    (first ? (first.lch.h + (preset.accentHue - preset.hue) + 360) % 360 : preset.accentHue);
  const accentChroma = second ? second.lch.c : first ? Math.max(first.lch.c, 0.08) : preset.chroma;
  if (first) notes.push(`${first.name} main color`);
  if (second) notes.push(`${second.name} accent`);
  if (monochrome) {
    primaryChroma = 0;
    accentHue = primaryHue;
  }

  primaryChroma = clamp(primaryChroma * chromaScale, 0, 0.32);
  let primaryL = first?.lch.l || primaryLightness(primaryHue, mode);
  if (first?.exact)
    primaryL = mode === "dark" ? clamp(first.lch.l, 0.55, 0.9) : clamp(first.lch.l, 0.4, 0.7);
  if (monochrome) primaryL = mode === "dark" ? 0.93 : 0.25;

  const bgHue = first ? primaryHue : (preset.bgHue ?? primaryHue);
  const bgC = monochrome ? 0 : preset.bgChroma * (has(MUTED_WORDS) ? 0.6 : 1);
  const primary: Lch = { l: primaryL, c: primaryChroma, h: primaryHue };
  const accent: Lch = {
    l: mode === "dark" ? 0.82 : 0.62,
    c: clamp(accentChroma * chromaScale, 0, 0.3),
    h: accentHue,
  };
  const onPrimary =
    primary.l > 0.62 ? oklch({ l: 0.16, c: 0.01, h: bgHue }) : oklch({ l: 0.985, c: 0, h: 0 });
  notes.push(mode === "dark" ? "dark" : "light");

  const surface =
    mode === "dark"
      ? { bg: 0.14, fg: 0.95, card: 0.18, secondary: 0.23, muted: 0.21, mutedFg: 0.7, border: 0.3 }
      : {
          bg: 0.975,
          fg: 0.22,
          card: 0.995,
          secondary: 0.93,
          muted: 0.94,
          mutedFg: 0.46,
          border: 0.87,
        };
  const tint = (l: number, extra = 0) => oklch({ l, c: bgC + extra, h: bgHue });

  const vars: Record<ThemeVar, string> = {
    background: tint(surface.bg),
    foreground: tint(surface.fg, 0.005),
    card: tint(surface.card, 0.002),
    "card-foreground": tint(surface.fg, 0.005),
    popover: tint(surface.card, 0.002),
    "popover-foreground": tint(surface.fg, 0.005),
    primary: oklch(primary),
    "primary-foreground": onPrimary,
    secondary: tint(surface.secondary, 0.005),
    "secondary-foreground": tint(surface.fg, 0.005),
    muted: tint(surface.muted, 0.002),
    "muted-foreground": tint(surface.mutedFg, 0.01),
    accent: oklch(accent),
    "accent-foreground": oklch({ l: mode === "dark" ? 0.16 : 0.985, c: 0.01, h: bgHue }),
    border: tint(surface.border, 0.01),
    input: tint(surface.border, 0.01),
    ring: oklch(primary),
    live: oklch({ l: 0.63, c: 0.24, h: 25 }),
    "grid-line": tint(mode === "dark" ? 0.3 : 0.85, 0.01).replace(")", " / 0.35)"),
    "shadow-glow": glow ? `0 0 40px -8px ${oklch(primary, 0.6)}` : "none",
    "text-glow": glow ? `0 0 24px ${oklch(primary, 0.55)}` : "none",
    "hud-cut": `${cut}px`,
    radius: `${radius}px`,
    "theme-font-display": `"${preset.fonts.display}", sans-serif`,
    "theme-font-body": `"${preset.fonts.body}", sans-serif`,
  };

  if (glow && !notes.includes("neon glow")) notes.push("glow");
  if (preset.grid) notes.push("grid");
  if (preset.scanlines) notes.push("scanlines");

  return {
    input,
    summary: notes.join(" · "),
    preset: preset.id,
    mode,
    vars,
    fonts: {
      display: preset.fonts.display,
      body: preset.fonts.body,
      href: `https://fonts.googleapis.com/css2?${preset.fonts.families.map((f) => `family=${f}`).join("&")}&display=swap`,
    },
    effects: { glow, grid: preset.grid, scanlines: preset.scanlines },
    phrases: preset.phrases,
  };
}

/** The theme as a CSS rule, e.g. themeCss(theme) → ":root{--primary:...}". */
export function themeCss(theme: Theme, selector = ":root"): string {
  const body = Object.entries(theme.vars)
    .map(([k, v]) => `--${k}:${v};`)
    .join("");
  return `${selector}{${body}color-scheme:${theme.mode};}`;
}

/** The theme as a React inline style object (for previews). */
export function themeStyle(theme: Theme): Record<string, string> {
  return Object.fromEntries(Object.entries(theme.vars).map(([k, v]) => [`--${k}`, v]));
}
