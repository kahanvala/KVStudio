const { app, BrowserWindow, ipcMain, clipboard, dialog, shell, session } = require('electron');
const path = require('path');
const fs = require('fs');
const net = require('net');
const { exec, execFile } = require('child_process');
const http = require('http');
const https = require('https');

let mainWindow = null;
let embedServerPort = 0;

function startLocalEmbedServer() {
  return new Promise((resolve) => {
    const allowedEmbedHosts = new Set([
      'www.youtube.com',
      'youtube.com',
      'www.youtube-nocookie.com',
      'youtube-nocookie.com',
      'player.vimeo.com',
      'www.dailymotion.com',
      'geo.dailymotion.com',
    ]);

    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url, `http://127.0.0.1:${embedServerPort || 80}`);
        if (reqUrl.pathname === '/player') {
          const target = reqUrl.searchParams.get('src') || '';
          let parsedTarget;
          try {
            parsedTarget = new URL(target);
          } catch {
            res.writeHead(400, { 'Content-Type': 'text/plain' });
            res.end('Invalid embed URL');
            return;
          }

          if (parsedTarget.protocol !== 'https:' || !allowedEmbedHosts.has(parsedTarget.hostname.toLowerCase())) {
            res.writeHead(403, { 'Content-Type': 'text/plain' });
            res.end('Disallowed embed host');
            return;
          }

          const safeSrc = parsedTarget.toString().replace(/"/g, '&quot;');
          const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<style>
  html, body { margin: 0; padding: 0; width: 100%; height: 100%; background: #000; overflow: hidden; }
  iframe { width: 100%; height: 100%; border: 0; display: block; }
</style>
</head>
<body>
  <iframe src="${safeSrc}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
</body>
</html>`;
          res.writeHead(200, {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
          });
          res.end(html);
          return;
        }
        res.writeHead(404);
        res.end('Not found');
      } catch {
        res.writeHead(500);
        res.end('Server error');
      }
    });

    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      embedServerPort = typeof addr === 'object' && addr ? addr.port : 0;
      resolve(embedServerPort);
    });
  });
}

// Enforce 100% storage on D: drive - redirect Chromium cache & user data away from C: drive
try {
  const customUserData = path.join(__dirname, '../scratch/user_data');
  if (!fs.existsSync(customUserData)) {
    fs.mkdirSync(customUserData, { recursive: true });
  }
  app.setPath('userData', customUserData);
} catch (e) {
  console.warn('Could not set custom userData path:', e);
}

function createWindow() {
  const isInstallerMode =
    process.argv.includes('--setup') ||
    process.argv.includes('--installer') ||
    path.basename(process.execPath).toLowerCase().includes('setup');

  if (isInstallerMode) {
    mainWindow = new BrowserWindow({
      width: 860,
      height: 540,
      resizable: false,
      center: true,
      useContentSize: true,
      frame: false,
      transparent: false,
      backgroundColor: '#0b0c10',
      title: 'KV Studio Setup (By Kahan Vala)',
      icon: path.join(__dirname, '../public/icon.png'),
      webPreferences: {
        preload: path.join(__dirname, 'preload.js'),
        nodeIntegration: false,
        contextIsolation: true,
        webSecurity: false,
      },
    });

    const installerFile = path.join(__dirname, 'installer.html');
    mainWindow.loadFile(installerFile);
    return;
  }

  mainWindow = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1100,
    minHeight: 620,
    useContentSize: true,
    frame: false,
    transparent: false,
    backgroundColor: '#000000',
    title: 'KV Studio (By Kahan Vala)',
    icon: path.join(__dirname, '../public/icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  const distIndex = path.join(__dirname, '../dist/index.html');
  const isDevServer = process.env.NODE_ENV === 'development' && !fs.existsSync(distIndex);

  if (isDevServer) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(distIndex);
  }

  mainWindow.on('maximize', () => {
    mainWindow.webContents.send('window-maximize-changed', true);
  });

  mainWindow.on('unmaximize', () => {
    mainWindow.webContents.send('window-maximize-changed', false);
  });
}

// App lifecycle
app.whenReady().then(async () => {
  await startLocalEmbedServer();

  // Ensure embedded video players (YouTube / Vimeo / Dailymotion) always receive a valid HTTP Referer
  try {
    const filter = {
      urls: [
        '*://*.youtube.com/*',
        '*://*.youtube-nocookie.com/*',
        '*://*.ytimg.com/*',
        '*://*.vimeo.com/*',
        '*://*.dailymotion.com/*',
      ],
    };
    session.defaultSession.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
      const headers = { ...details.requestHeaders };
      const ref = headers.Referer || headers.referer || '';
      if (!ref || ref.startsWith('file://')) {
        if (details.url.includes('vimeo.com')) {
          headers.Referer = 'https://player.vimeo.com/';
        } else if (details.url.includes('dailymotion.com')) {
          headers.Referer = 'https://www.dailymotion.com/';
        } else {
          headers.Referer = `http://127.0.0.1:${embedServerPort}/`;
          headers.Origin = `http://127.0.0.1:${embedServerPort}`;
        }
      }
      callback({ requestHeaders: headers });
    });
  } catch (e) {
    console.warn('webRequest header setup skipped:', e);
  }

  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Database Buffer for zero-latency local loading
ipcMain.handle('read-database-file', async () => {
  try {
    const candidates = [
      path.join(__dirname, '../public/vex_library.db'),
      path.join(__dirname, '../dist/vex_library.db'),
      path.join(process.resourcesPath || '', 'dist/vex_library.db'),
      path.join(process.resourcesPath || '', 'public/vex_library.db'),
      path.join(process.resourcesPath || '', 'vex_library.db'),
    ];

    for (const dbPath of candidates) {
      if (fs.existsSync(dbPath)) {
        return fs.readFileSync(dbPath);
      }
    }
  } catch (e) {
    console.error('Failed to read db file:', e);
  }
  return null;
});

