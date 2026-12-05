# StreamKit

Set up OBS for your streaming computer, preview themed overlays, and give your Twitch channel a website. StreamKit combines the local OBS tools and the Streamer Starter Kit website in one source ZIP.

## What you get

**OBS screens in any look you describe.** The same Starting Soon and Be Right Back screens
in four themes, from `"neon cyberpunk pink"`, `"cozy pastel pink rounded"`, `"dark fantasy
gold"` and `"ocean teal"`. Your name, countdown and wording follow along.

<p align="center">
  <img src="docs/screenshots/overlay-themes.png" alt="Starting Soon and Be Right Back OBS screens in neon cyberpunk, cozy pastel, dark fantasy and ocean themes">
</p>

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/channel-site.png" alt="The channel website with the Twitch player, chat and a Valorant Streamer badge"></td>
    <td width="50%"><img src="docs/screenshots/theme-studio.png" alt="Theme Studio: type a look in plain words and see colors, fonts and a preview"></td>
  </tr>
  <tr>
    <td><b>Your channel website</b>: live Twitch player, chat, schedule and optional game stats, in your theme.</td>
    <td><b>Theme Studio</b>: type a look in plain words and preview it before you pick it.</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/chat-overlay.png" width="60%" alt="Themed Twitch chat overlay with sample messages"><br><img src="docs/screenshots/alert-overlay.png" alt="Themed new follower alert"></td>
    <td><img src="docs/screenshots/download-guide.png" alt="The StreamKit download guide page"></td>
  </tr>
  <tr>
    <td><b>Chat and alert overlays</b>: read-only Twitch chat and follow, sub and raid pop-ups that match your theme.</td>
    <td><b>Download guide</b>: try the overlays and sample OBS settings before downloading.</td>
  </tr>
</table>

Screenshots use the sample channel name "NovaTV" from `npm run setup`.

## Personalize it in one command

Tell StreamKit your channel, name, game and the look you want in plain words. It writes
the website config and the local overlay config together, so the site, the themed OBS
screens, and the chat and alert overlays all match.

```bash
npm run setup -- --channel yourname --name "Your Name" --theme "neon cyberpunk pink" --game Valorant
```

Add `--accent-name TV` to show part of the name in your theme color, `--avatar /logo.png`
for your logo (put it in `web/public/`), `--site-url` for your domain, or `--dry-run` to
preview. Shooters get 60 fps stream settings. It needs Node.js
22.18 or newer and `npm ci --prefix web` once first. Or open the folder in an AI coding agent
and describe your stream (see [Let an AI agent do it](#let-an-ai-agent-do-it)).

## Preview the kit

Open `/download` on the channel site to try the overlays, change the upload speed on a sample OBS plan, and see the files and requirements before downloading. The ZIP has the source code and setup guides. Install OBS Studio separately.

To run the preview or set up the website, unzip the kit and run these commands in the `streamkit/` folder with Node.js 22.18 or newer.

```bash
npm ci --prefix web
npm run dev --prefix web
```

Open [the download guide](http://localhost:8080/download), [the channel site](http://localhost:8080/), or [Theme Studio](http://localhost:8080/studio). The [website and OBS setup guide](web/README.md) covers Twitch, OBS Browser Sources, branding, and deployment.

## Run the local OBS tools

Install Node.js 18 or newer and open a terminal in the `streamkit/` folder on your streaming computer. The tools run without any npm dependencies.

Copy `config/stream.config.example.json` to `config/stream.config.json`. Set `channel` to your Twitch username. Use your measured upload speed in Mbps in the commands below.

```bash
npm run plan -- --upload 20          # recommend settings for your computer
npm run obs -- --upload 20           # write an OBS profile and scene collection into out/obs/
npm run serve                        # overlays on http://127.0.0.1:4466
npm run test-alert                   # simulate a follow alert in a second terminal
```

Add `--game fps` to prefer 60 fps over resolution on slow connections. Copy the generated profile and scene collection into OBS yourself, then check Settings → Output and your sources before streaming. The generated collection uses the local chat and test alerts. Add the themed screens from Theme Studio separately as OBS Browser Sources.

## Set up OBS directly (OBS 28 or newer)

Instead of copying files, StreamKit can build your scenes inside OBS for you over OBS's
built-in WebSocket server. It creates Starting Soon, Gameplay, Be Right Back and Ending
scenes with the themed overlays from the channel website, sized and placed. It needs
Node.js 22.18 or newer and the website running (`npm run dev --prefix web`) or deployed.

1. In OBS open **Tools → WebSocket Server Settings**, tick **Enable WebSocket server**,
   click **Show Connect Info**, and put the password in `web/.env.local` as
   `OBS_WEBSOCKET_PASSWORD=...`.
2. Pick a look in plain words, then preview and apply the OBS changes:

```bash
npm run theme -- "neon cyberpunk pink"
```

```bash
npm run obs:live -- --dry-run
```

```bash
npm run obs:live
```

Options and details are in the [website guide](web/README.md#add-the-overlays-to-obs). It
never reads your stream key or changes stream settings, and it won't change video settings
while you're live. The overlay server (`npm run serve`) now uses port 4466, because OBS's
WebSocket server uses 4455. If your `config/stream.config.json` still says 4455, change it.

## Let an AI agent do it

Open this folder in any coding agent that can run commands on your computer (Claude
Code, OpenAI Codex, Cursor, GitHub Copilot, Gemini CLI) and say something like _"make my
stream look like a spooky purple haunted house and set up OBS"_. The instructions are in
[`AGENTS.md`](AGENTS.md), with `CLAUDE.md`, `GEMINI.md` and Claude skills in
`.claude/skills/` pointing to them.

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
| Live OBS setup and themes | `web/scripts/` (`npm run obs:live`, `npm run theme`) | Builds scenes in OBS over its WebSocket server; turns plain words into a theme. |
| Agent instructions | `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.claude/skills/` | Lets any coding agent walk someone through all of the above. |

## Theming

`npm run setup` themes everything at once. To change only the look later, run `npm run theme -- "your words"` (website and its OBS screens) or try ideas in Theme Studio. The local chat and test alerts read their colors, font and brand from `config/stream.config.json`, which `npm run setup` fills in for you.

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
