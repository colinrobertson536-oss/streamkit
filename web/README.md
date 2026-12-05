# Streamer Starter Kit

This is the channel website and Theme Studio for [StreamKit](../README.md). The
hardware detection, OBS profile generator, and local overlays run from the repo root.

Everything you need to start streaming any game on Twitch: a from-zero setup guide, a
ready-made website for your channel, and matching OBS overlays (Starting Soon, Be Right
Back, Ending, a webcam frame and a live chat box).

**Type the look you want, and everything matches it.** Write something like
`"cozy pastel pink"`, `"neon cyberpunk"` or `"dark fantasy gold"`, and the site and
every overlay restyle with matching colors, fonts, corners and effects. No design
skills, no image editing, no AI key.

The site is configured from a single file and deploys free to Cloudflare. It needs no
API keys, unless you turn on the optional live game stats (CS2, Valorant, Overwatch 2,
Apex Legends, Fortnite, or a link for any other game).

<p align="center">
  <img src="docs/screenshots/website.png" width="49%" alt="The channel website with the live Twitch player and chat">
  <img src="docs/screenshots/overlay-starting.png" width="49%" alt="The matching Starting Soon OBS overlay">
</p>

**Contents**

1. [Go live: set up streaming from zero](#1-go-live-set-up-streaming-from-zero)
2. [Make the website yours](#2-make-the-website-yours) (including your
   [theme](#pick-your-theme-one-line) and [OBS overlays](#add-the-overlays-to-obs))
3. [Put the website online](#3-put-the-website-online)
4. [Optional: game-specific tips](#4-optional-game-specific-tips)
5. [Let an AI agent do it](#5-let-an-ai-agent-do-it)
6. [FAQ](#faq)

---

## 1. Go live: set up streaming from zero

You don't need the website to stream. Start here, and set up the site once you're
streaming.

### What you need

- A PC or Mac that runs your game comfortably. Streaming adds some load.
- A wired internet connection with at least **6 Mbps upload** for 1080p (3–4 Mbps is
  enough for 720p). Check yours at [speedtest.net](https://www.speedtest.net).
- A microphone. A headset mic is fine to start.
- Optional: a webcam.

### Step 1: Create your Twitch account

1. Sign up at [twitch.tv](https://www.twitch.tv/signup). Your username becomes your
   channel URL (`twitch.tv/yourname`), so pick it carefully.
2. Turn on **two-factor authentication** (Settings → Security and Privacy). Twitch
   requires it before you can stream.
3. Open the **Creator Dashboard** (click your avatar → Creator Dashboard) and fill in
   your bio and profile picture.

### Step 2: Install OBS Studio

[OBS Studio](https://obsproject.com) is free, open source and works on Windows, macOS
and Linux.

1. Download it from [obsproject.com](https://obsproject.com) and install it.
2. On first launch, the **Auto-Configuration Wizard** opens. Choose **Optimize for
   streaming**, pick **Twitch** as the service, and let it test your connection. This
   picks sensible resolution, frame rate and bitrate settings for your machine.

### Step 3: Connect OBS to Twitch

In OBS, open **Settings → Stream**, choose **Twitch**, and click **Connect Account**
(recommended). This signs in through Twitch, so you never handle your stream key.

If you'd rather use a stream key, copy it from **Creator Dashboard → Settings → Stream →
Primary Stream key** and paste it into OBS.

> **Your stream key is a password.** Anyone who has it can stream to your channel. Keep
> it in OBS only. Never paste it into a chat, a screenshot, a Discord message, or any
> file in this repo. If it leaks, click **Reset** next to the key on Twitch.

### Step 4: Build your first scene

A *scene* is a layout; *sources* are what's in it. In the **Sources** box, click **+**
to add:

| Source | What it's for |
| --- | --- |
| **Game Capture** (Windows) or **macOS Screen Capture** → *Application* (Mac) | Your game. Choose the game window. |
| **Display Capture** | A fallback if your game shows a black screen in Game Capture. |
| **Audio Input Capture** | Your microphone. |
| **Video Capture Device** | Your webcam (optional). Drag it into a corner. |

Desktop audio (game sound) is usually captured by default. Check the **Audio Mixer**
at the bottom: the game's and your mic's bars should move when there's sound.

Quick audio polish: right-click your mic in the Audio Mixer → **Filters** → add
**Noise Suppression**, then **Compressor**. Keep the mic peaking in the yellow, not the
red, and the game a little quieter than your voice.

It helps to set up three scenes: **Starting Soon**, **Gameplay**, and **Be Right
Back**. Switching between them makes the stream feel finished from day one. This kit
includes themed screens and a chat overlay for all of them; see
[Add the overlays to OBS](#add-the-overlays-to-obs).

### Step 5: Test before you go live

1. Click **Start Recording**, play for two minutes while talking, then **Stop
   Recording** and watch the file (File → Show Recordings). Check the picture, the
   game volume and your mic.
2. If the recording stutters, open **Settings → Output** and lower the **Video
   Bitrate**, or in **Settings → Video** drop to 720p or 30 FPS.

Twitch's limit is 6000 Kbps for most channels. Good starting points:

| Resolution | FPS | Video bitrate |
| --- | --- | --- |
| 1920×1080 | 60 | 6000 Kbps |
| 1280×720 | 60 | 4500 Kbps |
| 1280×720 | 30 | 3000 Kbps |

### Step 6: Go live

1. In the Creator Dashboard, open **Stream Manager** and set your **title**,
   **category** (the game), and tags.
2. In OBS, click **Start Streaming**.
3. Open your channel in a browser (muted) to confirm you're live, and keep Stream
   Manager open to read chat.

That's it: you're streaming.

---

## 2. Make the website yours

### Requirements

- [Node.js](https://nodejs.org) 22.18 or newer (includes `npm`)

### Get the code running

From the root of the extracted StreamKit ZIP or your checkout, run the following commands.

```sh
cd web
npm ci
npm run dev
```

Open <http://localhost:8080>. Use `/download` to explore the kit and `/studio` to preview
theme changes. The page reloads as you edit files. Run the other website commands in
this guide from `web/`.

### Edit one file: `src/config/site.config.ts`

Everything personal lives in [`src/config/site.config.ts`](src/config/site.config.ts).
The quickest start is one command that fills in your name, channel, game and look (it also
themes StreamKit's local chat and alerts to match):

```bash
npm run personalize -- --channel yourname --name "Your Name" --theme "cozy pastel pink" --game Minecraft
```

Then fill in your schedule, links and stats by hand. Each setting has a comment explaining
it. The main ones:

| Setting | Example | Notes |
| --- | --- | --- |
| `theme` | `"neon cyberpunk"` | Your whole look in plain words. See [Pick your theme](#pick-your-theme-one-line). |
| `name` / `nameAccent` | `"Nova"` / `"TV"` | Shown as NovaTV, with "TV" in your theme color. |
| `twitchChannel` | `"novatv"` | Just the username, not the full URL. |
| `badge` | `"Variety Streamer"` | Small label next to the player. |
| `game` | `"Valorant"` | Optional. Added to the page title. Leave `""` for variety channels. |
| `siteUrl` | `"https://novatv.com"` | Where the site will live. Used for link previews. |
| `avatar` | `"/avatar.png"` | Put your logo in `public/` and point to it here. |
| `schedule` | see file | Use `time: null` for days off. Use `days: []` to hide the schedule. |
| `merch` | see file | Add a store `url`, preview `items`, or set `merch: null` to hide it. |
| `project` | see file | Optional page at `/project`. Set it to `null` to hide it. |
| `stats` | see [Game stats](#game-stats-optional) | Live rank and stats cards for your games. `[]` hides them. |
| `links` | `[{ label: "YouTube", url: "..." }]` | Extra links in the footer. |

Everything in this file is shown publicly on your site, and none of it is secret.
Keep your stream key out of it (and out of the repo entirely).

**Privacy tip:** your schedule is public. Label days off as "OFF" or "Rest day"
rather than explaining *why* (work shifts, family plans, etc.).

### Pick your theme (one line)

Open <http://localhost:8080/studio> (the **Theme Studio**), type the look you want,
and watch the page and every overlay restyle as you type. When you like it, click
**Copy** and paste the line into `site.config.ts`:

```ts
theme: "synthwave teal and pink",
```

Mix any of these:

| Kind | Words it understands |
| --- | --- |
| **Style** (sets fonts, corners, effects, overlay wording) | tactical, cyberpunk, synthwave, retro / 8-bit / arcade, cozy / lofi, pastel / cute, horror / spooky, fantasy / rpg, space, hacker / matrix, nature, ocean, frost / winter, fire / lava, esports, candy, luxury, minimal |
| **Colors** (first is the main color, second the accent) | red, orange, gold, yellow, lime, green, teal, cyan, blue, navy, indigo, purple, lavender, magenta, pink, coral, brown, black and white, and more, or any hex code like `#7c3aed` |
| **Extras** | light, dark, neon / glow, muted, rounded, sharp |

Game names work too ("valorant", "minecraft", "elden ring", "stardew"), and so does
anything else: words the engine doesn't know still give you a unique color picked from
your text. Click **Surprise me** in the studio for random ideas.

### Add the overlays to OBS

Each overlay is a page on your site that OBS shows as a **Browser** source. They all
follow your theme automatically.

**Automatic:** let the kit set up OBS for you. In OBS (28 or newer) open **Tools →
WebSocket Server Settings**, tick **Enable WebSocket server**, click **Show Connect
Info**, and put the password in `.env.local` as `OBS_WEBSOCKET_PASSWORD=...`. Then:

```bash
npm run obs -- --dry-run
```

```bash
npm run obs
```

That creates Starting Soon, Gameplay, Be Right Back and Ending scenes with the overlays
sized and placed (and lines the webcam frame up with your camera). Run it again any time
to refresh them. Useful options: `--url https://yoursite.com` (your live site; default
`siteUrl` or localhost:8080), `--theme "neon pink"`, `--minutes 5`,
`--gameplay-scene "Scene"` (use your own gameplay scene), `--video 1080p60`,
`--screenshots` (saves a PNG of each scene), `--list`. It never touches your stream key
or stream settings, and won't change video settings while you're live.

**By hand:**

1. In OBS, select a scene, click **+** under **Sources** → **Browser**.
2. Paste the URL and set the size:

| Overlay | URL (on your live site) | Size | Use it in |
| --- | --- | --- | --- |
| Starting Soon | `/overlay/starting?minutes=5` | 1920×1080 | Starting Soon scene (countdown is optional) |
| Be Right Back | `/overlay/brb` | 1920×1080 | BRB scene |
| Ending | `/overlay/ending` | 1920×1080 | Ending scene (shows your next scheduled stream) |
| Webcam frame | `/overlay/webcam` | same as your camera, e.g. 640×360 | On top of your webcam in the Gameplay scene |
| Chat | `/overlay/chat` | 420×700 | Gameplay scene |

Use the full address, e.g. `https://yoursite.com/overlay/brb` (the Theme Studio has
copy buttons). While testing locally, `http://localhost:8080/overlay/brb` works too.

Options you can add to the end of a URL:

- `?text=Back in 5` changes the wording on any screen.
- `?minutes=10` adds a countdown to Starting Soon.
- Chat: `?fade=0` keeps messages on screen (default: fade after 30 s), `?size=24` sets
  the text size in pixels, `?demo=1` shows sample messages for testing, and `?bots=1`
  shows bot messages and `!commands` (hidden by default).

The chat overlay reads your Twitch chat directly, read-only, with no login or key.
It removes messages when your moderators delete them or time someone out.

### Game stats (optional)

Show your live rank and stats on the site, one card per game. Add entries to `stats`
in the config:

```ts
stats: [
  { provider: "faceit", nickname: "yourname" },
  { provider: "overwatch", battleTag: "yourname#1234" },
  { provider: "link", game: "Call of Duty", url: "https://cod.tracker.gg/..." },
],
```

| Game | `provider` | What it shows | API key (free) |
| --- | --- | --- | --- |
| Counter-Strike 2 | `faceit` + `nickname` | FACEIT Elo, level, K/D, win rate, HS%, matches | `FACEIT_API_KEY` from [developers.faceit.com](https://developers.faceit.com) (create an app, then a **Server-side** key) |
| Counter-Strike 2 | `steam-cs2` + `steamId` (17-digit ID or custom URL name) | Lifetime kills, K/D, HS%, wins, hours | `STEAM_API_KEY` from [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey). Your Steam profile and game details must be public. |
| Valorant | `valorant` + `name`, `tag`, `region` | Rank, RR, peak rank, account level | `HENRIK_API_KEY` from the [HenrikDev API](https://docs.henrikdev.xyz) (unofficial; Riot's own API needs an approved app) |
| Overwatch 2 | `overwatch` + `battleTag` | Role ranks, win rate, KDA, hours | None. Your career profile must be set to public in game. |
| Apex Legends | `apex` + `player`, `platform` (`PC`, `PS4`, `X1`) | Rank, RP, level | `APEX_API_KEY` from [apexlegendsapi.com](https://apexlegendsapi.com) |
| Fortnite | `fortnite` + `name` | Wins, win rate, kills, K/D, matches, Battle Pass level | `FORTNITE_API_KEY` from [dash.fortnite-api.com](https://dash.fortnite-api.com) |
| Anything else (Call of Duty, Rainbow Six, ...) | `link` + `game`, `url` | A button to your stats page on a tracker site | None |

**Where the keys go.** API keys are secrets, so they never go in `site.config.ts` or
anywhere in git:

- **On your computer:** copy `.env.example` to `.env.local` (git ignores it), fill in
  the keys you need, and restart `npm run dev`.
- **On the live site:** add each key as a Cloudflare secret, e.g.
  `npx wrangler secret put FACEIT_API_KEY` (it asks you to paste the value).

How it works: the stats are fetched on the server, never in the visitor's browser, so
your keys stay private. Results are cached for 10 minutes to stay within each API's
rate limits. Visitors can only load the players listed in your config, so nobody can
use your site to look up other people with your key. If a stats API is down or a key
is wrong, the card falls back to a "Full stats" link. While running `npm run dev`,
it also shows the exact error so you can fix your setup.

These are third-party APIs (several unofficial) and can change their terms or
responses. Check each one's terms before you rely on it.

### Change the look (optional)

- **Logo and browser-tab icon:** replace `public/avatar.svg`, or add your own image to
  `public/` and update `avatar` in the config.
- **Colors, fonts and style:** change `theme` in the config (see
  [Pick your theme](#pick-your-theme-one-line)).
- **Going further:** the theme engine is [`src/lib/theme/engine.ts`](src/lib/theme/engine.ts).
  Add your own style by adding an entry to `PRESETS` (keywords, colors, fonts, effects
  and overlay wording).

### Check your work

```sh
npm test        # checks the routes and your config values
npm run lint    # code style
npm run build   # production build
```

---

## 3. Put the website online

The production build targets **Cloudflare Workers**, which is free for a site like
this.

1. Create a free account at [dash.cloudflare.com](https://dash.cloudflare.com/sign-up).
2. Build and deploy:

   ```sh
   npm run build
   npx wrangler login
   npx wrangler deploy
   ```

   Wrangler prints your site's address (something like
   `https://streamkit-web.<you>.workers.dev`). To use your own domain, add it under
   **Workers & Pages → your worker → Settings → Domains & Routes**.
3. Put the final address in `siteUrl` in the config, then build and deploy again.
   If you use game stats, add your keys with `npx wrangler secret put <NAME>`.
4. Add the link to your Twitch **About** panel and your social bios.

To attach the source ZIP to `/download`, follow [the packaging steps](../README.md#prepare-the-downloadable-zip)
before building the site.

---

## 4. Optional: game-specific tips

The kit works with any game. These tips only matter for certain setups:

- **Black screen in OBS:** some games (often ones with anti-cheat, or running in
  exclusive fullscreen) block Game Capture. Switch the game to **borderless
  windowed**, or use **Display Capture** instead.
- **Competitive shooters:** turn on **Stream Delay** (Settings → Advanced) so
  opponents can't watch your stream to find you. Many tournaments require it.
- **Console games:** you'll need a capture card and a **Video Capture Device** source
  in OBS. PlayStation and Xbox can also stream to Twitch directly from the console,
  with no PC needed.
- **Showing your rank:** see [Game stats](#game-stats-optional) for CS2, Valorant,
  Overwatch 2, Apex Legends, Fortnite, or a link for any other game.
- **Showing off a game tool or mod:** use the `project` section of the config to
  give it its own page.

---

## 5. Let an AI agent do it

The step-by-step instructions for AI agents are in the repo root's
[`AGENTS.md`](../AGENTS.md), so any coding agent that can run commands on your computer
can do the setup for you. That includes Claude Code, OpenAI Codex, Cursor, GitHub Copilot
and Gemini CLI. Open the whole StreamKit folder (not just `web/`) in your agent. Claude
Code and Gemini CLI find the instructions through `CLAUDE.md`, `GEMINI.md` and the skills
in `.claude/skills/`; the others read `AGENTS.md` directly. Chat-only apps
in a browser can't reach OBS, so they can only tell you the commands to run.

Open the folder in your agent and say something like _"make my stream look like a
spooky purple haunted house and set up OBS"_. The agent:

1. Turns your words into a theme and writes it to the config:
   `npm run theme -- "horror purple green"` (add `--dry-run` to preview).
2. Checks the site is running (or uses your live URL).
3. Asks you to enable OBS's WebSocket server and put the password in `.env.local`.
4. Lists your scenes, shows a dry run, applies it, and checks screenshots of each scene.

The two commands work fine without an agent too.

## FAQ

**Does the Twitch player work when I'm offline?**
Yes. It shows your offline screen, and chat still works for logged-in viewers.

**The player area is blank when I run the site locally.**
Twitch only allows its embed on the domain the page is served from and `localhost`.
If you open the site from another address (like a LAN IP), use `localhost` instead.

**Can I use YouTube or Kick instead of Twitch?**
The live player and chat embed are Twitch-only right now, but you can add your
YouTube or Kick channel to `links` in the config.

**Where are the secrets / `.env` file?**
The base site needs none. If you turn on game stats, their API keys go in a
git-ignored `.env.local` locally and in Cloudflare secrets for the live site (see
[Game stats](#game-stats-optional)). The OBS WebSocket password for `npm run obs` also
goes in `.env.local`. Your stream key stays in OBS; nothing in this kit reads it.

## Tech stack

[TanStack Start](https://tanstack.com/start) (React 19, server-rendered), Tailwind CSS
v4, shadcn/ui components, Vitest, deployed with Nitro to Cloudflare Workers. Themes are
generated in OKLCH color space by a small rule-based engine; the chat overlay uses
Twitch's public IRC WebSocket.

## License

[MIT](LICENSE)
