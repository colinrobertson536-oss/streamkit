import { describe, expect, it } from "vitest";

import { parseIrcLine, parseTags, splitEmotes } from "@/lib/twitch-chat";

describe("Twitch chat parsing", () => {
  it("parses a chat message with tags", () => {
    const line =
      "@badge-info=;color=#FF4500;display-name=Ace_Player;emotes=;id=abc-123;user-id=42 :ace_player!ace_player@ace_player.tmi.twitch.tv PRIVMSG #mychannel :hello chat";
    const e = parseIrcLine(line);
    expect(e).toMatchObject({
      type: "message",
      message: { id: "abc-123", userId: "42", user: "Ace_Player", color: "#FF4500" },
    });
    expect(e?.type === "message" && e.message.parts).toEqual([
      { type: "text", text: "hello chat" },
    ]);
  });

  it("falls back to the login name and handles /me", () => {
    const e = parseIrcLine(
      "@display-name=;id=1 :someone!someone@someone.tmi.twitch.tv PRIVMSG #c :\u0001ACTION waves\u0001",
    );
    expect(e?.type === "message" && e.message.user).toBe("someone");
    expect(e?.type === "message" && e.message.parts).toEqual([{ type: "text", text: "waves" }]);
  });

  it("splits emotes by code point, including after emoji", () => {
    expect(splitEmotes("Kappa hi Kappa", "25:0-4,9-13")).toEqual([
      { type: "emote", id: "25", name: "Kappa" },
      { type: "text", text: " hi " },
      { type: "emote", id: "25", name: "Kappa" },
    ]);
    // The emoji is one code point, so Kappa starts at index 2.
    expect(splitEmotes("😀 Kappa", "25:2-6")).toEqual([
      { type: "text", text: "😀 " },
      { type: "emote", id: "25", name: "Kappa" },
    ]);
    expect(splitEmotes("no emotes", undefined)).toEqual([{ type: "text", text: "no emotes" }]);
  });

  it("ignores out-of-range emote positions", () => {
    expect(splitEmotes("hi", "25:0-10")).toEqual([{ type: "text", text: "hi" }]);
  });

  it("handles moderator deletes, timeouts and clears", () => {
    expect(
      parseIrcLine("@login=x;target-msg-id=abc-123 :tmi.twitch.tv CLEARMSG #c :bad message"),
    ).toEqual({
      type: "delete",
      id: "abc-123",
    });
    expect(
      parseIrcLine("@ban-duration=600;target-user-id=42 :tmi.twitch.tv CLEARCHAT #c :ace_player"),
    ).toEqual({
      type: "clear",
      userId: "42",
    });
    expect(parseIrcLine("@room-id=1 :tmi.twitch.tv CLEARCHAT #c")).toEqual({
      type: "clear",
      userId: undefined,
    });
  });

  it("unescapes tag values and ignores other commands", () => {
    expect(parseTags("display-name=A\\sB;system-msg=x\\:y")).toEqual({
      "display-name": "A B",
      "system-msg": "x;y",
    });
    expect(parseIrcLine(":tmi.twitch.tv 001 justinfan123 :Welcome, GLHF!")).toBeNull();
    expect(parseIrcLine("@x=1 :a!a@a.tmi.twitch.tv JOIN #c")).toBeNull();
  });
});
