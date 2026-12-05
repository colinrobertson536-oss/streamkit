/**
 * Applies the kit's themed overlays to OBS: creates the scenes and browser sources
 * if they're missing, or points existing ones at fresh URLs (new theme) and reloads
 * them. Safe to run again and again.
 *
 * What it never does: touch the stream key or stream service, delete or move your
 * own sources, switch scenes, or change video settings while you're live.
 */
import { RESOURCE_NOT_FOUND, ObsError, type ObsClient } from "./obs.ts";

export type OverlayKey = "starting" | "brb" | "ending" | "webcam" | "chat";

type SourceDef = {
  key: OverlayKey;
  /** Input name in OBS. The "Starter Kit" prefix marks the sources this tool manages. */
  name: string;
  /** Browser page size in px. */
  width: number;
  height: number;
  /** Position on a 1920×1080 canvas (scaled to the real canvas). */
  x: number;
  y: number;
};

export type SceneDef = {
  scene: string;
  role: "starting" | "gameplay" | "brb" | "ending";
  sources: SourceDef[];
};

const full = (key: OverlayKey, name: string): SourceDef => ({
  key,
  name,
  width: 1920,
  height: 1080,
  x: 0,
  y: 0,
});

export const SCENES: SceneDef[] = [
  {
    scene: "Starting Soon",
    role: "starting",
    sources: [full("starting", "Starter Kit · Starting Soon")],
  },
  {
    scene: "Gameplay",
    role: "gameplay",
    sources: [
      {
        key: "chat",
        name: "Starter Kit · Chat",
        width: 420,
        height: 700,
        x: 1920 - 420 - 32,
        y: 1080 - 700 - 32,
      },
      {
        key: "webcam",
        name: "Starter Kit · Webcam Frame",
        width: 480,
        height: 270,
        x: 32,
        y: 1080 - 270 - 32,
      },
    ],
  },
  { scene: "Be Right Back", role: "brb", sources: [full("brb", "Starter Kit · Be Right Back")] },
  { scene: "Ending", role: "ending", sources: [full("ending", "Starter Kit · Ending")] },
];

const PATHS: Record<OverlayKey, string> = {
  starting: "/overlay/starting",
  brb: "/overlay/brb",
  ending: "/overlay/ending",
  webcam: "/overlay/webcam",
  chat: "/overlay/chat",
};

export const VIDEO_PRESETS = {
  "1080p60": { width: 1920, height: 1080, fps: 60 },
  "1080p30": { width: 1920, height: 1080, fps: 30 },
  "720p60": { width: 1280, height: 720, fps: 60 },
  "720p30": { width: 1280, height: 720, fps: 30 },
} as const;
export type VideoPreset = keyof typeof VIDEO_PRESETS;

export type SetupOptions = {
  /** Where the site runs, e.g. http://localhost:8080 or https://yoursite.com */
  baseUrl: string;
  /** Bake a theme into the overlay URLs (works before you redeploy the site). */
  theme?: string | undefined;
  /** Countdown minutes for Starting Soon. */
  minutes?: number | undefined;
  /** Put the chat and webcam frame into this existing scene instead of creating "Gameplay". */
  gameplayScene?: string | undefined;
  /** Also set OBS's canvas and output resolution and frame rate. */
  video?: VideoPreset | undefined;
  /** Report what would change without changing anything. */
  dryRun?: boolean | undefined;
};

export type SetupReport = {
  actions: string[];
  warnings: string[];
  live: boolean;
  scenes: string[];
};

/** Camera input kinds on macOS, Windows and Linux, for lining up the webcam frame. */
const CAMERA_KINDS = new Set([
  "av_capture_input",
  "av_capture_input_v2",
  "macos_avcapture",
  "dshow_input",
  "v4l2_input",
]);

export function overlayUrl(
  baseUrl: string,
  key: OverlayKey,
  opts: Pick<SetupOptions, "theme" | "minutes">,
): string {
  const url = new URL(PATHS[key], baseUrl.replace(/\/+$/, "") + "/");
  if (opts.theme) url.searchParams.set("theme", opts.theme);
  if (key === "starting" && opts.minutes) url.searchParams.set("minutes", String(opts.minutes));
  return url.toString();
}

