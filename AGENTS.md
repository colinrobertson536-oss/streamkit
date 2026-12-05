# Instructions for AI agents

These instructions are for any coding agent (Claude Code, Codex, Cursor, Copilot, Gemini
CLI and others). Run commands from the repo root on the user's streaming computer, the one
that runs OBS. Two toolsets live here:

- **StreamKit tools** (root, Node 18+, no dependencies): detect the PC, recommend encoder,
  resolution and bitrate (`npm run plan`), write OBS profile files to copy in
  (`npm run obs`), and serve a local chat and alert overlay (`npm run serve`, port 4466).
  Walkthrough: `.claude/skills/streamkit-setup/SKILL.md`.
- **Channel website, themes and live OBS setup** (`web/`, Node 22.18+): the site, Theme
  Studio and themed overlays, plus `npm run theme` and `npm run obs:live`, which set up
  OBS scenes directly over OBS's WebSocket server. Steps below.

For a new streamer, a good order is: `npm run plan` for the stream settings, then the theme
and live OBS setup below for scenes and overlays.

## Theme a stream and set up OBS

Use this when the user asks to theme, restyle or set up their stream, overlays or OBS
("make my stream look like X", "set up OBS for me", "new overlay theme").

This repo turns one line of text ("neon cyberpunk pink", "cozy pastel", "dark fantasy gold")
into a full theme for the website and every OBS overlay, and can push those overlays into
OBS for the user. You run the two CLIs below; you don't hand-edit CSS.

### 0. Personalize everything in one command

Ask for their Twitch channel, display name, main game and the look they want, then run:

```bash
npm run setup -- --channel <twitch name> --name "<display name>" [--accent-name "<suffix>"] \
  --theme "<theme words>" [--game "<main game>"] [--site-url https://...] --dry-run --json
```

Check the output, then run it again without `--dry-run`. It writes the website config
(`web/src/config/site.config.ts`: name, channel, theme, badge, description, game) and the
local overlay config (`config/stream.config.json`: channel, brand, matching accent,
background and font, and `fps` for fast shooters). Their schedule, links and game stats stay
as they are; edit those in `site.config.ts` if they give you details. Pick the theme words as
described in step 1. To change only the look later, use `npm run theme`.

### 1. Theme from the user's prompt

1. Turn the request into short theme text: a preset or vibe plus colors and modifiers.
   Presets: tactical, cyberpunk, synthwave, arcade, cozy, pastel, horror, fantasy, space,
   hacker, nature, ocean, frost, inferno, esports, candy, luxury, minimal. Colors can be
   words or hex (`#ff3366`). Modifiers: `light`, `dark`, `neon`, `muted`, `rounded`, `sharp`.
   Example: "I want something spooky, purple and green" → `"horror purple green"`.
2. Preview without writing: `npm run theme -- "horror purple green" --dry-run --json`.
   Check `summary`, `fonts` and `colors`. If it misses the vibe, adjust the words and retry.
3. Apply: `npm run theme -- "horror purple green" --json`. This rewrites only the
   `theme:` line in `web/src/config/site.config.ts`.
4. Optionally show the user `/studio?theme=<text>` on the running site.

### 2. Make sure the overlays are reachable

OBS loads overlays as web pages, so the site must be running:

- Local: `npm ci --prefix web` once, then `npm run dev --prefix web`
  (http://localhost:8080) must keep running while they stream.
- Deployed: use their site URL (`siteUrl` in `web/src/config/site.config.ts` is the default if set).
  A deployed site only shows the new theme after redeploying; until then pass
  `--theme "<text>"` to `npm run obs:live` so the theme rides in the overlay URLs.

### 3. Connect to OBS

OBS 28+ has a built-in WebSocket server. Ask the user to:

1. Open OBS → **Tools → WebSocket Server Settings** → tick **Enable WebSocket server**.
2. Click **Show Connect Info** and copy the password into `web/.env.local`:
   `OBS_WEBSOCKET_PASSWORD=...` (and `OBS_WEBSOCKET_URL=ws://IP:4455` if OBS runs on
   another machine).

Never ask them to paste the password into chat, never print it, and never pass it on the
command line. `web/.env.local` is git-ignored.

### 4. Apply to OBS

1. `npm run obs:live -- --list --json`: see scenes, sources and whether they're live.
   If they already have a gameplay scene (often named "Scene" or "Game"), ask whether to
   add the chat box and webcam frame to it (`--gameplay-scene "Scene"`) or create a
   separate "Gameplay" scene (default).
2. `npm run obs:live -- --dry-run [flags]`: show the user what will change.
3. `npm run obs:live -- [flags] --json` to apply. Useful flags:
   - `--url https://theirsite.com` (default: siteUrl, else localhost:8080)
   - `--theme "<text>"`, `--minutes 5` (Starting Soon countdown)
   - `--gameplay-scene "<name>"`
   - `--video 1080p60|1080p30|720p60|720p30` only if they asked to change resolution/fps
4. Verify: `npm run obs:live -- --screenshots [same flags]` writes PNGs to
   `web/obs-screenshots/`. Look at them and fix anything off (e.g. wrong URL, site not running).

Running it again is safe: it creates what's missing and refreshes existing
"Starter Kit · …" browser sources with the new URLs.

### Rules

- Never read, set or ask for the Twitch stream key, and never change OBS stream/service
  settings. The CLI has no way to, and you must not add one.
- If `--list` says OBS is live, don't apply changes without the user's explicit OK;
  video settings are skipped automatically while live or recording.
- Never delete or move the user's own sources or scenes. The tool only manages sources
  whose names start with "Starter Kit ·".
- Don't commit `web/.env.local` or `web/obs-screenshots/`.
- If connecting fails, relay the CLI's error (it says what to enable in OBS).

## Working on the code

- StreamKit tools: `src/`, tests in `test/` (`npm test`). Keep them dependency-free.
- Website and live OBS setup: see [web/AGENTS.md](web/AGENTS.md).
