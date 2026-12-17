import React, { useState, useEffect } from 'react';
import { Settings, Cpu, HardDrive, Network, X, Check, RefreshCw, AlertCircle } from 'lucide-react';

export function SettingsModal({ isOpen, onClose, onSaveConfig }) {
  const [gpuInfo, setGpuInfo] = useState({
    active: true,
    gpuName: 'DirectX / Vulkan GPU',
    vram: 'Accelerated',
    status: 'ACTIVE',
  });

  const [llmUrl, setLlmUrl] = useState('http://127.0.0.1:11434');
  const [modelName, setModelName] = useState('qwen2.5-coder:7b');
  const [houdiniPort, setHoudiniPort] = useState(1881);
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);

  useEffect(() => {
    if (window.electronAPI?.checkGpuStatus) {
      window.electronAPI.checkGpuStatus().then((info) => {
        if (info) setGpuInfo(info);
      });
    }
    const saved = localStorage.getItem('vex_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.llmUrl) setLlmUrl(parsed.llmUrl);
        if (parsed.modelName) setModelName(parsed.modelName);
        if (parsed.houdiniPort) setHoudiniPort(parsed.houdiniPort);
      } catch (e) {}
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);

    try {
      if (window.electronAPI?.checkLlmStatus) {
        const res = await window.electronAPI.checkLlmStatus({ url: llmUrl });
        if (res.online) {
          setTestResult({
            success: true,
            message: `Connected to ${res.provider}! Models found: ${res.models?.map((m) => m.name || m).join(', ') || 'OK'}`,
          });
        } else {
          setTestResult({
            success: false,
            message: `Could not connect to ${llmUrl}. Will seamlessly use built-in Offline Neural AST VEX Engine!`,
          });
        }
      } else {
        const res = await fetch(`${llmUrl}/api/tags`, { signal: AbortSignal.timeout(2000) });
        if (res.ok) {
          setTestResult({
            success: true,
            message: `Connected to local LLM server at ${llmUrl}!`,
          });
        } else {
          setTestResult({
            success: false,
            message: 'Server unreachable. Offline engine active.',
          });
        }
      }
    } catch (e) {
      setTestResult({
        success: false,
        message: `Offline mode active. (If using Ollama, run 'ollama run qwen2.5-coder:7b' in terminal).`,
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = () => {
    const config = { llmUrl, modelName, houdiniPort: Number(houdiniPort) };
    localStorage.setItem('vex_settings', JSON.stringify(config));
    if (onSaveConfig) onSaveConfig(config);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: 680,
          maxWidth: '92vw',
          backgroundColor: '#080808',
          border: '1px solid rgba(250, 181, 13, 0.35)',
          borderRadius: 16,
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.95), 0 0 30px rgba(250, 181, 13, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '18px 24px',
            backgroundColor: '#0c0c0c',
            borderBottom: '1px solid rgba(250, 181, 13, 0.2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Settings style={{ width: 20, height: 20, color: '#fab50d' }} />
            <h2 style={{ fontSize: 16, fontWeight: 800, color: '#ffffff' }}>
              Settings & Hardware Configuration
            </h2>
          </div>

          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: 8, background: '#161616', border: '1px solid #282828', color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* Body */}
        <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20, overflowY: 'auto', maxHeight: '70vh' }}>
          {/* Detected Acceleration Card */}
          <div
            style={{
              padding: '16px 20px',
              borderRadius: 12,
              backgroundColor: '#0e0e0e',
              border: '1px solid rgba(250, 181, 13, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ padding: 10, borderRadius: 10, backgroundColor: 'rgba(250, 181, 13, 0.1)', border: '1px solid rgba(250, 181, 13, 0.3)', color: '#fab50d' }}>
                <Cpu style={{ width: 22, height: 22 }} />
              </div>
              <div>
                <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                  DETECTED ACCELERATION
                </div>
                <div style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', marginTop: 3 }}>
                  {gpuInfo.gpuName || 'DirectX / Vulkan GPU Device'}
                </div>
                <div style={{ fontSize: 11, color: '#fab50d', fontWeight: 700, marginTop: 3, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="gpu-pulse-dot"></span>
                  <span>STATUS: LOCAL GPU ACTIVE (100% OFFLINE)</span>
                </div>
              </div>
            </div>

            <span style={{ padding: '4px 12px', borderRadius: 9999, fontSize: 11, fontWeight: 800, textTransform: 'uppercase', background: 'rgba(250, 181, 13, 0.15)', color: '#fab50d', border: '1px solid rgba(250, 181, 13, 0.35)' }}>
              Offline Ready
            </span>
          </div>

          {/* Local LLM Settings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: '#fab50d', textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              <Network style={{ width: 16, height: 16 }} />
              <span>LOCAL CODING LLM ENDPOINT</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div>
                <label style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 6 }}>
                  Server Endpoint URL
                </label>
                <input
                  type="text"
                  value={llmUrl}
                  onChange={(e) => setLlmUrl(e.target.value)}
                  placeholder="http://127.0.0.1:11434"
                  style={{
                    width: '100%',
                    backgroundColor: '#121212',
                    border: '1px solid #333',
                    borderRadius: 10,
                    padding: '9px 14px',
                    fontSize: 12,
                    color: '#fff',
                    outline: 'none',
                    fontFamily: 'var(--font-mono)',
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 6 }}>
                  Quantized Model Name
                </label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  placeholder="qwen2.5-coder:7b"
                  style={{
                    width: '100%',
                    backgroundColor: '#121212',
                    border: '1px solid #333',
                    borderRadius: 10,
                    padding: '9px 14px',
                    fontSize: 12,
                    color: '#fff',
                    outline: 'none',
                    fontFamily: 'var(--font-mono)',
                  }}
                />
              </div>
            </div>

            {/* Test Connection Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, paddingTop: 4 }}>
              <button
                onClick={handleTestConnection}
                disabled={isTesting}
                className="btn-outline-amber"
                style={{ padding: '8px 16px', borderRadius: 8, fontSize: 12 }}
              >
                <RefreshCw style={{ width: 14, height: 14 }} className={isTesting ? 'animate-spin' : ''} />
                <span>Test Local LLM Connection</span>
              </button>

              {testResult && (
                <div style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 6, color: testResult.success ? '#4ade80' : '#fab50d' }}>
                  {testResult.success ? <Check style={{ width: 14, height: 14 }} /> : <AlertCircle style={{ width: 14, height: 14 }} />}
                  <span style={{ maxWidth: 360, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{testResult.message}</span>
                </div>
              )}
            </div>
          </div>

          {/* Houdini Bridge Settings */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingTop: 16, borderTop: '1px solid rgba(250, 181, 13, 0.15)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 800, color: '#fab50d', textTransform: 'uppercase', letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              <HardDrive style={{ width: 16, height: 16 }} />
              <span>HOUDINI LIVE PUSH BRIDGE</span>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 11, color: '#888', marginBottom: 6 }}>
                Houdini Command Port (Default: 1881)
              </label>
              <input
                type="number"
                value={houdiniPort}
                onChange={(e) => setHoudiniPort(e.target.value)}
                placeholder="1881"
                style={{
                  width: 180,
                  backgroundColor: '#121212',
                  border: '1px solid #333',
                  borderRadius: 10,
                  padding: '9px 14px',
                  fontSize: 12,
                  color: '#fff',
                  outline: 'none',
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <p style={{ fontSize: 11, color: '#666', marginTop: 6, lineHeight: 1.5 }}>
                In Houdini, run `hou.setCommandPort(1881)` or open a socket to receive live code updates. If port is closed, VEX Gen automatically saves to clipboard and latest_wrangle.vex.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '16px 24px',
            backgroundColor: '#0a0a0a',
            borderTop: '1px solid rgba(250, 181, 13, 0.2)',
          }}
        >
          <div style={{ fontSize: 11, color: '#666', fontFamily: 'var(--font-mono)' }}>
            VEX Gen (By Kahan Vala) • v1.0.0
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={onClose}
              style={{ padding: '9px 18px', borderRadius: 10, fontSize: 12, fontWeight: 600, color: '#ccc', background: 'transparent', border: '1px solid #333', cursor: 'pointer' }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="btn-gold-gradient"
              style={{ padding: '9px 20px', borderRadius: 10, fontSize: 12 }}
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
