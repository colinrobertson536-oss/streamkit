/**
 * Set up OBS with the kit's themed scenes and overlays, over OBS's built-in
 * WebSocket server (OBS 28+: Tools → WebSocket Server Settings → Enable).
 *
 *   npm run obs -- --list                         # show your scenes and sources
 *   npm run obs -- --dry-run                      # show what would change
 *   npm run obs                                   # create or refresh everything
 *   npm run obs -- --theme "neon cyberpunk"       # bake a theme into the overlay URLs
 *   npm run obs -- --gameplay-scene "Scene"       # add chat + webcam frame to your own scene
 *   npm run obs -- --video 1080p60                # also set canvas/output and fps
 *   npm run obs -- --screenshots                  # save a PNG of each scene to obs-screenshots/
 *   npm run obs -- --url https://yoursite.com     # use your deployed site (default: siteUrl, else localhost:8080)
 *
 * Password: put OBS_WEBSOCKET_PASSWORD=... in .env.local (git-ignored). Never on the command line.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { siteConfig } from "../src/config/site.config.ts";
import { connectObs } from "./lib/obs.ts";
import {
  listObs,
  screenshotScenes,
  setupObs,
  VIDEO_PRESETS,
  type VideoPreset,
} from "./lib/obs-setup.ts";

const ROOT = fileURLToPath(new URL("..", import.meta.url));

/** Reads KEY=value lines from .env.local without printing anything. */
function readEnvLocal(): Record<string, string> {
  const file = join(ROOT, ".env.local");
  if (!existsSync(file)) return {};
  const env: Record<string, string> = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
    if (m?.[1] && m[2] !== undefined) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, "$2");
  }
  return env;
}

export function parseArgs(argv: string[]) {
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

function defaultBaseUrl(): string {
  return siteConfig.siteUrl && !/example\.com/.test(siteConfig.siteUrl)
    ? siteConfig.siteUrl
    : "http://localhost:8080";
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const str = (k: string) => (typeof args[k] === "string" ? (args[k] as string) : undefined);
  const env = { ...readEnvLocal(), ...process.env };
  const obsUrl = str("obs") ?? env["OBS_WEBSOCKET_URL"] ?? "ws://127.0.0.1:4455";
  const json = args["json"] === true;

  if (args["password"]) {
    console.error(
      "Don't pass the password on the command line. Put OBS_WEBSOCKET_PASSWORD in .env.local instead.",
    );
    process.exit(1);
  }
  const video = str("video");
  if (video && !(video in VIDEO_PRESETS)) {
    console.error(`--video must be one of: ${Object.keys(VIDEO_PRESETS).join(", ")}`);
    process.exit(1);
  }
  const minutes = str("minutes") ? Number(str("minutes")) : undefined;

  const client = await connectObs({
    url: obsUrl,
    password: env["OBS_WEBSOCKET_PASSWORD"] || undefined,
  });
  try {
    if (args["list"]) {
      const info = await listObs(client);
      if (json) console.log(JSON.stringify(info, null, 2));
      else {
        console.log(info.live ? "OBS is LIVE right now." : "OBS is not live.");
        console.log(`Scenes: ${info.scenes.map((s) => `"${s}"`).join(", ") || "(none)"}`);
        for (const i of info.inputs) console.log(`  source "${i.inputName}" (${i.inputKind})`);
      }
      return;
    }

    const baseUrl = str("url") ?? defaultBaseUrl();
    const report = await setupObs(client, {
      baseUrl,
      theme: str("theme"),
      minutes: minutes && Number.isFinite(minutes) && minutes > 0 ? minutes : undefined,
      gameplayScene: str("gameplay-scene"),
      video: video as VideoPreset | undefined,
      dryRun: args["dry-run"] === true,
    });

    const screenshots: string[] = [];
    if (args["screenshots"] && !args["dry-run"]) {
      const dir = resolve(
        ROOT,
        typeof args["screenshots"] === "string" ? args["screenshots"] : "obs-screenshots",
      );
      mkdirSync(dir, { recursive: true });
      await new Promise((r) => setTimeout(r, 4000)); // let the browser sources load
      for (const shot of await screenshotScenes(client, report.scenes)) {
        const file = join(dir, `${shot.scene.replace(/[^\w-]+/g, "-").toLowerCase()}.png`);
        writeFileSync(file, shot.png);
        screenshots.push(file);
      }
    }

    if (json) {
      console.log(JSON.stringify({ baseUrl, ...report, screenshots }, null, 2));
      return;
    }
    console.log(`Overlays from ${baseUrl}`);
    for (const a of report.actions) console.log(`  ✓ ${a}`);
    if (report.actions.length === 0) console.log("  Nothing to change.");
    for (const w of report.warnings) console.log(`  ! ${w}`);
    for (const s of screenshots) console.log(`  screenshot: ${s}`);
    if (!args["dry-run"]) {
      console.log("\nDone. Your stream key and stream settings were not touched.");
      if (baseUrl.includes("localhost"))
        console.log(
          "Keep the website running while you stream (`npm run dev` in web/), or deploy it and rerun with --url.",
        );
    }
  } finally {
    client.close();
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e: unknown) => {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  });
}
