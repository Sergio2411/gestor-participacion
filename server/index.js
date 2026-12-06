import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import os from 'os';
import { tunnelmole } from 'tunnelmole';

const currentFilename = typeof __filename !== 'undefined' ? __filename : fileURLToPath(import.meta.url);
const currentDirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(currentFilename);

const app = express();
app.use(cors());
app.use(express.json());

let currentPort = null;

// Determinar la ruta de configuración para evitar problemas de permisos
const userDataPath = process.env.USER_DATA_PATH || currentDirname;
const configPath = path.join(userDataPath, 'config.json');

// Helper to read config
function readConfig() {
  try {
    if (!fs.existsSync(configPath)) {
      return { endpoints: [] };
    }
    const data = fs.readFileSync(configPath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading config:', err);
    return { endpoints: [] };
  }
}

// Helper to write config
function writeConfig(data) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing config:', err);
  }
}

// GET all endpoints
app.get('/api/endpoints', (req, res) => {
  const config = readConfig();
  res.json(config.endpoints);
});

// POST add new endpoint
app.post('/api/endpoints', (req, res) => {
  const { name, url } = req.body;
  if (!name || !url) return res.status(400).json({ error: 'Name and URL are required' });
  
  const config = readConfig();
  const newEndpoint = {
    id: Date.now().toString(),
    name,
    url
  };
  config.endpoints.push(newEndpoint);
  writeConfig(config);
  res.json(newEndpoint);
});

// DELETE endpoint
app.delete('/api/endpoints/:id', (req, res) => {
  const { id } = req.params;
  const config = readConfig();
  config.endpoints = config.endpoints.filter(ep => ep.id !== id);
  writeConfig(config);
  res.json({ success: true });
});

// GET proxy data from Google
app.get('/api/sheets', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching from Google:', error);
    res.status(500).json({ error: 'Error fetching data' });
  }
});

// POST proxy mark participation
app.post('/api/mark', async (req, res) => {
  const { url, payload } = req.body;
  if (!url || !payload) return res.status(400).json({ error: 'URL and payload are required' });
  
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });
    const data = await response.json();
    console.log(`[Google POST Response for ${payload.sheetName}]:`, data);
    res.json(data);
  } catch (error) {
    console.error('Error posting to Google:', error);
    res.status(500).json({ error: 'Error posting data' });
  }
});

// GET network info (Local IP and Localtunnel URL)
function getLocalIp() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return '127.0.0.1';
}

let activeTunnelUrl = null;

app.get('/api/network', async (req, res) => {
  const localIp = getLocalIp();
  
  if (!activeTunnelUrl && currentPort) {
    try {
      activeTunnelUrl = await tunnelmole({ port: currentPort });
    } catch (err) {
      console.error('Error starting tunnelmole:', err);
    }
  }
  
  res.json({
    localIp,
    port: currentPort,
    tunnelUrl: activeTunnelUrl
  });
});

// Servir frontend compilado en producción (Electron)
if (process.env.NODE_ENV === 'production') {
  // Construir la ruta correcta a la carpeta dist desde donde se encuentre el script
  const distPath = path.join(currentDirname, '../dist');
  console.log(`Configurando rutas estáticas apuntando a: ${distPath}`);
  console.log(`¿Existe distPath?: ${fs.existsSync(distPath)}`);
  
  app.use((req, res, next) => {
    console.log(`[Express] Petición entrante: ${req.method} ${req.url}`);
    next();
  });

  app.use(express.static(distPath));
  
  app.get(/^.*$/, (req, res) => {
    const indexPath = path.join(distPath, 'index.html');
    console.log(`[Express] Resolviendo fallback hacia: ${indexPath}`);
    if (fs.existsSync(indexPath)) {
      res.sendFile(indexPath);
    } else {
      res.status(500).send(`Error: No se encontró index.html en ${indexPath}`);
    }
  });
}

export const serverReady = new Promise((resolve, reject) => {
  const PORT = process.env.NODE_ENV === 'production' ? 0 : (process.env.PORT || 3001);
  const server = app.listen(PORT, () => {
    currentPort = server.address().port;
    console.log(`Local server running on port ${currentPort}`);
    resolve(currentPort);
  });
  server.on('error', reject);
});
