// Budgie Budget for Windows and Mac: the same web app (index.html) in its own window.
// The app is served from a private app:// address, so it gets its own saved data and never touches the network.
'use strict';
const { app, BrowserWindow, Menu, dialog, ipcMain, protocol, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const ORIGIN = 'app://budget';
const FILES = new Set(["ocr/tesseract.min.js", "ocr/worker.min.js", "ocr/tesseract-core-simd-lstm.wasm.js", "ocr/tesseract-core-relaxedsimd-lstm.wasm.js", "ocr/tesseract-core-lstm.wasm.js", "ocr/eng.traineddata.gz", "index.html", "manifest.json", "icon.svg", "icon-192.png", "icon-512.png", "icon-maskable.png", "fonts/outfit-latin-400-normal.woff2", "fonts/outfit-latin-500-normal.woff2", "fonts/outfit-latin-600-normal.woff2", "fonts/outfit-latin-700-normal.woff2"]);
const TYPES = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.js': 'text/javascript', '.gz': 'application/octet-stream' };
const GUIDE = 'https://crowmade.app/budget/';

// "standard" and "secure" give the page a fixed origin (where its data is kept) and the file-picker features used for sync.
protocol.registerSchemesAsPrivileged([{ scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }]);
// The app was called "Family Budget" until 1.7.0. Keep its data folder (the budget kept in the app and the linked file)
// under the old name, so the rename loses nothing.
if (!app.commandLine.hasSwitch('user-data-dir')) app.setPath('userData', path.join(app.getPath('appData'), 'Family Budget'));
app.setAppUserModelId('app.crowmade.budget');
if (!app.requestSingleInstanceLock()) app.quit();

let win = null;
// (Node gives custom schemes no origin, so compare scheme and host)
const isOurs = url => { try { const u = new URL(url); return u.protocol === 'app:' && u.host === 'budget'; } catch { return false; } };
const openOut = url => { try { if (['https:', 'mailto:'].includes(new URL(url).protocol)) shell.openExternal(url).catch(() => {}); } catch { /* not a link */ } };

function serve(req) {
  const u = new URL(req.url);
  let name = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
  if (u.host !== 'budget' || !FILES.has(name)) return new Response('Not found', { status: 404 });
  const body = fs.readFileSync(path.join(ROOT, name));
  return new Response(body, { headers: { 'Content-Type': TYPES[path.extname(name)] || 'application/octet-stream', 'Cache-Control': 'no-store' } });
}

/* ---------- the budget file (a file on this computer, or in a Google Drive folder) ---------- */
// Its path is remembered in the app's settings, so the app opens it every time without asking.
const SETTINGS = () => path.join(app.getPath('userData'), 'budget-file.json');
let file = null; // {path, name, kind}
let lastWritten = '';
function loadSettings() { try { const f = JSON.parse(fs.readFileSync(SETTINGS(), 'utf8')); if (f && f.path) file = { path: f.path, name: path.basename(f.path), kind: f.kind === 'drive' ? 'drive' : 'local' }; } catch { file = null; } }
function saveSettings() { fs.mkdirSync(path.dirname(SETTINGS()), { recursive: true }); fs.writeFileSync(SETTINGS(), JSON.stringify(file ? { path: file.path, kind: file.kind } : {})); }
function watch() {
  fs.unwatchFile(watch.p || ''); watch.p = file && file.path; if (!watch.p) return;
  // Polling, because it also notices changes Google Drive for desktop makes to a synced file
  fs.watchFile(watch.p, { interval: 2000 }, (cur, prev) => {
    if (cur.mtimeMs === prev.mtimeMs || !win) return;
    try { if (fs.readFileSync(watch.p, 'utf8') === lastWritten) return; } catch { return; }
    win.webContents.send('file:changed');
  });
}
const fromApp = e => isOurs(e.senderFrame && e.senderFrame.url);
ipcMain.handle('file:info', e => (fromApp(e) && file ? { ...file, exists: fs.existsSync(file.path) } : null));
ipcMain.handle('file:pick', async (e, create, kind) => {
  if (!fromApp(e)) return null;
  const dir = path.join(app.getPath('documents'), 'Family Budget');
  const filters = [{ name: 'Budgie Budget data', extensions: ['json'] }];
  let p = process.env.BUDGET_TEST_FILE; // automated tests only: skips the dialog
  if (p) { /* test */ } else if (create) {
    if (kind !== 'drive') fs.mkdirSync(dir, { recursive: true });
    const r = await dialog.showSaveDialog(win, { title: 'Save your budget file', defaultPath: kind === 'drive' ? 'family-budget.json' : path.join(dir, 'family-budget.json'), filters });
    if (r.canceled || !r.filePath) return null; p = r.filePath;
  } else {
    const r = await dialog.showOpenDialog(win, { title: 'Choose your budget file', defaultPath: kind === 'drive' ? undefined : dir, filters, properties: ['openFile'] });
    if (r.canceled || !r.filePaths[0]) return null; p = r.filePaths[0];
  }
  file = { path: p, name: path.basename(p), kind: kind === 'drive' ? 'drive' : 'local' }; saveSettings(); watch();
  return file;
});
ipcMain.handle('file:read', e => { if (!fromApp(e) || !file) return ''; try { return fs.readFileSync(file.path, 'utf8'); } catch (err) { if (err.code === 'ENOENT') return ''; throw err; } });
ipcMain.handle('file:write', (e, text) => {
  if (!fromApp(e) || !file) return false;
  // Write beside it, then swap in, so a crash never leaves half a file
  const tmp = file.path + '.saving'; fs.writeFileSync(tmp, text); lastWritten = text;
  try { fs.renameSync(tmp, file.path); } catch { fs.copyFileSync(tmp, file.path); fs.rmSync(tmp, { force: true }); }
  return true;
});
ipcMain.handle('file:forget', e => { if (!fromApp(e)) return false; file = null; saveSettings(); watch(); return true; });

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 500, show: false, backgroundColor: '#f4f6f8', title: 'Budgie Budget',
    icon: path.join(__dirname, 'build', 'icon.png'),
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: true, preload: path.join(__dirname, 'preload.js') },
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
    { role: 'help', submenu: [{ label: 'Budgie Budget website', click: () => openOut(GUIDE) }, { label: `Version ${app.getVersion()}`, enabled: false }] },
  ]));
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  protocol.handle('app', serve);
  const ses = session.defaultSession;
  // The app needs only file access (to the shared budget file the person picks) and the clipboard. Nothing else.
  const allowed = new Set(['fileSystem', 'clipboard-sanitized-write', 'notifications']);
  ses.setPermissionRequestHandler((wc, perm, cb, details) => cb(allowed.has(perm) && isOurs(details.requestingUrl || wc.getURL())));
  ses.setPermissionCheckHandler((wc, perm, origin) => allowed.has(perm) && (origin || '').startsWith(ORIGIN));
  // No network: the page itself blocks outside connections, and so does the app.
  ses.webRequest.onBeforeRequest((d, cb) => cb({ cancel: !/^(app|devtools|blob|data|chrome-extension):/.test(d.url) }));
  menu();
  loadSettings(); watch();
  createWindow();
  if (app.isPackaged && process.platform === 'win32') require('./updater.js').check();
  app.on('activate', () => { if (!win) createWindow(); });
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
