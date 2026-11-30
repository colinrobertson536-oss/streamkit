import type { Theme } from "@/lib/theme/engine";

/**
 * Decorative background that follows the theme: a grid for techy themes, a soft glow
 * of the main color for the rest, and optional CRT scanlines on top.
 */
export function ThemeBackdrop({ theme, fade = true }: { theme: Theme; fade?: boolean }) {
  const layers: string[] = [];
  const sizes: string[] = [];
  if (fade) {
    layers.push("linear-gradient(to bottom, transparent 15%, var(--background) 94%)");
    sizes.push("100% 100%");
  }
  if (theme.effects.grid) {
    layers.push(
      "linear-gradient(to right, var(--grid-line) 1px, transparent 1px)",
      "linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)",
    );
    sizes.push("40px 40px", "40px 40px");
  }
  layers.push(
    "radial-gradient(ellipse 60% 45% at 50% 0%, color-mix(in oklch, var(--primary) 22%, transparent), transparent)",
  );
  sizes.push("100% 100%");

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: layers.join(", "),
          backgroundSize: sizes.join(", "),
          backgroundPosition: "center top",
        }}
      />
      {theme.effects.scanlines && (
        <div
          aria-hidden="true"
          className="scanlines pointer-events-none absolute inset-0 opacity-60"
        />
      )}
    </>
  );
}
