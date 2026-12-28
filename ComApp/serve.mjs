// Small local server for the prototype: node serve.mjs  →  http://localhost:4330
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const TYPES = { 'index.html': 'text/html', 'styles.css': 'text/css', 'app.js': 'text/javascript', 'sw.js': 'text/javascript', 'manifest.webmanifest': 'application/manifest+json', 'icon-192.png': 'image/png', 'icon-512.png': 'image/png' };
createServer(async (req, res) => {
  const name = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  if (!Object.hasOwn(TYPES, name)) { res.writeHead(404).end(); return; }
  const type = TYPES[name];
  try {
    const body = await readFile(new URL(name, import.meta.url));
    res.writeHead(200, { 'content-type': type.startsWith('image') ? type : `${type}; charset=utf-8`, 'cache-control': 'no-cache' }).end(body);
  } catch { res.writeHead(500).end(); }
}).listen(4330, '127.0.0.1', () => console.log('http://localhost:4330'));
