import fs from 'node:fs';
import path from 'node:path';

/**
 * Write an OBS profile and scene collection for a plan.
 *
 * Best effort: these are the plain-text formats OBS reads from its config
 * folder. Open OBS afterwards and check Settings > Output and the Sources list.
 * Nothing is written into OBS's own folder; copy the files over yourself.
 */
export function writeObsFiles(plan, config, outDir) {
  const port = config.overlays?.port ?? 4455;
  const profileDir = path.join(outDir, 'profiles', 'StreamKit');
  const sceneDir = path.join(outDir, 'scenes');
  fs.mkdirSync(profileDir, { recursive: true });
  fs.mkdirSync(sceneDir, { recursive: true });

  const ini = [
    '[General]',
    'Name=StreamKit',
    '',
    '[Video]',
    `BaseCX=${plan.width}`,
    `BaseCY=${plan.height}`,
    `OutputCX=${plan.width}`,
    `OutputCY=${plan.height}`,
    'FPSType=0',
    `FPSCommon=${plan.fps}`,
    '',
    '[Output]',
    'Mode=Simple',
    '',
    '[SimpleOutput]',
    `VBitrate=${plan.bitrateKbps}`,
    `ABitrate=${plan.audioKbps}`,
    `StreamEncoder=${plan.encoder.id}`,
    'UseAdvanced=false',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(profileDir, 'basic.ini'), ini);

  const browser = (name, route, w, h) => ({
    id: 'browser_source',
    versioned_id: 'browser_source',
    name,
    enabled: true,
    muted: false,
    volume: 1.0,
    settings: { url: `http://127.0.0.1:${port}/${route}/`, width: w, height: h, fps: 30 },
  });
  const item = (id, name, x, y) => ({
    id,
    name,
    visible: true,
    pos: { x, y },
    scale: { x: 1, y: 1 },
  });

  const collection = {
    name: 'StreamKit',
    current_scene: 'Main',
    current_program_scene: 'Main',
    scene_order: [{ name: 'Main' }],
    sources: [
      browser('StreamKit Chat', 'chat', 420, 640),
      browser('StreamKit Alerts', 'alerts', plan.width, 300),
      {
        id: 'scene',
        versioned_id: 'scene',
        name: 'Main',
        settings: {
          id_counter: 2,
          items: [
            item(1, 'StreamKit Chat', 20, plan.height - 660),
            item(2, 'StreamKit Alerts', 0, 20),
          ],
        },
      },
    ],
  };
  fs.writeFileSync(path.join(sceneDir, 'StreamKit.json'), JSON.stringify(collection, null, 2));

  return { profile: path.join(profileDir, 'basic.ini'), scenes: path.join(sceneDir, 'StreamKit.json') };
}
