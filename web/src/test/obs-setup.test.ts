// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import { ObsError, obsAuth, RESOURCE_NOT_FOUND, type ObsClient } from "../../scripts/lib/obs.ts";
import { overlayUrl, setupObs } from "../../scripts/lib/obs-setup.ts";
import { replaceThemeLine } from "../../scripts/set-theme.ts";
import { parseArgs } from "../../scripts/obs-setup.ts";

type Item = {
  sceneItemId: number;
  sourceName: string;
  inputKind: string | null;
  transform: Record<string, number>;
};

/** In-memory stand-in for OBS that answers the requests setupObs makes. */
function fakeObs(
  init: {
    live?: boolean;
    recording?: boolean;
    scenes?: string[];
    inputs?: Record<string, string>;
  } = {},
) {
  const scenes = new Map<string, Item[]>((init.scenes ?? ["Scene"]).map((s) => [s, []]));
  const inputs = new Map<string, { kind: string; settings: Record<string, unknown> }>(
    Object.entries(init.inputs ?? {}).map(([n, kind]) => [n, { kind, settings: {} }]),
  );
  let nextId = 1;
  const video = { baseWidth: 1920, baseHeight: 1080 };
  const calls: string[] = [];
  const notFound = () => new ObsError("not found", RESOURCE_NOT_FOUND);
  const scene = (name: unknown) => {
    const s = scenes.get(String(name));
    if (!s) throw notFound();
    return s;
  };

  const client: ObsClient = {
    close() {},
    call: (async (
      type: string,
      d: Record<string, unknown> = {},
    ): Promise<Record<string, unknown>> => {
      calls.push(type);
      switch (type) {
        case "GetVersion":
          return { obsVersion: "31.0.0", obsWebSocketVersion: "5.5.0" };
        case "GetStreamStatus":
          return { outputActive: !!init.live };
        case "GetRecordStatus":
          return { outputActive: !!init.recording };
        case "GetVideoSettings":
          return { ...video };
        case "SetVideoSettings":
          Object.assign(video, { baseWidth: d["baseWidth"], baseHeight: d["baseHeight"] });
          return {};
        case "GetSceneList":
          return { scenes: [...scenes.keys()].map((sceneName) => ({ sceneName })) };
        case "GetInputList":
          return {
            inputs: [...inputs].map(([inputName, i]) => ({ inputName, inputKind: i.kind })),
          };
        case "CreateScene":
          scenes.set(String(d["sceneName"]), []);
          return {};
        case "CreateInput": {
          const name = String(d["inputName"]);
          inputs.set(name, {
            kind: String(d["inputKind"]),
            settings: d["inputSettings"] as Record<string, unknown>,
          });
          const item = {
            sceneItemId: nextId++,
            sourceName: name,
            inputKind: String(d["inputKind"]),
            transform: {},
          };
          scene(d["sceneName"]).push(item);
          return { inputUuid: "x", sceneItemId: item.sceneItemId };
        }
        case "SetInputSettings":
          inputs.get(String(d["inputName"]))!.settings = d["inputSettings"] as Record<
            string,
            unknown
          >;
          return {};
        case "PressInputPropertiesButton":
          return {};
        case "GetSceneItemId": {
          const item = scene(d["sceneName"]).find((i) => i.sourceName === d["sourceName"]);
          if (!item) throw notFound();
          return { sceneItemId: item.sceneItemId };
        }
        case "CreateSceneItem": {
          const name = String(d["sourceName"]);
          const item = {
            sceneItemId: nextId++,
            sourceName: name,
            inputKind: inputs.get(name)?.kind ?? null,
            transform: {},
          };
          scene(d["sceneName"]).push(item);
          return { sceneItemId: item.sceneItemId };
        }
        case "GetSceneItemList":
          return { sceneItems: scene(d["sceneName"]) };
        case "GetSceneItemTransform": {
          const item = scene(d["sceneName"]).find((i) => i.sceneItemId === d["sceneItemId"])!;
          return { sceneItemTransform: item.transform };
        }
        case "SetSceneItemTransform": {
          const item = scene(d["sceneName"]).find((i) => i.sceneItemId === d["sceneItemId"])!;
          item.transform = d["sceneItemTransform"] as Record<string, number>;
          return {};
        }
        default:
          throw new Error(`unexpected request ${type}`);
      }
    }) as ObsClient["call"],
  };
  return { client, scenes, inputs, video, calls };
}

