# StreamKit

Set up OBS for your streaming computer, preview themed overlays, and give your Twitch channel a website. StreamKit combines the local OBS tools and the Streamer Starter Kit website in one source ZIP.

## Preview the kit

Open the StreamKit home page to try the overlays, change the upload speed on a sample OBS plan, and see the files and requirements before downloading. The ZIP has the source code and setup guides. Install OBS Studio separately.

To run the preview or set up the website, unzip the kit and run these commands in the `streamkit/` folder with Node.js 22.12 or newer.

```bash
npm ci --prefix web
npm run dev --prefix web
```

Open [StreamKit](http://localhost:8080/), [the channel demo](http://localhost:8080/channel), or [Theme Studio](http://localhost:8080/studio). When you’re ready to use the site for your own channel, set `homepage: "channel"` in `web/src/config/site.config.ts`. The [website and OBS setup guide](web/README.md) covers Twitch, OBS Browser Sources, branding, and deployment.

## Run the local OBS tools

Install Node.js 18 or newer and open a terminal in the `streamkit/` folder on your streaming computer. The tools run without any npm dependencies.

Copy `config/stream.config.example.json` to `config/stream.config.json`. Set `channel` to your Twitch username. Use your measured upload speed in Mbps in the commands below.

```bash
npm run plan -- --upload 20          # recommend settings for your computer
npm run obs -- --upload 20           # write an OBS profile and scene collection into out/obs/
npm run serve                        # overlays on http://127.0.0.1:4455
npm run test-alert                   # simulate a follow alert in a second terminal
```

Add `--game fps` to prefer 60 fps over resolution on slow connections. Copy the generated profile and scene collection into OBS yourself, then check Settings → Output and your sources before streaming. The generated collection uses the local chat and test alerts. Add the themed screens from Theme Studio separately as OBS Browser Sources.

## What each part does

| Piece | Where | Notes |
|---|---|---|
| Hardware detection | `src/detect.js` | Windows (PowerShell), macOS and Linux basics. GPU vendor decides the encoder. |
| Recommendations | `src/recommend.js` | Pure function with tests: encoder, resolution, fps, bitrate (capped to 70% of upload). |
| OBS files | `src/obs.js` | Writes a profile (`basic.ini`) and scene collection into `out/obs/`. Copy them into OBS yourself. Best effort, so check Settings > Output after importing. |
| Overlay server | `src/serve.js` | Local only (127.0.0.1). Serves `overlays/`, `/config.json`, and an event stream for alerts. |
| Chat overlay | `overlays/chat/` | Anonymous read-only Twitch chat. No login or token. |
| Alert overlay | `overlays/alerts/` | Simulated follow, sub, and raid pop-ups for testing. Add `?demo` to the URL to preview. |
| Channel website and Theme Studio | `web/` | Twitch player, schedule, and themed Starting Soon, Be Right Back, Ending, webcam, and chat overlays. |
| Claude skill | `.claude/skills/streamkit-setup/` (loads automatically when you open the repo in Claude Code) | Walks someone through all of the above. |

## Theming

For the local chat and test alerts, edit the colors, font, and brand in `config/stream.config.json`. For the channel site and its browser sources, try a look in Theme Studio and save it to `web/src/config/site.config.ts`.

## Prepare the downloadable ZIP

From a Git checkout of the combined repo, run `npm run pack:kit` from the root before starting or building the website. It packages the committed source from `HEAD` into `web/src/downloads/streamkit.zip`, which adds the Download ZIP button to `/download`. Run it again after committing changes to the kit. Local configs, installed dependencies, and generated OBS files are outside the archive.

## Roadmap

- [ ] Real follow / sub / raid alerts via Twitch EventSub (needs a registered Twitch app; see `.env.example`)
- [ ] Verify generated OBS files on Windows with NVIDIA, AMD and Intel machines
- [ ] Measure upload speed instead of asking for it
- [ ] Serve the Starting Soon, Be Right Back, and Ending screens from the local overlay server
- [ ] Windows installer / one-click launcher

## Security notes

- The server binds to `127.0.0.1` only and serves files from `overlays/` only.
- Chat and alert text is untrusted and is always rendered with `textContent`.
- Keep secrets in `.env` (gitignored). Never commit real keys.

## License

MIT
