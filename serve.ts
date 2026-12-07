// serve.ts — a tiny static server for game/ on http://localhost:8080.
// Node 22, standard library only. Usage: node serve.ts [--port N].
// Serves only files under game/; anything outside is refused with 403.

import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.txt': 'text/plain; charset=utf-8',
};

const ROOT = resolve(import.meta.dirname, 'game');
const args = process.argv.slice(2);
let port = 8080;
const portAt = args.indexOf('--port');
if (portAt >= 0 && args[portAt + 1]) {
  const n = Number(args[portAt + 1]);
  if (Number.isInteger(n) && n > 0 && n < 65536) port = n;
}

const server = createServer((req, res) => {
  const raw = decodeURIComponent((req.url || '/').split('?')[0]);
  let rel = normalize(raw === '/' ? '/index.html' : raw).replace(/^[/\\]+/, '');
  let file = resolve(ROOT, rel);
  // A directory request serves its index.html, as a browser expects.
  if (existsSync(file) && statSync(file).isDirectory()) {
    file = resolve(file, 'index.html');
  }
  // Refuse any path that climbs out of game/.
  if (file !== ROOT && !file.startsWith(ROOT + '/')) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 forbidden\n');
    return;
  }
  if (!existsSync(file) || !statSync(file).isFile()) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 not found\n');
    return;
  }
  const type = MIME[extname(file).toLowerCase()] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(readFileSync(file));
});

server.listen(port, () => {
  console.log(`serving game/ at http://localhost:${port}/`);
});
