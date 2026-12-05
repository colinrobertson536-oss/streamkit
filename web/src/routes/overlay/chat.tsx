import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { ThemeOverride } from "@/components/theme-override";
import { themeFor } from "@/lib/theme/site-theme";
import { siteConfig } from "@/config/site.config";
import { connectChat, type ChatEvent, type ChatMessage } from "@/lib/twitch-chat";

/**
 * Themed chat for OBS. Add as a Browser Source (e.g. 420×700). Options:
 *   ?fade=30     seconds before a message fades out (0 = never)
 *   ?size=20     text size in px
 *   ?bots=1      show bot messages and !commands (hidden by default)
 *   ?demo=1      fake messages, for testing the look while offline
 *   ?channel=x   read another channel's chat (handy for testing)
 *   ?theme=...   preview a different theme
 */
type ChatSearch = {
  theme?: string | undefined;
  channel?: string | undefined;
  fade: number;
  size: number;
  bots: boolean;
  demo: boolean;
};

export const Route = createFileRoute("/overlay/chat")({
  validateSearch: (s: Record<string, unknown>): ChatSearch => {
    const num = (v: unknown, fallback: number, max: number) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 0 ? Math.min(n, max) : fallback;
    };
    const str = (v: unknown) =>
      typeof v === "string" && v.trim() ? v.trim().slice(0, 200) : undefined;
    const channel = str(s["channel"]);
    return {
      theme: str(s["theme"]),
      channel: channel && /^[a-zA-Z0-9_]{2,25}$/.test(channel) ? channel : undefined,
      fade: num(s["fade"], 30, 3600),
      size: num(s["size"], 20, 64) || 20,
      bots: s["bots"] === "1" || s["bots"] === 1 || s["bots"] === true,
      demo: s["demo"] === "1" || s["demo"] === 1 || s["demo"] === true,
    };
  },
  head: () => ({ meta: [{ title: "Chat overlay" }, { name: "robots", content: "noindex" }] }),
  component: ChatOverlay,
});

const MAX_MESSAGES = 20;
const BOTS = new Set([
  "nightbot",
  "streamelements",
  "streamlabs",
  "moobot",
  "fossabot",
  "wizebot",
  "soundalerts",
]);

const DEMO: Omit<ChatMessage, "id" | "at">[] = [
  {
    userId: "1",
    user: "PixelPal",
    color: "#ff7ab6",
    parts: [
      { type: "text", text: "LETS GOOO " },
      { type: "emote", id: "25", name: "Kappa" },
    ],
  },
  {
    userId: "2",
    user: "chatter_42",
    color: "#7ad7ff",
    parts: [{ type: "text", text: "that play was clean" }],
  },
  {
    userId: "3",
    user: "NightOwl",
    color: null,
    parts: [{ type: "text", text: "first time catching the stream live, hi!" }],
  },
  {
    userId: "4",
    user: "GGWP_Gary",
    color: "#9cff7a",
    parts: [
      { type: "text", text: "gg " },
      { type: "emote", id: "1902", name: "Keepo" },
    ],
  },
  {
    userId: "5",
    user: "lurker",
    color: "#ffd27a",
    parts: [{ type: "text", text: "what's the plan for next stream?" }],
  },
];

/** The chatter's Twitch color, blended toward the text color so dark names stay readable. */
function nameColor(color: string | null): string {
  if (!color || !/^#[0-9a-f]{6}$/i.test(color)) return "var(--primary)";
  return `color-mix(in oklch, ${color} 70%, var(--foreground))`;
}

function ChatOverlay() {
  const search = Route.useSearch();
  const theme = themeFor(search.theme);
  const channel = search.channel ?? siteConfig.twitchChannel;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const onEvent = (e: ChatEvent) => {
      setMessages((list) => {
        if (e.type === "delete") return list.filter((m) => m.id !== e.id);
        if (e.type === "clear") return e.userId ? list.filter((m) => m.userId !== e.userId) : [];
        const m = e.message;
        const firstText = m.parts[0]?.type === "text" ? m.parts[0].text : "";
        if (!search.bots && (BOTS.has(m.user.toLowerCase()) || firstText.startsWith("!")))
          return list;
        return [...list, m].slice(-MAX_MESSAGES);
      });
    };

    if (search.demo) {
      let i = 0;
      const id = setInterval(() => {
        const sample = DEMO[i++ % DEMO.length]!;
        onEvent({ type: "message", message: { ...sample, id: `demo-${i}`, at: Date.now() } });
      }, 1800);
      return () => clearInterval(id);
    }
    return connectChat(channel, onEvent);
  }, [channel, search.demo, search.bots]);

  // Re-render every second so old messages can fade out.
  useEffect(() => {
    if (!search.fade) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [search.fade]);

  const visible = search.fade ? messages.filter((m) => now - m.at < search.fade * 1000) : messages;

  return (
    <main
      className="flex h-screen w-screen flex-col justify-end overflow-hidden p-3 font-sans"
      style={{ fontSize: search.size }}
    >
      <ThemeOverride theme={theme} />
      <ul className="flex flex-col gap-2">
        {visible.map((m) => (
          <li
            key={m.id}
            className="chat-in clip-hud border-l-primary bg-card/85 text-card-foreground shadow-glow"
            style={{ borderLeftWidth: 3, padding: "0.45em 0.8em", lineHeight: 1.35 }}
          >
            <span
              className="font-display mr-2 font-semibold tracking-wide"
              style={{ color: nameColor(m.color), fontSize: "1.1em" }}
            >
              {m.user}
            </span>
            {m.parts.map((p, i) =>
              p.type === "text" ? (
                <span key={i} className="break-words">
                  {p.text}
                </span>
              ) : (
                <img
                  key={i}
                  src={`https://static-cdn.jtvnw.net/emoticons/v2/${p.id}/default/dark/1.0`}
                  alt={p.name}
                  className="mx-0.5 inline-block align-middle"
                  style={{ height: "1.5em" }}
                />
              ),
            )}
          </li>
        ))}
      </ul>
    </main>
  );
}
