import { useEffect, useState } from "react";

import { ThemeBackdrop } from "@/components/theme-backdrop";
import { ThemeOverride } from "@/components/theme-override";
import { themeFor } from "@/lib/theme/site-theme";
import { fullName, isDemoChannel, siteConfig } from "@/config/site.config";
import type { OverlaySearch } from "./search";

type Kind = "starting" | "brb" | "ending";

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

/** The next scheduled stream after today, from the schedule in site.config.ts. */
function nextStream(today: number) {
  const { days, timeZone } = siteConfig.schedule;
  for (let offset = 1; offset <= 7; offset++) {
    const label = DAYS[(today + offset) % 7];
    const day = days.find((d) => d.day.slice(0, 3).toUpperCase() === label && d.time);
    if (day) return `${day.day} · ${day.time} ${timeZone}${day.title ? ` · ${day.title}` : ""}`;
  }
  return null;
}

function Countdown({ minutes }: { minutes: number }) {
  const [left, setLeft] = useState(minutes * 60);
  useEffect(() => {
    const end = Date.now() + minutes * 60_000;
    const id = setInterval(() => setLeft(Math.max(0, Math.round((end - Date.now()) / 1000))), 250);
    return () => clearInterval(id);
  }, [minutes]);
  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  return (
    <p
      className="font-display text-glow tabular-nums text-primary"
      style={{ fontSize: "7vw", lineHeight: 1 }}
    >
      {left > 0 ? `${mm}:${ss}` : "Any second now"}
    </p>
  );
}

/**
 * Full-screen scene for OBS: Starting Soon, Be Right Back, or Ending.
 * Add it as a Browser Source at 1920×1080 and give it a scene of its own.
 */
export function ScreenOverlay({ kind, search }: { kind: Kind; search: OverlaySearch }) {
  const theme = themeFor(search.theme);
  const phrase = search.text ?? theme.phrases[kind];
  const [next, setNext] = useState<string | null>(null);
  useEffect(() => setNext(nextStream(new Date().getDay())), []);

  return (
    <main className="relative flex h-screen w-screen flex-col items-center justify-center overflow-hidden bg-background font-sans text-foreground">
      <ThemeOverride theme={theme} />
      <ThemeBackdrop theme={theme} fade={false} />
      <div
        className="overlay-drift pointer-events-none absolute -inset-1/4 opacity-50"
        aria-hidden="true"
      />

      <div className="relative flex flex-col items-center text-center" style={{ gap: "1.6vw" }}>
        <img
          src={siteConfig.avatar}
          alt=""
          className="clip-hud border-primary object-cover shadow-glow"
          style={{ width: "9vw", height: "9vw", borderWidth: "0.25vw" }}
        />
        <p
          className="font-display text-glow uppercase"
          style={{ fontSize: "8vw", lineHeight: 0.85 }}
        >
          {siteConfig.name}
          {siteConfig.nameAccent && <span className="text-primary">{siteConfig.nameAccent}</span>}
        </p>
        <p
          className="overlay-pulse uppercase tracking-[0.3em] text-primary"
          style={{ fontSize: "2.2vw" }}
        >
          {phrase}
        </p>
        {kind === "starting" && search.minutes && <Countdown minutes={search.minutes} />}
        {kind === "brb" && (
          <p className="text-muted-foreground" style={{ fontSize: "1.3vw" }}>
            Chat's still open. Keep it going!
          </p>
        )}
        {kind === "ending" && next && (
          <div
            className="clip-hud border-l-primary bg-card"
            style={{ padding: "1vw 2vw", borderLeftWidth: "0.3vw" }}
          >
            <p
              className="uppercase tracking-[0.3em] text-muted-foreground"
              style={{ fontSize: "0.9vw" }}
            >
              Next stream
            </p>
            <p className="font-display uppercase" style={{ fontSize: "2.4vw" }}>
              {next}
            </p>
          </div>
        )}
      </div>

      <footer
        className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-center text-muted-foreground"
        style={{ gap: "2.5vw", padding: "2vw", fontSize: "1.1vw" }}
      >
        {!isDemoChannel && (
          <span className="text-foreground">twitch.tv/{siteConfig.twitchChannel}</span>
        )}
        {siteConfig.links.map((l) => (
          <span key={l.url}>
            {l.label}: {l.url.replace(/^https?:\/\/(www\.)?/, "")}
          </span>
        ))}
      </footer>
      <span className="sr-only">{fullName}</span>
    </main>
  );
}
