import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** Load config/stream.config.json, falling back to the example file. */
export function loadConfig() {
  const own = path.join(ROOT, 'config', 'stream.config.json');
  const example = path.join(ROOT, 'config', 'stream.config.example.json');
  const file = fs.existsSync(own) ? own : example;
  return { ...JSON.parse(fs.readFileSync(file, 'utf8')), _source: path.basename(file) };
}
