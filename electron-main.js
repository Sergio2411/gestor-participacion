import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import fs from 'fs';

// Setup file logger
const logPath = path.join(app.getPath('userData'), 'app.log');
const logStream = fs.createWriteStream(logPath, { flags: 'a' });

const originalLog = console.log;
const originalError = console.error;

console.log = (...args) => {
  const msg = args.join(' ');
  logStream.write(`[${new Date().toISOString()}] [INFO] ${msg}\n`);
  originalLog(...args);
};

console.error = (...args) => {
  const msg = args.join(' ');
  logStream.write(`[${new Date().toISOString()}] [ERROR] ${msg}\n`);
  originalError(...args);
};

console.log('--- Iniciando aplicación ---');
console.log(`Log file location: ${logPath}`);

// Set environment variable for the server to know where to store config
process.env.USER_DATA_PATH = app.getPath('userData');
process.env.NODE_ENV = 'production'; 
console.log(`USER_DATA_PATH set to: ${process.env.USER_DATA_PATH}`);
console.log(`NODE_ENV set to: ${process.env.NODE_ENV}`);

// Import the server dynamically so it runs AFTER env vars are set
let serverPortPromise = import('./dist-server/index.cjs').then((module) => {
  console.log('Servidor interno importado correctamente.');
  return module.serverReady;
}).catch(err => {
  console.error(`Error al importar el servidor interno: ${err.stack || err}`);
  return null;
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    title: "Gestor de Participación",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  
  win.setMenuBarVisibility(false);

  // Load the Express server URL once the dynamic port is ready
  serverPortPromise.then((port) => {
    if (port) {
      console.log(`Cargando URL de frontend: http://localhost:${port}`);
      win.loadURL(`http://localhost:${port}`);
    } else {
      console.error("No se pudo obtener el puerto del servidor local.");
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