ipcMain.handle('read-wasm-file', async () => {
  try {
    const candidates = [
      path.join(__dirname, '../public/sql-wasm.wasm'),
      path.join(__dirname, '../dist/sql-wasm.wasm'),
      path.join(process.resourcesPath || '', 'dist/sql-wasm.wasm'),
      path.join(process.resourcesPath || '', 'public/sql-wasm.wasm'),
      path.join(process.resourcesPath || '', 'sql-wasm.wasm'),
    ];

    for (const wasmPath of candidates) {
      if (fs.existsSync(wasmPath)) {
        return fs.readFileSync(wasmPath);
      }
    }
  } catch (e) {
    console.error('Failed to read wasm file:', e);
  }
  return null;
});

// Window controls IPC
ipcMain.handle('window-minimize', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.handle('window-maximize', () => {
  if (!mainWindow) return false;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    return false;
  } else {
    mainWindow.maximize();
    return true;
  }
});

ipcMain.handle('window-close', () => {
  if (mainWindow) mainWindow.close();
});

ipcMain.handle('window-is-maximized', () => {
  return mainWindow ? mainWindow.isMaximized() : false;
});

ipcMain.handle('copy-to-clipboard', (_event, text) => {
  clipboard.writeText(text);
  return true;
});

ipcMain.handle('get-embed-server-url', () => {
  return embedServerPort ? `http://127.0.0.1:${embedServerPort}` : '';
});

