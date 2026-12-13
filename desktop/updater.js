// Windows: checks budgie.crowmade.app for a newer Budgie Budget and installs it the next time the app closes.
// (Mac apps must be signed by Apple to update themselves; on a Mac, download the new version from the website.)
'use strict';
exports.check = () => {
  try {
    const { autoUpdater } = require('electron-updater');
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.checkForUpdatesAndNotify().catch(() => {});
  } catch { /* offline or not installed: try again next start */ }
};
