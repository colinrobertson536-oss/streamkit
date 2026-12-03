# streamkit

Set up a live stream that fits your PC. streamkit detects your hardware, picks sensible OBS settings, and serves a themeable chat box and follow/sub/raid pop-ups you add to OBS as browser sources.

**Status: early scaffold (v0.1).** Hardware detection, settings recommendations, OBS file generation, a chat overlay and an alert overlay (driven by test alerts) work. Real Twitch follow/sub/raid alerts are not built yet.

No dependencies. Needs Node 18 or newer.

## Quick start

```bash
npm run plan -- --upload 20          # what settings suit this PC?
cp config/stream.config.example.json config/stream.config.json   # then edit it
npm run obs  -- --upload 20          # writes OBS files into out/obs/
npm run serve                        # overlays on http://127.0.0.1:4455
npm run test-alert                   # fires a fake follow alert
```

Add `--game fps` to prefer 60fps over resolution on slow connections.

## What each part does

| Piece | Where | Notes |
|---|---|---|
| Hardware detection | `src/detect.js` | Windows (PowerShell), macOS and Linux basics. GPU vendor decides the encoder. |
| Recommendations | `src/recommend.js` | Pure function with tests: encoder, resolution, fps, bitrate (capped to 70% of upload). |
| OBS files | `src/obs.js` | Writes a profile (`basic.ini`) and scene collection into `out/obs/`. Copy them into OBS yourself. Best effort, so check Settings > Output after importing. |
| Overlay server | `src/serve.js` | Local only (127.0.0.1). Serves `overlays/`, `/config.json`, and an event stream for alerts. |
| Chat overlay | `overlays/chat/` | Anonymous read-only Twitch chat. No login or token. |
| Alert overlay | `overlays/alerts/` | Queued pop-ups. Add `?demo` to the URL to preview. |
| Claude skill | `.claude/skills/streamkit-setup/` (loads automatically when you open the repo in Claude Code) | Walks someone through all of the above. |

## Theming

Edit `config/stream.config.json`: `theme.accent`, `theme.background`, `theme.text`, `theme.font`, `brand.name`, `alerts.durationMs`. Overlays pick changes up on reload.

## Roadmap

- [ ] Real follow / sub / raid alerts via Twitch EventSub (needs a registered Twitch app; see `.env.example`)
- [ ] Verify generated OBS files on Windows with NVIDIA, AMD and Intel machines
- [ ] Measure upload speed instead of asking for it
- [ ] Schedule and "starting soon" overlays
- [ ] Windows installer / one-click launcher

## Security notes

- The server binds to `127.0.0.1` only and serves files from `overlays/` only.
- Chat and alert text is untrusted and is always rendered with `textContent`.
- Keep secrets in `.env` (gitignored). Never commit real keys.

## License

MIT