async function exists(
  client: ObsClient,
  type: string,
  data: Record<string, unknown>,
): Promise<boolean> {
  try {
    await client.call(type, data);
    return true;
  } catch (e) {
    if (e instanceof ObsError && e.code === RESOURCE_NOT_FOUND) return false;
    throw e;
  }
}

type SceneItem = { sceneItemId: number; sourceName: string; inputKind?: string | null };
type Transform = { positionX: number; positionY: number; width: number; height: number };

export async function setupObs(client: ObsClient, opts: SetupOptions): Promise<SetupReport> {
  const report: SetupReport = { actions: [], warnings: [], live: false, scenes: [] };
  const act = async (description: string, run: () => Promise<unknown>) => {
    report.actions.push(opts.dryRun ? `[dry run] ${description}` : description);
    if (!opts.dryRun) await run();
  };

  const version = await client.call<{ obsVersion: string; obsWebSocketVersion: string }>(
    "GetVersion",
  );
  if (Number(version.obsWebSocketVersion.split(".")[0]) < 5) {
    throw new Error(
      `obs-websocket ${version.obsWebSocketVersion} is too old. Update OBS to 28 or newer.`,
    );
  }

  const stream = await client.call<{ outputActive: boolean }>("GetStreamStatus");
  report.live = stream.outputActive;
  if (report.live)
    report.warnings.push("You're live, so video settings and scene switching were left alone.");

  if (opts.video) {
    const v = VIDEO_PRESETS[opts.video];
    const record = await client.call<{ outputActive: boolean }>("GetRecordStatus");
    if (report.live || record.outputActive) {
      report.warnings.push(
        `Skipped video settings (${opts.video}): stop streaming and recording first.`,
      );
    } else {
      await act(`Set video to ${v.width}×${v.height} at ${v.fps} fps`, () =>
        client.call("SetVideoSettings", {
          baseWidth: v.width,
          baseHeight: v.height,
          outputWidth: v.width,
          outputHeight: v.height,
          fpsNumerator: v.fps,
          fpsDenominator: 1,
        }),
      );
    }
  }

  const video = await client.call<{ baseWidth: number; baseHeight: number }>("GetVideoSettings");
  const scale = video.baseWidth / 1920;
  if (Math.abs(video.baseHeight / video.baseWidth - 9 / 16) > 0.01) {
    report.warnings.push(
      `Your canvas is ${video.baseWidth}×${video.baseHeight}, not 16:9; overlays may need resizing.`,
    );
  }

  const sceneList = await client.call<{ scenes: { sceneName: string }[] }>("GetSceneList");
  const scenes = new Set(sceneList.scenes.map((s) => s.sceneName));
  const inputList = await client.call<{ inputs: { inputName: string; inputKind: string }[] }>(
    "GetInputList",
  );
  const inputs = new Map(inputList.inputs.map((i) => [i.inputName, i.inputKind]));

  if (opts.gameplayScene && !scenes.has(opts.gameplayScene)) {
    throw new Error(
      `There's no scene called "${opts.gameplayScene}". Run with --list to see your scenes.`,
    );
  }

  for (const def of SCENES) {
    const sceneName =
      def.role === "gameplay" && opts.gameplayScene ? opts.gameplayScene : def.scene;
    report.scenes.push(sceneName);
    if (!scenes.has(sceneName)) {
      await act(`Create scene "${sceneName}"`, () => client.call("CreateScene", { sceneName }));
      scenes.add(sceneName);
    }

    for (const src of def.sources) {
      const inputSettings = {
        url: overlayUrl(opts.baseUrl, src.key, opts),
        width: src.width,
        height: src.height,
        fps: 30,
        shutdown: false,
        restart_when_active: false,
      };
      const kind = inputs.get(src.name);

      if (kind && kind !== "browser_source") {
        report.warnings.push(
          `"${src.name}" exists but isn't a Browser source, so it was left alone.`,
        );
        continue;
      }

      let sceneItemId: number | null = null;
      if (kind) {
        await act(`Update "${src.name}" → ${inputSettings.url}`, async () => {
          await client.call("SetInputSettings", {
            inputName: src.name,
            inputSettings,
            overlay: true,
          });
          await client.call("PressInputPropertiesButton", {
            inputName: src.name,
            propertyName: "refreshnocache",
          });
        });
        const inScene =
          opts.dryRun && !scenes.has(sceneName)
            ? false
            : await exists(client, "GetSceneItemId", { sceneName, sourceName: src.name });
        if (!inScene) {
          await act(`Add "${src.name}" to "${sceneName}"`, async () => {
            const r = await client.call<{ sceneItemId: number }>("CreateSceneItem", {
              sceneName,
              sourceName: src.name,
              sceneItemEnabled: true,
            });
            sceneItemId = r.sceneItemId;
          });
        }
      } else {
        await act(`Create "${src.name}" in "${sceneName}" → ${inputSettings.url}`, async () => {
          const r = await client.call<{ sceneItemId: number }>("CreateInput", {
            sceneName,
            inputName: src.name,
            inputKind: "browser_source",
            inputSettings,
            sceneItemEnabled: true,
          });
          sceneItemId = r.sceneItemId;
        });
        inputs.set(src.name, "browser_source");
      }

      // Position only what we just placed; sources you've moved stay where you put them.
      if (sceneItemId !== null) {
        const id: number = sceneItemId;
        const camera = src.key === "webcam" ? await findCamera(client, sceneName) : null;
        const transform = camera
          ? {
              positionX: camera.positionX,
              positionY: camera.positionY,
              scaleX: camera.width / src.width,
              scaleY: camera.height / src.height,
            }
          : { positionX: src.x * scale, positionY: src.y * scale, scaleX: scale, scaleY: scale };
        if (camera) report.actions.push(`Lined "${src.name}" up with your camera`);
        await client.call("SetSceneItemTransform", {
          sceneName,
          sceneItemId: id,
          sceneItemTransform: transform,
        });
      }
    }
  }

  return report;
}

