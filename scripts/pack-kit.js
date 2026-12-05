import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, renameSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const downloads = path.join(root, 'web', 'src', 'downloads');
const includedPaths = [
  '.claude',
  '.env.example',
  '.gitignore',
  'AGENTS.md',
  'CLAUDE.md',
  'GEMINI.md',
  'LICENSE',
  'README.md',
  'config/stream.config.example.json',
  'docs',
  'overlays',
  'package.json',
  'scripts',
  'src',
  'test',
  'web',
];

mkdirSync(downloads, { recursive: true });
const temporary = mkdtempSync(path.join(downloads, '.pack-'));
const archive = path.join(temporary, 'streamkit.zip');

try {
  execFileSync(
    'git',
    ['archive', '--format=zip', '--prefix=streamkit/', '-o', archive, 'HEAD', '--', ...includedPaths],
    { cwd: root, stdio: 'inherit' },
  );
  renameSync(archive, path.join(downloads, 'streamkit.zip'));
  console.log('Packed the committed kit into web/src/downloads/streamkit.zip.');
} finally {
  rmSync(temporary, { recursive: true, force: true });
}
