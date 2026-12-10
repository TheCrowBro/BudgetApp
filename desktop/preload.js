// Gives the page one small, fixed set of file actions: only for the budget file the person picked.
'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('budgetFile', {
  info: () => ipcRenderer.invoke('file:info'),
  pick: (create, kind) => ipcRenderer.invoke('file:pick', !!create, kind === 'drive' ? 'drive' : 'local'),
  read: () => ipcRenderer.invoke('file:read'),
  write: text => ipcRenderer.invoke('file:write', String(text)),
  forget: () => ipcRenderer.invoke('file:forget'),
  onChange: fn => { ipcRenderer.removeAllListeners('file:changed'); ipcRenderer.on('file:changed', () => fn()); },
});