/** The first camera in a scene, if there is one, so the webcam frame can sit on top of it. */
async function findCamera(client: ObsClient, sceneName: string): Promise<Transform | null> {
  const { sceneItems } = await client.call<{ sceneItems: SceneItem[] }>("GetSceneItemList", {
    sceneName,
  });
  const cam = sceneItems.find((i) => i.inputKind && CAMERA_KINDS.has(i.inputKind));
  if (!cam) return null;
  const { sceneItemTransform: t } = await client.call<{ sceneItemTransform: Transform }>(
    "GetSceneItemTransform",
    {
      sceneName,
      sceneItemId: cam.sceneItemId,
    },
  );
  return t.width > 0 && t.height > 0 ? t : null;
}

/** Scenes and inputs, so an agent can ask the user which scene is their gameplay scene. */
export async function listObs(client: ObsClient) {
  const { scenes } = await client.call<{ scenes: { sceneName: string }[] }>("GetSceneList");
  const { inputs } = await client.call<{ inputs: { inputName: string; inputKind: string }[] }>(
    "GetInputList",
  );
  const { outputActive } = await client.call<{ outputActive: boolean }>("GetStreamStatus");
  return { live: outputActive, scenes: scenes.map((s) => s.sceneName), inputs };
}

/** PNG screenshots of each scene, so you (or an agent) can check the result. */
export async function screenshotScenes(client: ObsClient, scenes: string[]) {
  const shots: { scene: string; png: Buffer }[] = [];
  for (const scene of scenes) {
    const r = await client.call<{ imageData: string }>("GetSourceScreenshot", {
      sourceName: scene,
      imageFormat: "png",
      imageWidth: 960,
    });
    shots.push({
      scene,
      png: Buffer.from(r.imageData.replace(/^data:image\/png;base64,/, ""), "base64"),
    });
  }
  return shots;
}
