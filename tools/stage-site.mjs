// Builds cloudflare/site/worker.mjs: a Worker that holds the website's files and serves them (no other code runs).
// The files are packed into the script, so publishing is one upload. Only these files are served: no README,
// desktop code or tests.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'cloudflare/site');
const FILES = {'index.html': 'text/html; charset=utf-8', 'privacy.html': 'text/html; charset=utf-8', 'terms.html': 'text/html; charset=utf-8',
  'manifest.json': 'application/manifest+json', 'sw.js': 'text/javascript; charset=utf-8', 'icon.svg': 'image/svg+xml',
  'icon-192.png': 'image/png', 'icon-512.png': 'image/png', 'icon-maskable.png': 'image/png'};
const packed = Object.fromEntries(Object.entries(FILES).map(([f, type]) => [f, {type, b64: fs.readFileSync(path.join(root, f)).toString('base64')}]));
fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, 'worker.mjs'), `// Made by tools/stage-site.mjs from the repository's files. Do not edit.
const FILES = ${JSON.stringify(packed)};
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)), cache = {};
const HEAD = {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'camera=(self), geolocation=(), microphone=()'};
export default { fetch(req) {
  const url = new URL(req.url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', {status: 405, headers: {Allow: 'GET, HEAD'}});
  let name = url.pathname.replace(/^\\/+/, '') || 'index.html';
  if (name === 'privacy' || name === 'terms') return Response.redirect(url.origin + '/' + name + '.html', 301);
  const f = FILES[name];
  if (!f) return new Response('Not found', {status: 404, headers: {...HEAD, 'Content-Type': 'text/plain'}});
  const body = cache[name] || (cache[name] = bytes(f.b64)), fresh = /\\.(html|js|json)$/.test(name);
  return new Response(req.method === 'HEAD' ? null : body, {headers: {...HEAD, 'Content-Type': f.type, 'Cache-Control': fresh ? 'no-cache' : 'public, max-age=86400'}});
} };
`);
console.log('staged worker.mjs', Math.round(fs.statSync(path.join(out, 'worker.mjs')).size / 1024) + ' KB');
