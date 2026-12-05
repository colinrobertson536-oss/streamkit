#!/usr/bin/env node
import path from 'node:path';
import { detect } from './detect.js';
import { recommend } from './recommend.js';
import { writeObsFiles } from './obs.js';
import { startServer } from './serve.js';
import { ROOT, loadConfig } from './config.js';

const [cmd, ...rest] = process.argv.slice(2);

function flag(name) {
  const i = rest.indexOf(`--${name}`);
  return i >= 0 ? rest[i + 1] : undefined;
}

function makePlan() {
  const config = loadConfig();
  const hw = detect();
  const upload = flag('upload') ? Number(flag('upload')) : undefined;
  const plan = recommend(hw, { uploadMbps: upload, game: flag('game') ?? config.game });
  return { config, hw, plan };
}

function printPlan({ hw, plan }) {
  console.log(`CPU:      ${hw.cpu} (${hw.cpuThreads} threads)`);
  console.log(`RAM:      ${hw.ramGB} GB`);
  console.log(`GPU:      ${hw.gpu.name} [${hw.gpu.vendor}]`);
  console.log(`Display:  ${hw.display.width}x${hw.display.height}`);
  console.log('');
  console.log(`Encoder:  ${plan.encoder.label}`);
  console.log(`Output:   ${plan.width}x${plan.height} @ ${plan.fps}fps`);
  console.log(`Bitrate:  ${plan.bitrateKbps} kbps video, ${plan.audioKbps} kbps audio`);
  for (const n of plan.notes) console.log(`  - ${n}`);
}

switch (cmd) {
  case 'detect':
    console.log(JSON.stringify(detect(), null, 2));
    break;

  case 'plan': {
    const p = makePlan();
    flag('json') !== undefined || rest.includes('--json')
      ? console.log(JSON.stringify({ hardware: p.hw, plan: p.plan }, null, 2))
      : printPlan(p);
    break;
  }

  case 'obs': {
    const p = makePlan();
    const out = path.resolve(flag('out') ?? path.join(ROOT, 'out', 'obs'));
    const files = writeObsFiles(p.plan, p.config, out);
    printPlan(p);
    console.log(`\nWrote:\n  ${files.profile}\n  ${files.scenes}`);
    console.log('\nNext: copy the profile into OBS\'s "profiles" folder and the scene file into "scenes",');
    console.log('then pick them in OBS. Run `npm run serve` first so the browser sources have something to show.');
    break;
  }

  case 'serve': {
    const { port } = startServer({ port: flag('port') ? Number(flag('port')) : undefined });
    console.log(`Overlays running (local only):`);
    console.log(`  Chat:   http://127.0.0.1:${port}/chat/`);
    console.log(`  Alerts: http://127.0.0.1:${port}/alerts/`);
    console.log(`Config:   ${loadConfig()._source}`);
    console.log('Send a fake alert with: npm run test-alert');
    break;
  }

  case 'test-alert': {
    const port = loadConfig().overlays?.port ?? 4466;
    const type = flag('type') ?? 'follow';
    const res = await fetch(`http://127.0.0.1:${flag('port') ?? port}/test-alert`, {
      method: 'POST',
      body: JSON.stringify({ type, name: flag('name') ?? 'TestViewer', detail: flag('detail') }),
    }).catch(() => null);
    console.log(res?.ok ? `Sent a ${type} alert.` : 'Could not reach the overlay server. Is `npm run serve` running?');
    process.exitCode = res?.ok ? 0 : 1;
    break;
  }

  default:
    console.log(`streamkit <command>

  detect                       Print detected hardware as JSON
  plan [--upload Mbps] [--game fps] [--json]
                               Recommend encoder, resolution and bitrate
  obs  [--upload Mbps] [--out dir]
                               Write an OBS profile and scene collection
  serve [--port n]             Serve the chat and alert overlays on localhost
  test-alert [--type follow|sub|raid] [--name x]
                               Fire a fake alert at the running server`);
}
