---
name: streamkit-setup
description: Guide a streamer through setting up OBS and overlays for their PC with the streamkit repo. Use when someone wants to start streaming, optimise OBS settings for their hardware, or add a themed chat box and follow/sub/raid pop-ups.
---

# streamkit setup

Run from the root of the streamkit repo (check that `package.json` is named `streamkit`; if not, ask where the repo is or offer to clone it). Needs Node 18+. Run this on the PC that will stream, since hardware detection reads the machine it runs on. Nothing here logs in to Twitch, and these steps write files the streamer copies into OBS rather than changing OBS directly.

## Steps

1. **Ask first.** Get: Twitch channel name, display name, main game, upload speed in Mbps (suggest speedtest.net), and the look they want in plain words (or "pick for me").
2. **Personalize.** Run `npm run setup -- --channel <name> --name "<display name>" --theme "<look>" --game "<game>" --dry-run --json`, check it, then run it again without `--dry-run`. This writes both `web/src/config/site.config.ts` and `config/stream.config.json` (gitignored) with matching colors and fonts, and marks fast shooters for 60 fps. See the root `AGENTS.md` for turning a request into theme words.
3. **Detect and plan.** Run `npm run plan -- --upload <Mbps>`. Show the result in plain words: which encoder, what resolution and bitrate, and why (the `notes`). If the GPU shows as `unknown`, ask what they have rather than guessing.
4. **Generate OBS files.** (If they have OBS 28+ and want scenes and themed overlays set up directly instead of copying files, follow the "Theme a stream and set up OBS" section of the root `AGENTS.md` for scenes; the profile from this step still sets encoder and bitrate.) Run `npm run obs -- --upload <Mbps>`. Explain that files land in `out/obs/` and must be copied into OBS's `profiles` and `scenes` folders, then selected inside OBS. Tell them to check Settings > Output afterwards, because the generated files are best effort.
5. **Start the overlays.** Run `npm run serve` and leave it running while streaming. Confirm chat shows at `http://127.0.0.1:4466/chat/`, then run `npm run test-alert` to check the pop-up fires.
6. **Hand off.** Summarise what they now have and what is not built yet (real follow/sub/raid alerts need a Twitch app and EventSub).

## Rules

- Never ask for or paste Twitch passwords, stream keys or client secrets into chat or committed files. Secrets belong in `.env`, which is gitignored.
- Don't claim OBS imports are verified. Say the files are generated from OBS's documented formats and need a quick visual check.
- Keep it small. Don't add features the streamer didn't ask for.