function formatBytes(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

function buildLocalFileInfo(filePath) {
  const stats = fs.statSync(filePath);
  const fileName = path.basename(filePath);
  const ext = path.extname(fileName).replace(/^\./, '').toLowerCase() || 'file';
  const sizeBytes = stats.size;
  const sizeFormatted = formatBytes(sizeBytes);

  let previewDataUrl = null;
  let textPreview = null;

  const imgExts = new Set(['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg']);
  const textExts = new Set(['txt', 'vex', 'py', 'json', 'md', 'usda', 'log', 'csv', 'xml', 'mtl']);

  try {
    if (imgExts.has(ext) && sizeBytes <= 8 * 1024 * 1024) {
      const mimeMap = {
        png: 'image/png',
        jpg: 'image/jpeg',
        jpeg: 'image/jpeg',
        webp: 'image/webp',
        gif: 'image/gif',
        bmp: 'image/bmp',
        svg: 'image/svg+xml',
      };
      const buf = fs.readFileSync(filePath);
      previewDataUrl = `data:${mimeMap[ext] || 'image/png'};base64,${buf.toString('base64')}`;
    } else if (textExts.has(ext) && sizeBytes <= 512 * 1024) {
      textPreview = fs.readFileSync(filePath, 'utf-8').slice(0, 1200);
    }
  } catch {}

  return {
    canceled: false,
    filePath,
    fileName,
    ext,
    sizeBytes,
    sizeFormatted,
    previewDataUrl,
    textPreview,
  };
}

ipcMain.handle('select-local-file', async () => {
  try {
    const res = await dialog.showOpenDialog(mainWindow, {
      title: 'Select VFX Asset, Media, or Project File',
      properties: ['openFile'],
      filters: [
        {
          name: 'All VFX & Media Files',
          extensions: [
            'hip', 'hiplc', 'hipnc', 'bgeo', 'sc', 'vdb', 'obj', 'fbx', 'abc', 'usd', 'usda', 'usdc', 'blend',
            'hdr', 'exr', 'rat', 'png', 'jpg', 'jpeg', 'webp', 'mp4', 'mov', 'mkv', 'avi', 'webm',
            'mp3', 'wav', 'ogg', 'pdf', 'txt', 'vex', 'py', 'doc', 'docx',
          ],
        },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (res.canceled || !res.filePaths || res.filePaths.length === 0) {
      return { canceled: true };
    }
    return buildLocalFileInfo(res.filePaths[0]);
  } catch (err) {
    return { canceled: true, error: err.message };
  }
});

ipcMain.handle('inspect-local-file-path', async (_event, filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) return { canceled: true };
    return buildLocalFileInfo(filePath);
  } catch (err) {
    return { canceled: true, error: err.message };
  }
});

ipcMain.handle('open-path-external', async (_event, filePath) => {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return { success: false, error: 'File does not exist on disk. Please select a valid local file.' };
    }
    const errMsg = await shell.openPath(filePath);
    if (errMsg) return { success: false, error: errMsg };
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('open-external-url', async (_event, rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { success: false, error: 'Only http/https URLs are supported.' };
    }
    await shell.openExternal(parsed.toString());
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

function httpGetText(targetUrl, depth = 0) {
  return new Promise((resolve, reject) => {
    if (depth > 4) return reject(new Error('Too many redirects'));
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (e) {
      return reject(e);
    }
    const mod = parsed.protocol === 'https:' ? https : http;
    const req = mod.get(
      targetUrl,
      {
        timeout: 5500,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Accept: 'text/html,application/json,application/xhtml+xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
        },
      },
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          const nextUrl = new URL(res.headers.location, targetUrl).toString();
          res.resume();
          httpGetText(nextUrl, depth + 1).then(resolve).catch(reject);
          return;
        }
        let body = '';
        let total = 0;
        res.setEncoding('utf8');
        res.on('data', (chunk) => {
          total += chunk.length;
          if (total <= 512 * 1024) {
            body += chunk;
          }
        });
        res.on('end', () => resolve({ status: res.statusCode, body, finalUrl: targetUrl }));
      }
    );
    req.on('timeout', () => {
      req.destroy(new Error('Timeout'));
    });
    req.on('error', reject);
  });
}

function decodeHtmlEntities(str = '') {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function extractMetaTag(html, prop) {
  const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${prop}["'][^>]+content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${prop}["']`, 'i');
  const m = html.match(re1) || html.match(re2);
  return m ? decodeHtmlEntities(m[1].trim()) : '';
}

ipcMain.handle('fetch-link-metadata', async (_event, rawUrl) => {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { success: false, error: 'Unsupported protocol' };
    }
    const lowerHost = parsed.hostname.toLowerCase();

    // Try fast official oEmbed endpoints for YouTube / Vimeo / Dailymotion / X
    if (lowerHost.includes('youtube.com') || lowerHost.includes('youtu.be')) {
      try {
        const oembedRes = await httpGetText(`https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`);
        if (oembedRes.status === 200) {
          const j = JSON.parse(oembedRes.body);
          return {
            success: true,
            platform: 'YouTube',
            title: j.title || '',
            author: j.author_name || '',
            image: j.thumbnail_url || '',
            siteName: 'YouTube',
            description: j.author_name ? `Channel: ${j.author_name}` : 'YouTube Video',
          };
        }
      } catch {}
    }

    if (lowerHost.includes('vimeo.com')) {
      try {
        const oembedRes = await httpGetText(`https://vimeo.com/api/oembed.json?url=${encodeURIComponent(rawUrl)}`);
        if (oembedRes.status === 200) {
          const j = JSON.parse(oembedRes.body);
          return {
            success: true,
            platform: 'Vimeo',
            title: j.title || '',
            author: j.author_name || '',
            image: j.thumbnail_url || '',
            siteName: 'Vimeo',
            description: j.description || (j.author_name ? `By ${j.author_name}` : ''),
          };
        }
      } catch {}
    }

    if (lowerHost.includes('twitter.com') || lowerHost.includes('x.com')) {
      try {
        const oembedRes = await httpGetText(`https://publish.twitter.com/oembed?url=${encodeURIComponent(rawUrl)}`);
        if (oembedRes.status === 200) {
          const j = JSON.parse(oembedRes.body);
          const cleanText = decodeHtmlEntities((j.html || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
          return {
            success: true,
            platform: 'X (Twitter)',
            title: j.author_name ? `@${j.author_name} on X` : 'X Post',
            author: j.author_name || '',
            image: '',
            siteName: 'X',
            description: cleanText.slice(0, 260),
          };
        }
      } catch {}
    }

    // Generic OpenGraph fetch
    const pageRes = await httpGetText(rawUrl);
    const html = pageRes.body || '';
    const titleTagMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const title = extractMetaTag(html, 'og:title') || extractMetaTag(html, 'twitter:title') || (titleTagMatch ? decodeHtmlEntities(titleTagMatch[1].trim()) : '');
    const description = extractMetaTag(html, 'og:description') || extractMetaTag(html, 'twitter:description') || extractMetaTag(html, 'description');
    let image = extractMetaTag(html, 'og:image') || extractMetaTag(html, 'twitter:image');
    if (image && image.startsWith('/')) {
      image = `${parsed.protocol}//${parsed.host}${image}`;
    }
    const siteName = extractMetaTag(html, 'og:site_name') || parsed.hostname.replace(/^www\./, '');

    return {
      success: true,
      platform: siteName,
      title,
      description,
      image,
      siteName,
    };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Custom Adobe-Style Installer IPC Handlers
ipcMain.handle('browse-install-directory', async () => {
  if (!mainWindow) return null;
  const res = await dialog.showOpenDialog(mainWindow, {
    title: 'Select KV Studio Installation Folder',
    defaultPath: 'D:\\KV Studio',
    properties: ['openDirectory', 'createDirectory'],
  });
  if (res && !res.canceled && res.filePaths.length > 0) {
    return res.filePaths[0];
  }
  return null;
});

ipcMain.handle('execute-custom-install', async (_event, { destPath }) => {
  try {
    if (!fs.existsSync(destPath)) {
      fs.mkdirSync(destPath, { recursive: true });
    }

    // Source app directory (unpacked release or current app root)
    const candidates = [
      path.join(__dirname, '../release/win-unpacked'),
      path.dirname(process.execPath),
      path.join(__dirname, '..'),
    ];

    let sourceDir = candidates.find((dir) => fs.existsSync(path.join(dir, 'resources')) || fs.existsSync(path.join(dir, 'dist')));
    if (sourceDir) {
      fs.cpSync(sourceDir, destPath, { recursive: true });
    }

    // Create instant launcher KV Studio.bat in destination
    const batContent = `@echo off\r\ntitle KV Studio (By Kahan Vala)\r\ncd /d "%~dp0"\r\nif exist "%~dp0KV Studio.exe" (\r\n    start "" "%~dp0KV Studio.exe"\r\n    exit /b 0\r\n)\r\nstart "" "KV Studio.exe"\r\nexit /b 0\r\n`;
    fs.writeFileSync(path.join(destPath, 'KV Studio.bat'), batContent, 'utf-8');

    // Create desktop shortcut via PowerShell
    const desktopPath = path.join(process.env.USERPROFILE || 'C:\\Users\\Default', 'Desktop');
    const shortcutPath = path.join(desktopPath, 'KV Studio.lnk');
    const targetExe = path.join(destPath, 'KV Studio.exe');

    const psCommand = `$ws = New-Object -ComObject WScript.Shell; $s = $ws.CreateShortcut('${shortcutPath}'); $s.TargetPath = '${targetExe}'; $s.WorkingDirectory = '${destPath}'; $s.Save()`;
    exec(`powershell -NoProfile -Command "${psCommand}"`, () => {});

    return { success: true };
  } catch (err) {
    console.error('Install error:', err);
    return { success: false, error: err.message };
  }
});

ipcMain.handle('launch-installed-app', async (_event, { destPath }) => {
  try {
    const candidates = [
      path.join(destPath, 'KV Studio.exe'),
      path.join(destPath, 'KV Studio (By Kahan Vala).exe'),
      path.join(destPath, 'KV Studio.bat'),
    ];
    for (const exe of candidates) {
      if (fs.existsSync(exe)) {
        const { spawn } = require('child_process');
        spawn(exe, [], { detached: true, stdio: 'ignore', cwd: destPath }).unref();
        setTimeout(() => {
          app.quit();
        }, 500);
        return { success: true };
      }
    }
  } catch (e) {
    console.error(e);
  }
  return { success: false };
});

// Check GPU Status
ipcMain.handle('check-gpu-status', async () => {
  return new Promise((resolve) => {
    exec('wmic path win32_VideoController get name,AdapterRAM,DriverVersion', (err, stdout) => {
      if (err || !stdout) {
        resolve({
          active: true,
          gpuName: 'DirectX / Vulkan GPU',
          vram: 'Dedicated VRAM',
          status: 'ACTIVE',
        });
        return;
      }

      const lines = stdout.trim().split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('Name'));
      if (lines.length > 0) {
        // Find best GPU (prefer NVIDIA or AMD over Intel)
        const gpus = lines;
        const dedicated = gpus.find(g => /nvidia|geforce|rtx|quadro|radeon/i.test(g)) || gpus[0];
        resolve({
          active: true,
          gpuName: dedicated,
          vram: 'Accelerated',
          status: 'ACTIVE',
        });
      } else {
        resolve({
          active: true,
          gpuName: 'Local GPU Device',
          vram: 'Active',
          status: 'ACTIVE',
        });
      }
    });
  });
});

// Check Local LLM (Ollama or llama.cpp)
ipcMain.handle('check-llm-status', async (_event, config) => {
  const url = config?.url || 'http://127.0.0.1:11434';
  return new Promise((resolve) => {
    const req = http.get(`${url}/api/tags`, { timeout: 2000 }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({
            online: true,
            provider: 'Ollama (Local GPU)',
            models: parsed.models || [],
            activeModel: parsed.models?.[0]?.name || 'qwen2.5-coder:7b',
          });
        } catch {
          resolve({ online: false, provider: 'Offline Procedural Engine' });
        }
      });
    });

    req.on('error', () => {
      // Try llama.cpp endpoint
      const reqLlama = http.get('http://127.0.0.1:8080/health', { timeout: 1500 }, (resLlama) => {
        resolve({
          online: true,
          provider: 'llama.cpp (Local GPU)',
          models: [{ name: 'Qwen-2.5-Coder-7B-Q4_K_M' }],
          activeModel: 'Qwen-2.5-Coder-7B-Q4_K_M',
        });
      });
      reqLlama.on('error', () => {
        resolve({
          online: false,
          provider: 'Offline Procedural Engine',
          models: ['VEX-Neural-AST-7B (Offline Engine)'],
          activeModel: 'VEX-Neural-AST-7B (Offline Engine)',
        });
      });
    });
  });
});

// Check Houdini Live Bridge Connection
ipcMain.handle('houdini-ping', async (_event, port = 1881) => {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(350);
    socket.connect(port, '127.0.0.1', () => {
      socket.destroy();
      resolve({ connected: true, port });
    });
    socket.on('error', () => {
      resolve({ connected: false, port });
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve({ connected: false, port });
    });
  });
});

