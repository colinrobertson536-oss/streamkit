import { createFileRoute } from "@tanstack/react-router";

import { parseOverlaySearch } from "@/components/overlay/search";
import { ThemeOverride } from "@/components/theme-override";
import { themeFor } from "@/lib/theme/site-theme";
import { siteConfig } from "@/config/site.config";

/**
 * Webcam frame for OBS. Add it as a Browser Source the same size as your webcam
 * (e.g. 640×360) and place it on top of the camera. The middle stays transparent.
 */
export const Route = createFileRoute("/overlay/webcam")({
  validateSearch: parseOverlaySearch,
  head: () => ({ meta: [{ title: "Webcam frame" }, { name: "robots", content: "noindex" }] }),
  component: WebcamFrame,
});

const corner = (pos: string) => `absolute ${pos} border-primary`;

function WebcamFrame() {
  const search = Route.useSearch();
  const theme = themeFor(search.theme);
  const label = search.text ?? `${siteConfig.name}${siteConfig.nameAccent ?? ""}`;
  const t = "0.9vmin"; // corner bracket thickness

  return (
    <main className="relative h-screen w-screen overflow-hidden font-sans">
      <ThemeOverride theme={theme} />
      <div
        className="absolute inset-[1.2vmin] shadow-glow"
        style={{
          borderRadius: "var(--radius)",
          border: "0.5vmin solid color-mix(in oklch, var(--primary) 70%, transparent)",
        }}
      />
      <div
        className={corner("left-0 top-0")}
        style={{ width: "14%", height: "14%", borderTopWidth: t, borderLeftWidth: t }}
      />
      <div
        className={corner("right-0 top-0")}
        style={{ width: "14%", height: "14%", borderTopWidth: t, borderRightWidth: t }}
      />
      <div
        className={corner("bottom-0 left-0")}
        style={{ width: "14%", height: "14%", borderBottomWidth: t, borderLeftWidth: t }}
      />
      <div
        className={corner("bottom-0 right-0")}
        style={{ width: "14%", height: "14%", borderBottomWidth: t, borderRightWidth: t }}
      />
      <div
        className="clip-hud absolute flex items-center bg-background/85 text-foreground backdrop-blur"
        style={{ left: "4%", bottom: "6%", gap: "1.6vmin", padding: "1.2vmin 2.4vmin" }}
      >
        <span
          className="overlay-pulse rounded-full bg-live"
          style={{ width: "1.8vmin", height: "1.8vmin" }}
        />
        <span className="font-display uppercase" style={{ fontSize: "5vmin", lineHeight: 1 }}>
          {label}
        </span>
      </div>
    </main>
  );
}
