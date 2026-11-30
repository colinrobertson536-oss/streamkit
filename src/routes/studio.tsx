import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ThemeOverride } from "@/components/theme-override";
import { siteConfig } from "@/config/site.config";
import { buildTheme, COLOR_WORDS, PRESETS } from "@/lib/theme/engine";

/**
 * Theme Studio: type a theme, see the site and overlays restyle live, then copy one
 * line into site.config.ts. Not linked from the public nav; open /studio yourself.
 */
export const Route = createFileRoute("/studio")({
  validateSearch: (s: Record<string, unknown>): { theme?: string | undefined } => ({
    theme: typeof s["theme"] === "string" ? s["theme"].slice(0, 200) : undefined,
  }),
  head: () => ({ meta: [{ title: "Theme Studio" }, { name: "robots", content: "noindex" }] }),
  component: Studio,
});

const EXAMPLES = [
  "tactical orange",
  "neon cyberpunk",
  "cozy pastel pink",
  "synthwave teal and pink",
  "8-bit retro arcade",
  "spooky halloween green",
  "dark fantasy gold",
  "minimal #7c3aed",
  "ocean summer",
  "hacker matrix",
];

const OVERLAYS = [
  { path: "/overlay/starting", label: "Starting Soon", size: "1920×1080", extra: "minutes=5" },
  { path: "/overlay/brb", label: "Be Right Back", size: "1920×1080", extra: "" },
  { path: "/overlay/ending", label: "Ending", size: "1920×1080", extra: "" },
  {
    path: "/overlay/webcam",
    label: "Webcam frame",
    size: "same as your camera, e.g. 640×360",
    extra: "",
  },
  { path: "/overlay/chat", label: "Chat", size: "420×700", extra: "demo=1&size=14" },
];

function surprise(): string {
  const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]!;
  const style = pick(PRESETS).keywords[0]!;
  const colors = Object.keys(COLOR_WORDS).filter(
    (c) => !["white", "black", "gray", "grey", "silver"].includes(c),
  );
  const extra = pick(["", "", " neon", " rounded", " dark", " light"]);
  return `${style} ${pick(colors)}${extra}`;
}

function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
      className="clip-hud shrink-0 bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground hover:brightness-110"
    >
      {done ? "Copied!" : "Copy"}
    </button>
  );
}

function Studio() {
  const initial = Route.useSearch().theme ?? siteConfig.theme;
  const [text, setText] = useState(initial);
  const theme = buildTheme(text);
  const previewText = useDebounced(theme.input, 600);
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const configLine = `theme: ${JSON.stringify(theme.input)},`;
  const swatches = [
    ["Main", "primary"],
    ["Accent", "accent"],
    ["Background", "background"],
    ["Cards", "card"],
    ["Text", "foreground"],
  ] as const;

  return (
    <main className="min-h-screen bg-background font-sans text-foreground">
      <ThemeOverride theme={theme} />
      <div className="mx-auto max-w-6xl px-5 py-12">
        <Link to="/" className="text-sm text-muted-foreground hover:text-primary">
          ← Back to site
        </Link>
        <p className="mt-6 text-sm tracking-[0.3em] text-primary">// THEME STUDIO</p>
        <h1 className="font-display text-glow text-6xl uppercase leading-none md:text-7xl">
          Describe your look
        </h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Type a style, colors and extras in plain words. Your site and every OBS overlay restyle to
          match. Mix things like <em>cozy</em>, <em>cyberpunk</em>, <em>horror</em>,{" "}
          <em>fantasy</em>, a color or a hex code, and <em>neon</em>, <em>light</em>,{" "}
          <em>rounded</em> or <em>sharp</em>.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <label htmlFor="theme-input" className="sr-only">
            Theme
          </label>
          <input
            id="theme-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="e.g. neon cyberpunk pink"
            maxLength={200}
            className="clip-hud w-full border border-border bg-card px-4 py-3 text-lg outline-none focus:border-primary"
          />
          <button
            type="button"
            onClick={() => setText(surprise())}
            className="clip-hud shrink-0 border border-border bg-secondary px-5 py-3 font-display text-xl uppercase hover:border-primary"
          >
            Surprise me
          </button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => setText(ex)}
              className="clip-hud border border-border px-3 py-1 text-sm text-muted-foreground hover:border-primary hover:text-primary"
            >
              {ex}
            </button>
          ))}
        </div>

        <section className="mt-8 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
          <div className="clip-hud bg-card p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">What you get</p>
            <p className="mt-2 font-semibold">{theme.summary}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Fonts: {theme.fonts.display} / {theme.fonts.body}
            </p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {swatches.map(([label, v]) => (
                <div key={v}>
                  <div
                    className="clip-hud h-12 border border-border"
                    style={{ background: `var(--${v})` }}
                  />
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="clip-hud bg-card p-6">
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Use it</p>
            <p className="mt-2 text-sm text-muted-foreground">
              Paste this line into <code>src/config/site.config.ts</code> (replacing the existing{" "}
              <code>theme:</code> line), then save:
            </p>
            <div className="mt-3 flex items-center gap-2">
              <code className="clip-hud block w-full overflow-x-auto bg-background px-3 py-2 text-sm">
                {configLine}
              </code>
              <CopyButton text={configLine} />
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="clip-hud bg-primary px-5 py-2 font-display text-xl uppercase text-primary-foreground shadow-glow">
                Follow
              </span>
              <span className="font-display text-glow text-4xl uppercase">
                {siteConfig.name}
                <span className="text-primary">{siteConfig.nameAccent}</span>
              </span>
            </div>
          </div>
        </section>

        <h2 className="mt-12 font-display text-4xl uppercase">Your OBS overlays</h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          In OBS, click <strong>+</strong> under Sources → <strong>Browser</strong>, paste a URL
          below and set the width and height shown. These follow the theme in your config; the
          previews show the one you're typing. Overlays need your site to be online (or{" "}
          <code>npm run dev</code> running) while you stream.
        </p>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {OVERLAYS.map((o) => {
            const url = `${origin}${o.path}`;
            const params = new URLSearchParams(o.extra);
            params.set("theme", previewText);
            const isChat = o.path.endsWith("chat");
            const isCam = o.path.endsWith("webcam");
            return (
              <div key={o.path} className="clip-hud bg-card p-4">
                <div
                  className="overflow-hidden border border-border"
                  style={{
                    aspectRatio: isChat ? "3 / 4" : "16 / 9",
                    maxHeight: isChat ? 420 : undefined,
                    background: "linear-gradient(135deg, #2b3440, #151a21 60%, #3a2f25)",
                  }}
                >
                  <iframe
                    title={`${o.label} preview`}
                    src={`${o.path}?${params}`}
                    className="h-full w-full"
                    style={{
                      border: 0,
                      background: "transparent",
                      padding: isCam ? "8% 12%" : undefined,
                    }}
                    loading="lazy"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-display text-2xl uppercase">{o.label}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {url || o.path} · {o.size}
                    </p>
                  </div>
                  <CopyButton text={url || o.path} />
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-6 text-sm text-muted-foreground">
          Overlay options: add <code>?minutes=5</code> to Starting Soon for a countdown,{" "}
          <code>?text=Your words</code> to any screen to change its wording, and{" "}
          <code>?fade=0</code> to the chat to keep messages on screen.
        </p>
      </div>
    </main>
  );
}