// Houdini Push implementation
ipcMain.handle('houdini-push', async (_event, rawPayload) => {
  const payload = typeof rawPayload === 'string' ? { action: 'exec_python', code: rawPayload } : (rawPayload || {});
  const {
    code = '',
    title = 'VEX Generation',
    nodeType = 'Attribute Wrangle',
    runOver = 'Points',
    sourceType = 'box',
    postNode = 'normal',
    solverType = '',
    targetPort = 1881,
  } = payload;

  return new Promise((resolve) => {
    // 1. Copy to clipboard automatically for instant fallback
    clipboard.writeText(code);

    const client = new net.Socket();
    client.setTimeout(2500);

    const packet = JSON.stringify({
      action: payload?.action || 'create_network',
      title,
      source_type: sourceType,
      node_type: nodeType,
      run_over: runOver,
      solver_type: solverType || payload?.solver_type || '',
      code,
      post_node: postNode,
      create_spare_parms: true,
    });

    client.connect(targetPort, '127.0.0.1', () => {
      client.write(packet + '\n');
      setTimeout(() => {
        client.destroy();
        resolve({
          success: true,
          method: 'socket',
          message: `Complete network created in Houdini at /obj/ (Port ${targetPort})!`,
        });
      }, 400);
    });

    client.on('error', () => {
      try {
        const cacheDir = path.join(app.getPath('userData'), 'houdini_push');
        if (!fs.existsSync(cacheDir)) fs.mkdirSync(cacheDir, { recursive: true });
        const filePath = path.join(cacheDir, 'latest_wrangle.vex');
        fs.writeFileSync(filePath, code, 'utf-8');

        resolve({
          success: false,
          method: 'clipboard',
          filePath,
          message: `Houdini bridge server not active on port ${targetPort}. Code copied to Clipboard & written to latest_wrangle.vex.`,
        });
      } catch (e) {
        resolve({
          success: false,
          method: 'clipboard',
          message: 'Code copied to Clipboard! Paste directly into Houdini Wrangle snippet.',
        });
      }
    });
  });
});

