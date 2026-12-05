/**
 * Set the stream theme from plain words, for people and AI agents.
 *
 *   npm run theme -- "neon cyberpunk pink"          # writes it to site.config.ts
 *   npm run theme -- "cozy pastel" --dry-run        # just show what it would be
 *   npm run theme -- "dark fantasy gold" --json     # machine-readable output
 *
 * The site and every OBS overlay pick the new theme up automatically.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { buildTheme } from "../src/lib/theme/engine.ts";

const CONFIG = fileURLToPath(new URL("../src/config/site.config.ts", import.meta.url));
const THEME_LINE = /^(\s*theme:\s*)(["'`])((?:\\.|(?!\2).)*)\2(\s*,)/m;

/** Replaces the `theme: "..."` line in the config source. Returns null if there is none. */
export function replaceThemeLine(source: string, text: string): string | null {
  if (!THEME_LINE.test(source)) return null;
  return source.replace(
    THEME_LINE,
    (_m, lead: string, _q, _old, tail: string) => `${lead}${JSON.stringify(text)}${tail}`,
  );
}

function main(argv: string[]) {
  const flags = new Set(argv.filter((a) => a.startsWith("--")));
  const text = argv
    .filter((a) => !a.startsWith("--"))
    .join(" ")
    .trim();
  if (!text) {
    console.error('Usage: npm run theme -- "describe your look" [--dry-run] [--json]');
    process.exit(1);
  }

  const theme = buildTheme(text);
  let written = false;
  if (!flags.has("--dry-run")) {
    const source = readFileSync(CONFIG, "utf8");
    const next = replaceThemeLine(source, theme.input);
    if (!next) {
      console.error(`Couldn't find a theme: "..." line in ${CONFIG}.`);
      process.exit(1);
    }
    writeFileSync(CONFIG, next);
    written = true;
  }

  if (flags.has("--json")) {
    console.log(
      JSON.stringify(
        {
          theme: theme.input,
          written,
          summary: theme.summary,
          preset: theme.preset,
          mode: theme.mode,
          fonts: { display: theme.fonts.display, body: theme.fonts.body },
          colors: {
            primary: theme.vars.primary,
            accent: theme.vars.accent,
            background: theme.vars.background,
          },
          effects: theme.effects,
          phrases: theme.phrases,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`Theme: "${theme.input}"`);
  console.log(`  ${theme.summary}`);
  console.log(`  Fonts: ${theme.fonts.display} / ${theme.fonts.body}`);
  console.log(
    `  Overlay wording: "${theme.phrases.starting}" · "${theme.phrases.brb}" · "${theme.phrases.ending}"`,
  );
  console.log(written ? "  Saved to src/config/site.config.ts" : "  (dry run: config not changed)");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1])
  main(process.argv.slice(2));
