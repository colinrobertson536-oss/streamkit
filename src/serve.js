import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadConfig } from './config.js';

const OVERLAYS = path.join(ROOT, 'overlays');
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

const clients = new Set();

function broadcast(event) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const res of clients) res.write(data);
}

function clean(v, max) {
  return String(v ?? '').slice(0, max);
}

export function startServer({ port } = {}) {
  const config = loadConfig();
  port ??= config.overlays?.port ?? 4455;

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/config.json') {
      // Only the parts overlays need; the file can hold more.
      const { channel, brand, theme, alerts } = loadConfig();
      res.writeHead(200, { 'content-type': TYPES['.json'], 'cache-control': 'no-store' });
      return res.end(JSON.stringify({ channel, brand, theme, alerts }));
    }

    if (url.pathname === '/events') {
      res.writeHead(200, {
        'content-type': 'text/event-stream',
        'cache-control': 'no-store',
        connection: 'keep-alive',
      });
      res.write(': connected\n\n');
      clients.add(res);
      req.on('close', () => clients.delete(res));
      return;
    }

    if (url.pathname === '/test-alert' && req.method === 'POST') {
      let body = '';
      req.on('data', (c) => (body += c.length < 4096 ? c : ''));
      req.on('end', () => {
        let input = {};
        try { input = JSON.parse(body || '{}'); } catch { /* use defaults */ }
        const type = ['follow', 'sub', 'raid'].includes(input.type) ? input.type : 'follow';
        broadcast({ type, name: clean(input.name || 'TestViewer', 40), detail: clean(input.detail, 80) });
        res.writeHead(204).end();
      });
      return;
    }

    // Static files, confined to overlays/.
    let rel = decodeURIComponent(url.pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.resolve(OVERLAYS, '.' + rel);
    if (!file.startsWith(OVERLAYS + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });

  // Local only: other machines on your network can't reach it.
  server.listen(port, '127.0.0.1');
  return { server, port };
}
