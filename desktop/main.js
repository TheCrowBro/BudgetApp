// Family Budget for Windows and Mac: the same web app (index.html) in its own window.
// The app is served from a private app:// address, so it gets its own saved data and never touches the network.
'use strict';
const { app, BrowserWindow, Menu, protocol, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'app://budget';
const FILES = new Set(["index.html", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable.png"]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const GUIDE = 'https://crowmade.app/budget/';

// "standard" and "secure" give the page a fixed origin (where its data is kept) and the file-picker features used for sync.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
app.setAppUserModelId('app.crowmade.budget');
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
const isOurs = url => { try { return new URL(url).origin === ORIGIN; } catch { return false; } };
const openOut = url => { try { if (new URL(url).protocol === 'https:') shell.openExternal(url).catch(() => {}); } catch { /* not a link */ } };

function serve(req) {
  const u = new URL(req.url);
  let name = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
  if (u.host !== 'budget' || !FILES.has(name)) return new Response('Not found', { status: 404 });
  const body = fs.readFileSync(path.join(ROOT, name));
  return new Response(body, { headers: { 'Content-Type': TYPES[path.extname(name)] || 'application/octet-stream', 'Cache-Control': 'no-store' } });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 500, show: false, backgroundColor: '#f4f6f8', title: 'Family Budget',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: true },
  });
  win.once('ready-to-show', () => win.show());
  // Links to websites open in the normal web browser; the window itself never leaves the app.
  win.webContents.setWindowOpenHandler(({ url }) => { openOut(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!isOurs(url)) { e.preventDefault(); openOut(url); } });
  win.loadURL(ORIGIN + '/index.html' + (process.env.BUDGET_HASH || ''));
  win.on('closed', () => { win = null; });
}

function menu() {
  const mac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(mac ? [{ role: 'appMenu' }] : []),
    { label: 'File', submenu: [mac ? { role: 'close' } : { role: 'quit', label: 'Exit' }] },
    { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { type: 'separator' }, { role: 'resetZoom' }, { role: 'zoomIn' }, { role: 'zoomOut' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' },
    { role: 'help', submenu: [{ label: 'Family Budget website', click: () => openOut(GUIDE) }, { label: `Version ${app.getVersion()}`, enabled: false }] },
  ]));
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', serve);
  const ses = session.defaultSession;
  // The app needs only file access (to the shared budget file the person picks) and the clipboard. Nothing else.
  const allowed = new Set(['fileSystem', 'clipboard-sanitized-write']);
  ses.setPermissionRequestHandler((wc, perm, cb, details) => cb(allowed.has(perm) && isOurs(details.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, perm, origin) => allowed.has(perm) && (origin || '').startsWith(ORIGIN));
  // No network: the page itself blocks outside connections, and so does the app.
  ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(app|devtools|blob|data|chrome-extension):/.test(d.url) }));
  menu();
  createWindow();
  if (app.isPackaged && process.platform === 'win32') require('./updater.js').check();
  app.on('activate', () => { if (!win) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
