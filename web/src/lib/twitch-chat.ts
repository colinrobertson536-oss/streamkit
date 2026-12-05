/**
 * Read-only Twitch chat over Twitch's public IRC WebSocket. It joins anonymously
 * (a "justinfan" login), so it needs no account, token, or API key, and it can't
 * send messages.
 */

export type ChatPart = { type: "text"; text: string } | { type: "emote"; id: string; name: string };

export type ChatMessage = {
  id: string;
  userId: string;
  user: string;
  color: string | null;
  parts: ChatPart[];
  at: number;
};

export type ChatEvent =
  | { type: "message"; message: ChatMessage }
  /** A moderator deleted one message. */
  | { type: "delete"; id: string }
  /** A user was timed out or banned (userId), or the whole chat was cleared (no userId). */
  | { type: "clear"; userId?: string | undefined };

function unescapeTag(value: string): string {
  return value.replace(
    /\\(.)/g,
    (_, ch: string) => ({ s: " ", ":": ";", "\\": "\\", r: "\r", n: "\n" })[ch] ?? ch,
  );
}

export function parseTags(raw: string): Record<string, string> {
  const tags: Record<string, string> = {};
  for (const pair of raw.split(";")) {
    const i = pair.indexOf("=");
    if (i > 0) tags[pair.slice(0, i)] = unescapeTag(pair.slice(i + 1));
  }
  return tags;
}

/** Splits a message into text and emotes using the `emotes` tag (code-point ranges). */
export function splitEmotes(text: string, emotesTag: string | undefined): ChatPart[] {
  const chars = Array.from(text);
  const ranges: { start: number; end: number; id: string }[] = [];
  for (const entry of (emotesTag ?? "").split("/").filter(Boolean)) {
    const [id, positions] = entry.split(":");
    for (const pos of (positions ?? "").split(",")) {
      const [start, end] = pos.split("-").map(Number);
      if (id && Number.isInteger(start) && Number.isInteger(end))
        ranges.push({ start: start!, end: end!, id });
    }
  }
  ranges.sort((a, b) => a.start - b.start);

  const parts: ChatPart[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.start < cursor || r.end >= chars.length) continue;
    if (r.start > cursor) parts.push({ type: "text", text: chars.slice(cursor, r.start).join("") });
    parts.push({ type: "emote", id: r.id, name: chars.slice(r.start, r.end + 1).join("") });
    cursor = r.end + 1;
  }
  if (cursor < chars.length) parts.push({ type: "text", text: chars.slice(cursor).join("") });
  return parts;
}

/** Parses one IRC line into a chat event, or null for anything else. */
export function parseIrcLine(line: string): ChatEvent | null {
  const m = /^(?:@(\S+) )?(?::(\S+) )?(\S+)(?: (#\S+))?(?: :(.*))?$/.exec(line);
  if (!m) return null;
  const [, rawTags = "", prefix = "", command, , trailing = ""] = m;
  const tags = parseTags(rawTags);

  if (command === "PRIVMSG") {
    let text = trailing;
    // "/me" messages arrive wrapped in \x01ACTION ...\x01
    const SOH = String.fromCharCode(1);
    if (text.startsWith(`${SOH}ACTION `) && text.endsWith(SOH)) text = text.slice(8, -1);
    const login = prefix.split("!")[0] ?? "";
    return {
      type: "message",
      message: {
        id: tags["id"] ?? `${Date.now()}-${Math.random()}`,
        userId: tags["user-id"] ?? login,
        user: tags["display-name"] || login,
        color: tags["color"] || null,
        parts: splitEmotes(text, tags["emotes"]),
        at: Date.now(),
      },
    };
  }
  if (command === "CLEARMSG" && tags["target-msg-id"])
    return { type: "delete", id: tags["target-msg-id"] };
  if (command === "CLEARCHAT") return { type: "clear", userId: tags["target-user-id"] };
  return null;
}

/** Connects to a channel's chat and reconnects if the connection drops. Returns a stop function. */
export function connectChat(channel: string, onEvent: (e: ChatEvent) => void): () => void {
  let socket: WebSocket | null = null;
  let stopped = false;
  let retry: ReturnType<typeof setTimeout> | undefined;

  const open = () => {
    socket = new WebSocket("wss://irc-ws.chat.twitch.tv:443");
    socket.onopen = () => {
      socket?.send("CAP REQ :twitch.tv/tags twitch.tv/commands");
      socket?.send("PASS SCHMOOPIIE");
      socket?.send(`NICK justinfan${Math.floor(10000 + Math.random() * 89999)}`);
      socket?.send(`JOIN #${channel.toLowerCase()}`);
    };
    socket.onmessage = (event) => {
      for (const line of String(event.data).split("\r\n")) {
        if (!line) continue;
        if (line.startsWith("PING")) {
          socket?.send(line.replace("PING", "PONG"));
          continue;
        }
        const parsed = parseIrcLine(line);
        if (parsed) onEvent(parsed);
      }
    };
    socket.onclose = () => {
      if (!stopped) retry = setTimeout(open, 3000);
    };
  };

  open();
  return () => {
    stopped = true;
    clearTimeout(retry);
    socket?.close();
  };
}
