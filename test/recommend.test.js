import { test } from 'node:test';
import assert from 'node:assert/strict';
import { recommend } from '../src/recommend.js';
import { classifyGpu } from '../src/detect.js';

const nv = { gpu: { vendor: 'nvidia' }, cpuThreads: 16 };

test('NVIDIA GPU gets NVENC at 1080p60', () => {
  const r = recommend(nv, { uploadMbps: 20 });
  assert.equal(r.encoder.id, 'nvenc');
  assert.deepEqual([r.height, r.fps, r.bitrateKbps], [1080, 60, 6000]);
});

test('weak CPU with no hardware encoder drops to 720p30', () => {
  const r = recommend({ gpu: { vendor: 'unknown' }, cpuThreads: 4 }, { uploadMbps: 20 });
  assert.equal(r.encoder.id, 'x264');
  assert.deepEqual([r.height, r.fps], [720, 30]);
});

test('slow upload caps bitrate and lowers resolution', () => {
  const r = recommend(nv, { uploadMbps: 5 });
  assert.equal(r.bitrateKbps, 3500);
  assert.equal(r.height, 720);
  assert.equal(r.fps, 60);
});

test('very slow upload on an fps game keeps 60fps', () => {
  const r = recommend(nv, { uploadMbps: 3, game: 'fps' });
  assert.equal(r.fps, 60);
  const other = recommend(nv, { uploadMbps: 3 });
  assert.equal(other.fps, 30);
});

test('GPU names map to vendors', () => {
  assert.equal(classifyGpu('NVIDIA GeForce RTX 4070'), 'nvidia');
  assert.equal(classifyGpu('AMD Radeon RX 7800 XT'), 'amd');
  assert.equal(classifyGpu('Intel(R) UHD Graphics 770'), 'intel');
  assert.equal(classifyGpu('Apple M2'), 'apple');
  assert.equal(classifyGpu(''), 'unknown');
});
