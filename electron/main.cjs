const { app, BrowserWindow, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const logFile = path.join(__dirname, '..', 'electron-debug.log');

const log = (message) => {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    fs.appendFileSync(logFile, line);
  } catch {}
};

process.on('uncaughtException', (error) => {
  log(`uncaughtException: ${error.stack || error.message}`);
});

process.on('unhandledRejection', (error) => {
  log(`unhandledRejection: ${error && error.stack ? error.stack : String(error)}`);
});

const createWindow = () => {
  log('createWindow');
  const win = new BrowserWindow({
    width: 1500,
    height: 960,
    minWidth: 1200,
    minHeight: 760,
    autoHideMenuBar: true,
    backgroundColor: '#f3f4f6',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    log(`openExternal: ${url}`);
    shell.openExternal(url);
    return { action: 'deny' };
  });

  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL) => {
    log(`did-fail-load: code=${errorCode} desc=${errorDescription} url=${validatedURL}`);
  });

  win.webContents.on('render-process-gone', (_event, details) => {
    log(`render-process-gone: reason=${details.reason} exitCode=${details.exitCode}`);
  });

  win.webContents.on('did-finish-load', () => {
    log('did-finish-load');
  });

  const indexPath = path.join(__dirname, '..', 'dist', 'index.html');
  log(`loadFile: ${indexPath}`);
  win.loadFile(indexPath).catch((error) => {
    log(`loadFile-error: ${error.stack || error.message}`);
  });
};

app.whenReady().then(() => {
  log('app.whenReady');
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  log('window-all-closed');
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