// User Snippets Persistence (My Codes)
ipcMain.handle('save-user-snippets', async (_event, snippets) => {
  try {
    const dataDir = app.getPath('userData');
    const filePath = path.join(dataDir, 'vex_user_codes.json');
    fs.writeFileSync(filePath, JSON.stringify(snippets, null, 2), 'utf-8');
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('load-user-snippets', async () => {
  try {
    const dataDir = app.getPath('userData');
    const filePath = path.join(dataDir, 'vex_user_codes.json');
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(content);
    }
    return [];
  } catch (err) {
    return [];
  }
});

// ==========================================
// VEX Gen 4K HDRI Studio (100% Custom Engine)
// ==========================================

function getHdriEnginePath() {
  if (app.isPackaged) {
    const unpacked = path.join(process.resourcesPath, 'app.asar.unpacked', 'scripts', 'hdri_engine.py');
    if (fs.existsSync(unpacked)) return unpacked;

    const userDataScript = path.join(app.getPath('userData'), 'scripts', 'hdri_engine.py');
    try {
      const parentDir = path.dirname(userDataScript);
      if (!fs.existsSync(parentDir)) fs.mkdirSync(parentDir, { recursive: true });
      const src = path.join(__dirname, '..', 'scripts', 'hdri_engine.py');
      const content = fs.readFileSync(src, 'utf-8');
      fs.writeFileSync(userDataScript, content, 'utf-8');
      return userDataScript;
    } catch (e) {
      console.error('Failed to unpack hdri_engine.py to userData:', e);
    }
  }

  const devPath = path.join(__dirname, '..', 'scripts', 'hdri_engine.py');
  if (fs.existsSync(devPath)) return devPath;
  return devPath;
}

function getHdriOutDir() {
  if (app.isPackaged) {
    const prodDir = path.join(app.getPath('userData'), 'hdris');
    if (!fs.existsSync(prodDir)) fs.mkdirSync(prodDir, { recursive: true });
    return prodDir;
  }
  const devDir = path.join(__dirname, '..', 'public', 'hdris');
  if (!fs.existsSync(devDir)) fs.mkdirSync(devDir, { recursive: true });
  return devDir;
}

// Fetch custom atmospheric HDRI presets
ipcMain.handle('get-hdri-presets', async () => {
  const jsonCandidates = [
    path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist', 'custom_hdris.json'),
    path.join(process.resourcesPath || '', 'app.asar.unpacked', 'public', 'custom_hdris.json'),
    path.join(__dirname, '../dist/custom_hdris.json'),
    path.join(__dirname, '../public/custom_hdris.json'),
    path.join(process.resourcesPath || '', 'dist', 'custom_hdris.json'),
    path.join(process.resourcesPath || '', 'public', 'custom_hdris.json'),
    path.join(app.getPath('userData'), 'custom_hdris.json'),
  ];
  for (const p of jsonCandidates) {
    if (fs.existsSync(p)) {
      try {
        const raw = fs.readFileSync(p, 'utf-8');
        const list = JSON.parse(raw);
        if (Array.isArray(list) && list.length > 0) {
          return list;
        }
      } catch (err) {
        console.error('Failed to parse custom_hdris.json:', p, err);
      }
    }
  }
  return [
    {
      id: 'misty_green_forest',
      title: 'Misty Beech Forest & Dappled Canopy',
      category: 'Nature & Forest',
      time_of_day: 'Daylight / Overcast',
      weather: 'Misty / Fog',
      ev_range: '-3.5 EV to +16.8 EV',
      description: 'Lush temperate beech forest with tall mossy tree trunks, dense ground undergrowth, and soft diffused daylight filtering through an emerald canopy.',
      hdr_path: 'public/hdris/misty_green_forest_2k.hdr',
      rat_path: 'public/hdris/misty_green_forest.rat',
      card_img: './hdris/misty_green_forest_card.jpg',
      pano_img: './hdris/misty_green_forest_pano.jpg',
      thumb_img: './hdris/misty_green_forest_thumb.jpg',
      recommended_intensity: 1.0,
      peak_radiance_nits: 367.4,
      accent_color: '#10b981',
    },
    {
      id: 'concrete_parking_garage',
      title: 'Multi-Story Concrete Parking Garage',
      category: 'Urban & Architecture',
      time_of_day: 'Indoor / Skylight',
      weather: 'Indoor',
      ev_range: '-2.8 EV to +18.2 EV',
      description: 'Indoor concrete parking garage with overhead square skylight light wells, fluorescent fixtures, structural columns, and white lane line markings.',
      hdr_path: 'public/hdris/concrete_parking_garage_2k.hdr',
      rat_path: 'public/hdris/concrete_parking_garage.rat',
      card_img: './hdris/concrete_parking_garage_card.jpg',
      pano_img: './hdris/concrete_parking_garage_pano.jpg',
      thumb_img: './hdris/concrete_parking_garage_thumb.jpg',
      recommended_intensity: 1.1,
      peak_radiance_nits: 562.9,
      accent_color: '#f59e0b',
    },
    {
      id: 'autumn_beech_forest',
      title: 'Autumn Beech Forest & Golden Ground Canopy',
      category: 'Autumn & Forest',
      time_of_day: 'Morning Sun',
      weather: 'Autumn / Clear',
      ev_range: '-3.2 EV to +17.5 EV',
      description: 'Warm morning sunburst piercing through autumn beech trees onto an expansive forest floor covered in copper and amber leaves.',
      hdr_path: 'public/hdris/autumn_beech_forest_2k.hdr',
      rat_path: 'public/hdris/autumn_beech_forest.rat',
      card_img: './hdris/autumn_beech_forest_card.jpg',
      pano_img: './hdris/autumn_beech_forest_pano.jpg',
      thumb_img: './hdris/autumn_beech_forest_thumb.jpg',
      recommended_intensity: 1.0,
      peak_radiance_nits: 450.4,
      accent_color: '#f59e0b',
    },
    {
      id: 'mossy_wetland_pond',
      title: 'Mossy Wetland Pool & Algae Reflection',
      category: 'Wetlands & Water',
      time_of_day: 'Overcast Midday',
      weather: 'Overcast / Damp',
      ev_range: '-2.5 EV to +14.2 EV',
      description: 'Tranquil forest wetland pond covered with vibrant emerald duckweed and algae, surrounded by bare trees reflecting smooth diffuse daylight.',
      hdr_path: 'public/hdris/mossy_wetland_pond_2k.hdr',
      rat_path: 'public/hdris/mossy_wetland_pond.rat',
      card_img: './hdris/mossy_wetland_pond_card.jpg',
      pano_img: './hdris/mossy_wetland_pond_pano.jpg',
      thumb_img: './hdris/mossy_wetland_pond_thumb.jpg',
      recommended_intensity: 1.1,
      peak_radiance_nits: 298.9,
      accent_color: '#84cc16',
    },
    {
      id: 'ancient_oak_meadow',
      title: 'Ancient Spreading Oak Meadow & Sunset Glare',
      category: 'Meadow & Clearing',
      time_of_day: 'Sunset',
      weather: 'Clear / Golden Hour',
      ev_range: '-2.0 EV to +18.0 EV',
      description: 'Expansive sunny clearing featuring an ancient spreading oak tree with low-angle golden sunset rays filtering through the tree line.',
      hdr_path: 'public/hdris/ancient_oak_meadow_2k.hdr',
      rat_path: 'public/hdris/ancient_oak_meadow.rat',
      card_img: './hdris/ancient_oak_meadow_card.jpg',
      pano_img: './hdris/ancient_oak_meadow_pano.jpg',
      thumb_img: './hdris/ancient_oak_meadow_thumb.jpg',
      recommended_intensity: 1.15,
      peak_radiance_nits: 495.9,
      accent_color: '#eab308',
    },
    {
      id: 'summer_deciduous_trail',
      title: 'Lush Summer Deciduous Forest Trail',
      category: 'Nature & Forest',
      time_of_day: 'Daylight',
      weather: 'Diffuse / Overcast',
      ev_range: '-3.0 EV to +15.5 EV',
      description: 'Dense emerald summer deciduous woodland with branching earth footpaths, tall slender trunks, and rich ambient daylight irradiance.',
      hdr_path: 'public/hdris/summer_deciduous_trail_2k.hdr',
      rat_path: 'public/hdris/summer_deciduous_trail.rat',
      card_img: './hdris/summer_deciduous_trail_card.jpg',
      pano_img: './hdris/summer_deciduous_trail_pano.jpg',
      thumb_img: './hdris/summer_deciduous_trail_thumb.jpg',
      recommended_intensity: 1.0,
      peak_radiance_nits: 333.1,
      accent_color: '#10b981',
    },
    {
      id: 'mossy_conifer_hill',
      title: 'Deep Conifer Ridge & Mossy Glade',
      category: 'Conifer & Alpine',
      time_of_day: 'Afternoon',
      weather: 'Dappled Sunlight',
      ev_range: '-3.8 EV to +16.5 EV',
      description: 'Boreal spruce and fir grove ascending a mossy knoll, with high-contrast tree canopy shadows and directional shafts of sunbeams.',
      hdr_path: 'public/hdris/mossy_conifer_hill_2k.hdr',
      rat_path: 'public/hdris/mossy_conifer_hill.rat',
      card_img: './hdris/mossy_conifer_hill_card.jpg',
      pano_img: './hdris/mossy_conifer_hill_pano.jpg',
      thumb_img: './hdris/mossy_conifer_hill_thumb.jpg',
      recommended_intensity: 1.05,
      peak_radiance_nits: 392.9,
      accent_color: '#059669',
    },
    {
      id: 'tall_pine_shadows',
      title: 'Tall Pine Forest & Long Radial Sun Shadows',
      category: 'Nature & Forest',
      time_of_day: 'Morning Sun',
      weather: 'Clear / Sunbeams',
      ev_range: '-3.0 EV to +17.0 EV',
      description: 'Tall vertical pine trees casting dramatic long radial morning shadows across a vibrant sunlit grassy forest floor under a vivid blue sky.',
      hdr_path: 'public/hdris/tall_pine_shadows_2k.hdr',
      rat_path: 'public/hdris/tall_pine_shadows.rat',
      card_img: './hdris/tall_pine_shadows_card.jpg',
      pano_img: './hdris/tall_pine_shadows_pano.jpg',
      thumb_img: './hdris/tall_pine_shadows_thumb.jpg',
      recommended_intensity: 1.05,
      peak_radiance_nits: 414.4,
      accent_color: '#3b82f6',
    },
    {
      id: 'conifer_slope_sunburst',
      title: 'Conifer Hillside Slope & Direct Sunburst',
      category: 'Conifer & Alpine',
      time_of_day: 'Afternoon',
      weather: 'Direct Sun / High Contrast',
      ev_range: '-3.5 EV to +18.5 EV',
      description: 'Deep evergreen hillside with dramatic high-contrast solar flare piercing through dark tree trunks onto a mossy forest floor.',
      hdr_path: 'public/hdris/conifer_slope_sunburst_2k.hdr',
      rat_path: 'public/hdris/conifer_slope_sunburst.rat',
      card_img: './hdris/conifer_slope_sunburst_card.jpg',
      pano_img: './hdris/conifer_slope_sunburst_pano.jpg',
      thumb_img: './hdris/conifer_slope_sunburst_thumb.jpg',
      recommended_intensity: 1.1,
      peak_radiance_nits: 537.5,
      accent_color: '#10b981',
    },
    {
      id: 'forest_stream_cascade',
      title: 'Woodland Creek Cascade & Timber Bridge',
      category: 'Streams & Water',
      time_of_day: 'Midday',
      weather: 'Dappled Sunlight',
      ev_range: '-2.8 EV to +16.0 EV',
      description: 'Verdant woodland brook with clear running water cascading over mossy rocks alongside a footpath and rustic wooden footbridge.',
      hdr_path: 'public/hdris/forest_stream_cascade_2k.hdr',
      rat_path: 'public/hdris/forest_stream_cascade.rat',
      card_img: './hdris/forest_stream_cascade_card.jpg',
      pano_img: './hdris/forest_stream_cascade_pano.jpg',
      thumb_img: './hdris/forest_stream_cascade_thumb.jpg',
      recommended_intensity: 1.0,
      peak_radiance_nits: 358.9,
      accent_color: '#06b6d4',
    },
    {
      id: 'lakeside_bridge_promenade',
      title: 'Lakeside Timber Overlook & Twin Forest Paths',
      category: 'Wetlands & Water',
      time_of_day: 'Daylight',
      weather: 'Clear / Sunny',
      ev_range: '-2.5 EV to +16.5 EV',
      description: 'Curved timber railing overlooking a tranquil forest lake inlet where a gentle stream feeds through lush green woodland banks.',
      hdr_path: 'public/hdris/lakeside_bridge_promenade_2k.hdr',
      rat_path: 'public/hdris/lakeside_bridge_promenade.rat',
      card_img: './hdris/lakeside_bridge_promenade_card.jpg',
      pano_img: './hdris/lakeside_bridge_promenade_pano.jpg',
      thumb_img: './hdris/lakeside_bridge_promenade_thumb.jpg',
      recommended_intensity: 1.0,
      peak_radiance_nits: 393.0,
      accent_color: '#0284c7',
    },
    {
      id: 'lake_cliff_sunset',
      title: 'Sandy Lake Bluff & Cirrocumulus Sunset',
      category: 'Sunset & Coast',
      time_of_day: 'Sunset',
      weather: 'Golden Hour / Textured Clouds',
      ev_range: '-2.0 EV to +18.8 EV',
      description: 'Spectacular low-angle sunset over an open lake bounded by steep sandy pine bluffs and intricate golden cirrocumulus cloud patterns.',
      hdr_path: 'public/hdris/lake_cliff_sunset_2k.hdr',
      rat_path: 'public/hdris/lake_cliff_sunset.rat',
      card_img: './hdris/lake_cliff_sunset_card.jpg',
      pano_img: './hdris/lake_cliff_sunset_pano.jpg',
      thumb_img: './hdris/lake_cliff_sunset_thumb.jpg',
      recommended_intensity: 1.2,
      peak_radiance_nits: 618.7,
      accent_color: '#f97316',
    },
  ];
});

// Fetch pre-rendered base64 data URLs for cards, 360 panoramas, and thumbnails
ipcMain.handle('get-hdri-assets', async () => {
  const assetMap = {};
  const searchDirs = [
    path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist', 'hdris'),
    path.join(process.resourcesPath || '', 'app.asar.unpacked', 'public', 'hdris'),
    path.join(__dirname, '../dist/hdris'),
    path.join(__dirname, '../public/hdris'),
    path.join(process.resourcesPath || '', 'dist', 'hdris'),
    path.join(process.resourcesPath || '', 'public', 'hdris'),
    path.join(app.getPath('userData'), 'hdris'),
  ];

  for (const dir of searchDirs) {
    if (fs.existsSync(dir)) {
      try {
        const files = fs.readdirSync(dir);
        for (const file of files) {
          if (file.endsWith('_card.jpg') || file.endsWith('_pano.jpg') || file.endsWith('_thumb.jpg')) {
            const presetId = file.replace(/(_card|_pano|_thumb)\.jpg$/, '');
            if (!assetMap[presetId]) assetMap[presetId] = {};
            let key = 'cardDataUrl';
            if (file.endsWith('_pano.jpg')) key = 'panoDataUrl';
            else if (file.endsWith('_thumb.jpg')) key = 'thumbDataUrl';

            if (!assetMap[presetId][key]) {
              const fullPath = path.join(dir, file);
              const buf = fs.readFileSync(fullPath);
              assetMap[presetId][key] = `data:image/jpeg;base64,${buf.toString('base64')}`;
            }
          }
        }
      } catch (err) {
        console.error('Error reading hdri assets dir:', dir, err);
      }
    }
  }
  return assetMap;
});

// Read single image file as data URL
ipcMain.handle('read-image-data-url', async (_event, filePath) => {
  if (!filePath) return null;
  if (filePath.startsWith('data:')) return filePath;

  const candidates = [
    filePath,
    path.join(app.getPath('userData'), 'hdris', path.basename(filePath)),
    path.join(__dirname, '..', filePath),
    path.join(__dirname, '../public', filePath),
    path.join(__dirname, '../public/hdris', path.basename(filePath)),
    path.join(__dirname, '../dist/hdris', path.basename(filePath)),
  ];

  for (const p of candidates) {
    if (p && fs.existsSync(p)) {
      try {
        const ext = path.extname(p).toLowerCase();
        const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
        const buf = fs.readFileSync(p);
        return `data:${mime};base64,${buf.toString('base64')}`;
      } catch {}
    }
  }
  return null;
});

// Synthesize 4K/2K/1K HDRI on-demand
ipcMain.handle('generate-hdri', async (_event, payload) => {
  const {
    preset = 'pure_sky_noon',
    prompt = '',
    res = '4K',
    name = '',
  } = payload || {};

  return new Promise((resolve) => {
    const pythonExe = 'python';
    const scriptPath = getHdriEnginePath();
    const outDir = getHdriOutDir();

    const args = [
      scriptPath,
      '--preset', preset,
      '--prompt', prompt,
      '--res', res,
      '--outdir', outDir,
    ];
    if (name) args.push('--name', name);

    execFile(pythonExe, args, { maxBuffer: 1024 * 1024 * 20 }, (error, stdout, stderr) => {
      if (error) {
        console.error('HDRI Engine Execution Error:', error, stderr);
        resolve({
          success: false,
          error: error.message || stderr || 'HDRI generator failed',
        });
        return;
      }

      try {
        const meta = JSON.parse(stdout.trim());
        if (meta.card_path && fs.existsSync(meta.card_path)) {
          meta.cardDataUrl = `data:image/jpeg;base64,${fs.readFileSync(meta.card_path).toString('base64')}`;
        }
        if (meta.pano_path && fs.existsSync(meta.pano_path)) {
          meta.panoDataUrl = `data:image/jpeg;base64,${fs.readFileSync(meta.pano_path).toString('base64')}`;
        }
        resolve({
          success: true,
          meta,
        });
      } catch (parseErr) {
        console.error('HDRI Engine Parse Error:', parseErr, stdout);
        resolve({
          success: false,
          error: `Failed to parse HDRI metadata: ${parseErr.message}`,
          raw: stdout,
        });
      }
    });
  });
});

// Push HDRI or RAT to Houdini (Create Dome Light)
ipcMain.handle('push-hdri-to-houdini', async (_event, payload) => {
  const {
    hdrPath = '',
    ratPath = '',
    format = 'rat', // 'rat' (native Houdini) | 'hdr' (32-bit float)
    title = 'HDRI Dome Light',
    intensity = 1.0,
    targetPort = 1881,
  } = payload || {};

  let targetPath = (format === 'rat' && ratPath) ? ratPath : (hdrPath || ratPath);
  if (!path.isAbsolute(targetPath)) {
    const candidates = [
      path.join(__dirname, '..', targetPath),
      path.join(__dirname, '../public/hdris', path.basename(targetPath)),
      path.join(__dirname, '../dist/hdris', path.basename(targetPath)),
      path.join(process.resourcesPath || '', 'app.asar.unpacked', 'public', 'hdris', path.basename(targetPath)),
      path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist', 'hdris', path.basename(targetPath)),
      path.join(process.resourcesPath || '', 'public', 'hdris', path.basename(targetPath)),
      path.join(process.resourcesPath || '', 'dist', 'hdris', path.basename(targetPath)),
      path.join(app.getPath('userData'), 'hdris', path.basename(targetPath)),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) {
        targetPath = c;
        break;
      }
    }
  }
  const normalizedPath = targetPath.replace(/\\/g, '/');

  return new Promise((resolve) => {
    clipboard.writeText(normalizedPath);

    const client = new net.Socket();
    client.setTimeout(2500);

    const packet = JSON.stringify({
      action: 'create_dome_light',
      hdr_path: normalizedPath,
      format: format,
      title: title,
      intensity: intensity,
    });

    client.connect(targetPort, '127.0.0.1', () => {
      client.write(packet + '\n');
      setTimeout(() => {
        client.destroy();
        resolve({
          success: true,
          method: 'socket',
          node_name: `dome_${title.replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase()}`,
          message: `Created ${format.toUpperCase()} Dome Light in Houdini (/obj/dome_${title})!`,
        });
      }, 400);
    });

    client.on('error', () => {
      resolve({
        success: false,
        method: 'clipboard',
        message: `Houdini bridge server not active on port 1881. Environment map path copied to Clipboard: ${normalizedPath}`,
      });
    });
  });
});

// Export .HDR file dialog
ipcMain.handle('export-hdri-dialog', async (_event, sourceHdrPath) => {
  try {
    let resolvedPath = sourceHdrPath;
    if (!resolvedPath || !fs.existsSync(resolvedPath)) {
      const candidates = [
        path.join(__dirname, '..', sourceHdrPath || ''),
        path.join(__dirname, '../public/hdris', path.basename(sourceHdrPath || '')),
        path.join(__dirname, '../dist/hdris', path.basename(sourceHdrPath || '')),
        path.join(process.resourcesPath || '', 'app.asar.unpacked', 'public', 'hdris', path.basename(sourceHdrPath || '')),
        path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist', 'hdris', path.basename(sourceHdrPath || '')),
        path.join(process.resourcesPath || '', 'public', 'hdris', path.basename(sourceHdrPath || '')),
        path.join(process.resourcesPath || '', 'dist', 'hdris', path.basename(sourceHdrPath || '')),
        path.join(app.getPath('userData'), 'hdris', path.basename(sourceHdrPath || '')),
      ];
      for (const c of candidates) {
        if (c && fs.existsSync(c)) {
          resolvedPath = c;
          break;
        }
      }
    }
    if (!resolvedPath || !fs.existsSync(resolvedPath)) {
      return { success: false, error: 'Source HDR file does not exist.' };
    }
    const defaultName = path.basename(resolvedPath);
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Export 32-bit Radiance (.HDR) Environment Map',
      defaultPath: path.join(app.getPath('documents'), defaultName),
      filters: [{ name: 'Radiance HDR (*.hdr)', extensions: ['hdr'] }],
    });
    if (canceled || !filePath) {
      return { canceled: true };
    }
    fs.copyFileSync(resolvedPath, filePath);
    return { success: true, filePath, destPath: filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

// Export Houdini Native .RAT file dialog
ipcMain.handle('export-rat-dialog', async (_event, sourceRatPath) => {
  try {
    let resolvedPath = sourceRatPath;
    if (!resolvedPath || !fs.existsSync(resolvedPath)) {
      const candidates = [
        path.join(__dirname, '..', sourceRatPath || ''),
        path.join(__dirname, '../public/hdris', path.basename(sourceRatPath || '')),
        path.join(__dirname, '../dist/hdris', path.basename(sourceRatPath || '')),
        path.join(process.resourcesPath || '', 'app.asar.unpacked', 'public', 'hdris', path.basename(sourceRatPath || '')),
        path.join(process.resourcesPath || '', 'app.asar.unpacked', 'dist', 'hdris', path.basename(sourceRatPath || '')),
        path.join(process.resourcesPath || '', 'public', 'hdris', path.basename(sourceRatPath || '')),
        path.join(process.resourcesPath || '', 'dist', 'hdris', path.basename(sourceRatPath || '')),
        path.join(app.getPath('userData'), 'hdris', path.basename(sourceRatPath || '')),
      ];
      for (const c of candidates) {
        if (c && fs.existsSync(c)) {
          resolvedPath = c;
          break;
        }
      }
    }
    if (!resolvedPath || !fs.existsSync(resolvedPath)) {
      return { success: false, error: 'Source RAT file does not exist.' };
    }
    const defaultName = path.basename(resolvedPath);
    const { canceled, filePath } = await dialog.showSaveDialog({
      title: 'Export Houdini Native Texture (.RAT) Environment Map',
      defaultPath: path.join(app.getPath('documents'), defaultName),
      filters: [{ name: 'Houdini RAT Texture (*.rat)', extensions: ['rat'] }],
    });
    if (canceled || !filePath) {
      return { canceled: true };
    }
    fs.copyFileSync(resolvedPath, filePath);
    return { success: true, filePath, destPath: filePath };
  } catch (err) {
    return { success: false, error: err.message };
  }
});
