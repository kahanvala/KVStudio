import React, { useState } from 'react';
import { Copy, Check, Send, Edit3, Eye } from 'lucide-react';
import { highlightVex } from '../services/vexHighlighter';

export function CodeEditor({ code, onCodeChange, onHoudiniPush, isPushing }) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const handleCopy = async () => {
    if (window.electronAPI?.copyToClipboard) {
      await window.electronAPI.copyToClipboard(code);
    } else {
      await navigator.clipboard.writeText(code);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = (code || '').split('\n');

  return (
    <div
      style={{
        flex: 1,
        height: '100%',
        minHeight: 180,
        backgroundColor: '#080808',
        border: '1px solid rgba(250, 181, 13, 0.25)',
        borderRadius: 14,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* Header */}
      <div
        style={{
          height: 44,
          backgroundColor: '#0c0c0c',
          borderBottom: '1px solid rgba(250, 181, 13, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#f3f4f6' }}>
            Generated VEX Code
          </span>
          <span
            style={{
              fontSize: 10,
              padding: '2px 8px',
              borderRadius: 9999,
              background: 'rgba(250, 181, 13, 0.12)',
              color: '#fab50d',
              border: '1px solid rgba(250, 181, 13, 0.3)',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
            }}
          >
            VEX / C++
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={() => setIsEditing(!isEditing)}
            title={isEditing ? 'View Syntax Highlighting' : 'Edit Code Directly'}
            className="btn-outline-amber"
            style={{ padding: '4px 8px', borderRadius: 8, fontSize: 11 }}
          >
            {isEditing ? <Eye style={{ width: 13, height: 13 }} /> : <Edit3 style={{ width: 13, height: 13 }} />}
          </button>

          <button
            onClick={handleCopy}
            className="btn-outline-amber"
            style={{ padding: '4px 12px', borderRadius: 8, fontSize: 11 }}
          >
            {copied ? (
              <>
                <Check style={{ width: 13, height: 13, color: '#4ade80' }} />
                <span style={{ color: '#4ade80' }}>Copied</span>
              </>
            ) : (
              <>
                <Copy style={{ width: 13, height: 13, color: '#fab50d' }} />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            onClick={onHoudiniPush}
            disabled={isPushing}
            className="btn-gold-gradient"
            style={{ padding: '5px 14px', borderRadius: 8, fontSize: 11 }}
          >
            <Send style={{ width: 13, height: 13 }} />
            <span>{isPushing ? 'Pushing...' : 'Houdini Push'}</span>
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div
        style={{
          flex: 1,
          backgroundColor: '#000000',
          padding: 12,
          overflowY: 'auto',
          overflowX: 'auto',
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          lineHeight: '20px',
        }}
      >
        {isEditing ? (
          <textarea
            value={code}
            onChange={(e) => onCodeChange(e.target.value)}
            style={{
              width: '100%',
              height: '100%',
              minHeight: 180,
              backgroundColor: 'transparent',
              color: '#f3f4f6',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              lineHeight: '20px',
              border: 'none',
              outline: 'none',
              resize: 'none',
              whiteSpace: 'pre',
            }}
            spellCheck={false}
          />
        ) : (
          <div style={{ display: 'flex', width: '100%', minWidth: 'max-content' }}>
            {/* Line Numbers */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                textAlign: 'right',
                color: '#4b5563',
                paddingRight: 14,
                marginRight: 14,
                borderRight: '1px solid #1f2937',
                userSelect: 'none',
                fontFamily: 'var(--font-mono)',
                flexShrink: 0,
                minWidth: 28,
              }}
            >
              {lines.map((_, i) => (
                <div key={i} style={{ height: 20, lineHeight: '20px' }}>
                  {i + 1}
                </div>
              ))}
            </div>

            {/* Code */}
            <div
              style={{
                flex: 1,
                whiteSpace: 'pre',
                lineHeight: '20px',
                color: '#d1d5db',
              }}
              dangerouslySetInnerHTML={{ __html: highlightVex(code) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
