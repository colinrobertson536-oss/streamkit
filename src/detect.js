import os from 'node:os';
import { execFileSync } from 'node:child_process';

function run(cmd, args) {
  try {
    return execFileSync(cmd, args, { encoding: 'utf8', timeout: 15000, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return '';
  }
}

export function classifyGpu(name = '') {
  if (/apple/i.test(name)) return 'apple';
  if (/nvidia|geforce|rtx|gtx|quadro/i.test(name)) return 'nvidia';
  if (/amd|radeon/i.test(name)) return 'amd';
  if (/intel|iris|uhd|arc/i.test(name)) return 'intel';
  return 'unknown';
}

function windows() {
  const ps = (q) =>
    run('powershell', ['-NoProfile', '-Command', `${q} | ConvertTo-Json -Compress`]);
  const asArray = (s) => {
    if (!s.trim()) return [];
    const v = JSON.parse(s);
    return Array.isArray(v) ? v : [v];
  };
  const gpus = asArray(ps('Get-CimInstance Win32_VideoController | Select-Object Name,CurrentHorizontalResolution,CurrentVerticalResolution'));
  // Prefer a discrete GPU over integrated graphics when both exist.
  const best =
    gpus.find((g) => ['nvidia', 'amd'].includes(classifyGpu(g.Name))) ?? gpus[0];
  return {
    gpuName: best?.Name,
    width: best?.CurrentHorizontalResolution,
    height: best?.CurrentVerticalResolution,
  };
}

function macos() {
  let gpuName, width, height;
  try {
    const d = JSON.parse(run('system_profiler', ['SPDisplaysDataType', '-json']) || '{}');
    const g = d.SPDisplaysDataType?.[0];
    gpuName = g?.sppci_model;
    const res = g?.spdisplays_ndrvs?.[0]?._spdisplays_resolution ?? '';
    const m = res.match(/(\d+)\s*x\s*(\d+)/);
    if (m) [width, height] = [Number(m[1]), Number(m[2])];
  } catch {
    /* fall through to defaults */
  }
  return { gpuName, width, height };
}

function linux() {
  const line = run('sh', ['-c', "lspci | grep -iE 'vga|3d' | head -n1"]).trim();
  return { gpuName: line.split(': ').slice(1).join(': ') || undefined };
}

export function detect() {
  const platform = process.platform;
  const probe = platform === 'win32' ? windows() : platform === 'darwin' ? macos() : linux();
  const cpus = os.cpus();
  return {
    platform,
    cpu: cpus[0]?.model?.trim() ?? 'unknown',
    cpuThreads: cpus.length,
    ramGB: Math.round(os.totalmem() / 1024 ** 3),
    gpu: { name: probe.gpuName ?? 'unknown', vendor: classifyGpu(probe.gpuName) },
    display: { width: probe.width || 1920, height: probe.height || 1080 },
  };
}