describe("obsAuth", () => {
  it("follows the obs-websocket v5 recipe", () => {
    const sha = (s: string) => createHash("sha256").update(s).digest("base64");
    const expected = sha(
      sha("supersecretpassword" + "lM1GncleQOaCu9lT1yeUZhFYnqhsLLP1G5lAGo3ixaI=") +
        "+IxH4CnCiqpX1rM9scsNynZzbOe4KhDeYcTNS3PDaeY=",
    );
    expect(
      obsAuth(
        "supersecretpassword",
        "lM1GncleQOaCu9lT1yeUZhFYnqhsLLP1G5lAGo3ixaI=",
        "+IxH4CnCiqpX1rM9scsNynZzbOe4KhDeYcTNS3PDaeY=",
      ),
    ).toBe(expected);
  });
});

describe("overlayUrl", () => {
  it("builds overlay URLs with theme and countdown", () => {
    expect(overlayUrl("http://localhost:8080/", "chat", {})).toBe(
      "http://localhost:8080/overlay/chat",
    );
    const url = new URL(
      overlayUrl("https://me.tv", "starting", { theme: "neon pink", minutes: 5 }),
    );
    expect(url.pathname).toBe("/overlay/starting");
    expect(url.searchParams.get("theme")).toBe("neon pink");
    expect(url.searchParams.get("minutes")).toBe("5");
    expect(overlayUrl("https://me.tv", "brb", { minutes: 5 })).not.toContain("minutes");
  });
});

