// Builds cloudflare/site/worker.mjs: a Worker that holds the website's files and serves them (no other code runs).
// The files are packed into the script, so publishing is one upload. Only these files are served: no README,
// desktop code or tests.
import fs from 'node:fs'; import path from 'node:path'; import {fileURLToPath} from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'cloudflare/site');
const FILES = {'index.html': 'text/html; charset=utf-8', 'privacy.html': 'text/html; charset=utf-8', 'terms.html': 'text/html; charset=utf-8',
  'manifest.json': 'application/manifest+json', 'sw.js': 'text/javascript; charset=utf-8', 'icon.svg': 'image/svg+xml',
  'icon-192.png': 'image/png', 'icon-512.png': 'image/png', 'icon-maskable.png': 'image/png', 'fonts/outfit-latin-400-normal.woff2': 'font/woff2', 'fonts/outfit-latin-500-normal.woff2': 'font/woff2', 'fonts/outfit-latin-600-normal.woff2': 'font/woff2', 'fonts/outfit-latin-700-normal.woff2': 'font/woff2'};
const packed = Object.fromEntries(Object.entries(FILES).map(([f, type]) => [f, {type, b64: fs.readFileSync(path.join(root, f)).toString('base64')}]));
fs.rmSync(out, {recursive: true, force: true}); fs.mkdirSync(out, {recursive: true});
fs.writeFileSync(path.join(out, 'worker.mjs'), `// Made by tools/stage-site.mjs from the repository's files. Do not edit.
const FILES = ${JSON.stringify(packed)};
const STORE = 'https://github.com/TheCrowBro/BudgetApp/releases/latest/download/';
const OCR = 'https://raw.githubusercontent.com/TheCrowBro/BudgetApp/main/ocr/';
const bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0)), cache = {};
const HEAD = {'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'camera=(self), geolocation=(), microphone=()'};
export default { fetch(req) {
  const url = new URL(req.url);
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response('Method not allowed', {status: 405, headers: {Allow: 'GET, HEAD'}});
  let name = url.pathname.replace(/^\\/+/, '') || 'index.html';
  // Downloads: /download/windows, /download/mac, and the files the Windows app's updater asks for. The files are kept
  // with the builds; this address fetches them, so people's devices only ever talk to budgie.crowmade.app.
  if (name.startsWith('download/')) {
    const file = {windows: 'Budgie-Budget-Setup.exe', mac: 'Budgie-Budget.dmg'}[name.slice(9)] || name.slice(9);
    if (!/^(?:Budgie-Budget[\\w.-]*\\.(?:exe|dmg|blockmap|zip)|latest(?:-mac)?\\.yml)$/.test(file)) return new Response('Not found', {status: 404});
    // Never keep a missing file at the edge: a build replaces the files for a minute or two while it publishes.
    return fetch(STORE + file, {redirect: 'follow', cf: /\\.yml$/.test(file) ? {cacheTtl: 0, cacheEverything: false} : {cacheTtlByStatus: {'200-299': 3600, '404': 0, '500-599': 0}}}).then(r => {
      if (!r.ok) return new Response('Not found', {status: 404});
      const h = new Headers({...HEAD, 'Content-Type': /\\.yml$/.test(file) ? 'text/yaml; charset=utf-8' : 'application/octet-stream', 'Cache-Control': /\\.yml$/.test(file) ? 'no-cache' : 'public, max-age=3600'});
      if (r.headers.get('content-length')) h.set('Content-Length', r.headers.get('content-length'));
      if (/\\.(exe|dmg)$/.test(file)) h.set('Content-Disposition', 'attachment; filename="' + file + '"');
      return new Response(req.method === 'HEAD' ? null : r.body, {headers: h});
    });
  }
  // The photo reader (Tesseract, about 7 MB) is too big to keep in this worker: it's fetched from the app's source on first use.
  if (name.startsWith('ocr/')) {
    const file = name.slice(4);
    if (!/^(?:tesseract\\.min\\.js|worker\\.min\\.js|tesseract-core(?:-simd|-relaxedsimd)?-lstm\\.wasm\\.js|eng\\.traineddata\\.gz|LICENSE-tesseract\\.txt)$/.test(file)) return new Response('Not found', {status: 404});
    return fetch(OCR + file, {cf: {cacheTtlByStatus: {'200-299': 2592000, '404': 0, '500-599': 0}, cacheEverything: true}}).then(r => {
      if (!r.ok) return new Response('Not found', {status: 404});
      const h = new Headers({...HEAD, 'Content-Type': /\\.js$/.test(file) ? 'text/javascript; charset=utf-8' : /\\.txt$/.test(file) ? 'text/plain; charset=utf-8' : 'application/octet-stream', 'Cache-Control': 'public, max-age=2592000'});
      return new Response(req.method === 'HEAD' ? null : r.body, {headers: h});
    });
  }
  if (name === 'privacy' || name === 'terms') return Response.redirect(url.origin + '/' + name + '.html', 301);
  const f = FILES[name];
  if (!f) return new Response('Not found', {status: 404, headers: {...HEAD, 'Content-Type': 'text/plain'}});
  const body = cache[name] || (cache[name] = bytes(f.b64)), fresh = /\\.(html|js|json)$/.test(name);
  return new Response(req.method === 'HEAD' ? null : body, {headers: {...HEAD, 'Content-Type': f.type, 'Cache-Control': fresh ? 'no-cache, no-transform' : 'public, max-age=86400, no-transform'}});
} };
`);
console.log('staged worker.mjs', Math.round(fs.statSync(path.join(out, 'worker.mjs')).size / 1024) + ' KB');
