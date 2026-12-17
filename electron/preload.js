const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Window controls
  minimizeWindow: () => ipcRenderer.invoke('window-minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window-maximize'),
  closeWindow: () => ipcRenderer.invoke('window-close'),
  isMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  onMaximizeChange: (callback) => {
    ipcRenderer.on('window-maximize-changed', (_event, isMax) => callback(isMax));
  },

  // Houdini Push & Live Bridge
  pushToHoudini: (data) => ipcRenderer.invoke('houdini-push', data),
  pingHoudini: (port) => ipcRenderer.invoke('houdini-ping', port),

  // Local GPU & LLM
  checkGpuStatus: () => ipcRenderer.invoke('check-gpu-status'),
  checkLlmStatus: (config) => ipcRenderer.invoke('check-llm-status', config),
  generateWithLlm: (payload) => ipcRenderer.invoke('generate-with-llm', payload),

  // 4K HDRI Studio (100% Custom Generator)
  generateHdri: (payload) => ipcRenderer.invoke('generate-hdri', payload),
  getHdriPresets: () => ipcRenderer.invoke('get-hdri-presets'),
  getHdriAssets: () => ipcRenderer.invoke('get-hdri-assets'),
  readImageDataUrl: (filePath) => ipcRenderer.invoke('read-image-data-url', filePath),
  pushHdriToHoudini: (payload) => ipcRenderer.invoke('push-hdri-to-houdini', payload),
  exportHdriDialog: (sourcePath) => ipcRenderer.invoke('export-hdri-dialog', sourcePath),
  exportRatDialog: (sourcePath) => ipcRenderer.invoke('export-rat-dialog', sourcePath),

  // File system & Clipboard
  getDatabaseBuffer: () => ipcRenderer.invoke('read-database-file'),
  getWasmBuffer: () => ipcRenderer.invoke('read-wasm-file'),
  saveUserSnippets: (data) => ipcRenderer.invoke('save-user-snippets', data),
  loadUserSnippets: () => ipcRenderer.invoke('load-user-snippets'),
  copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),

  // Custom Adobe-Style Installer
  browseInstallDirectory: () => ipcRenderer.invoke('browse-install-directory'),
  executeCustomInstall: (data) => ipcRenderer.invoke('execute-custom-install', data),
  launchInstalledApp: (data) => ipcRenderer.invoke('launch-installed-app', data),
});