describe("setupObs", () => {
  const base = { baseUrl: "http://localhost:8080" };

  it("creates the four scenes and five browser sources, positioned for the canvas", async () => {
    const obs = fakeObs();
    const report = await setupObs(obs.client, base);
    expect(report.scenes).toEqual(["Starting Soon", "Gameplay", "Be Right Back", "Ending"]);
    expect([...obs.scenes.keys()]).toEqual([
      "Scene",
      "Starting Soon",
      "Gameplay",
      "Be Right Back",
      "Ending",
    ]);
    expect([...obs.inputs.keys()].filter((n) => n.startsWith("Starter Kit"))).toHaveLength(5);
    const chat = obs.scenes.get("Gameplay")!.find((i) => i.sourceName === "Starter Kit · Chat")!;
    expect(chat.transform).toMatchObject({
      positionX: 1920 - 420 - 32,
      positionY: 1080 - 700 - 32,
      scaleX: 1,
    });
    expect(obs.inputs.get("Starter Kit · Chat")!.settings["url"]).toBe(
      "http://localhost:8080/overlay/chat",
    );
  });

  it("is idempotent: a second run only refreshes URLs", async () => {
    const obs = fakeObs();
    await setupObs(obs.client, base);
    obs.calls.length = 0;
    const report = await setupObs(obs.client, { ...base, theme: "cozy pastel" });
    expect(obs.calls).not.toContain("CreateScene");
    expect(obs.calls).not.toContain("CreateInput");
    expect(obs.calls).not.toContain("SetSceneItemTransform");
    expect(report.actions.every((a) => a.startsWith("Update"))).toBe(true);
    expect(obs.inputs.get("Starter Kit · Ending")!.settings["url"]).toContain("theme=cozy+pastel");
  });

  it("changes nothing on a dry run", async () => {
    const obs = fakeObs();
    const report = await setupObs(obs.client, { ...base, dryRun: true, video: "720p60" });
    expect(report.actions.length).toBeGreaterThan(0);
    expect(report.actions.every((a) => a.startsWith("[dry run]"))).toBe(true);
    expect([...obs.scenes.keys()]).toEqual(["Scene"]);
    expect(obs.inputs.size).toBe(0);
    expect(obs.video.baseWidth).toBe(1920);
  });

  it("leaves video settings alone while live and never touches stream settings", async () => {
    const obs = fakeObs({ live: true });
    const report = await setupObs(obs.client, { ...base, video: "720p60" });
    expect(report.live).toBe(true);
    expect(obs.video.baseWidth).toBe(1920);
    expect(report.warnings.join(" ")).toMatch(/Skipped video settings/);
    expect(obs.calls.some((c) => /Stream(Service|Key)|SetCurrentProgramScene|Remove/.test(c))).toBe(
      false,
    );
  });

  it("sets video when idle and scales positions to the canvas", async () => {
    const obs = fakeObs();
    await setupObs(obs.client, { ...base, video: "720p60" });
    expect(obs.video.baseWidth).toBe(1280);
    const chat = obs.scenes.get("Gameplay")!.find((i) => i.sourceName === "Starter Kit · Chat")!;
    expect(chat.transform["scaleX"]).toBeCloseTo(1280 / 1920);
  });

  it("adds chat + webcam frame to the user's own scene and lines the frame up with their camera", async () => {
    const obs = fakeObs({ scenes: ["Game"], inputs: { Cam: "av_capture_input" } });
    obs.scenes.get("Game")!.push({
      sceneItemId: 99,
      sourceName: "Cam",
      inputKind: "av_capture_input",
      transform: { positionX: 1500, positionY: 60, width: 384, height: 216 },
    });
    const report = await setupObs(obs.client, { ...base, gameplayScene: "Game" });
    expect(obs.scenes.has("Gameplay")).toBe(false);
    const frame = obs.scenes
      .get("Game")!
      .find((i) => i.sourceName === "Starter Kit · Webcam Frame")!;
    expect(frame.transform).toMatchObject({
      positionX: 1500,
      positionY: 60,
      scaleX: 384 / 480,
      scaleY: 216 / 270,
    });
    expect(report.actions.join(" ")).toMatch(/camera/);
    // The user's camera wasn't moved.
    expect(obs.scenes.get("Game")![0]!.transform["positionX"]).toBe(1500);
  });

  it("rejects an unknown gameplay scene and skips same-named non-browser inputs", async () => {
    await expect(setupObs(fakeObs().client, { ...base, gameplayScene: "Nope" })).rejects.toThrow(
      /no scene/,
    );
    const obs = fakeObs({ inputs: { "Starter Kit · Chat": "text_ft2_source_v2" } });
    const report = await setupObs(obs.client, base);
    expect(report.warnings.join(" ")).toMatch(/isn't a Browser source/);
    expect(obs.inputs.get("Starter Kit · Chat")!.kind).toBe("text_ft2_source_v2");
  });
});

describe("CLI helpers", () => {
  it("rewrites only the theme line", () => {
    const src = `export const siteConfig = {\n  name: "Your",\n  theme: "tactical orange",\n  other: "theme: x",\n};\n`;
    const out = replaceThemeLine(src, 'say "hi" neon') ?? "";
    expect(out).toContain(`  theme: "say \\"hi\\" neon",\n`);
    expect(out).toContain(`other: "theme: x"`);
    expect(out.replace(/theme: .*,\n/, "")).toBe(src.replace(/theme: .*,\n/, ""));
  });

  it("parses flags", () => {
    expect(parseArgs(["--list", "--theme", "neon pink", "--minutes=5", "--dry-run"])).toEqual({
      list: true,
      theme: "neon pink",
      minutes: "5",
      "dry-run": true,
    });
  });
});
