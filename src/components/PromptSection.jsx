import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

export function PromptSection({ onGenerate, isGenerating }) {
  const [promptText, setPromptText] = useState('');

  const quickPrompts = [
    'Create a dna effect using 2 tubes',
    'Black hole particle animation with accretion disk',
    'Generate a curl noise based on position and age',
    'Lightning branch discharge from origin point',
    'Voronoi fracture explosive shatter dynamics',
    'Quaternion slerp rotation along tangent vectors',
  ];

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!promptText.trim() || isGenerating) return;
    onGenerate(promptText);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div
      style={{
        backgroundColor: '#080808',
        border: '1px solid rgba(250, 181, 13, 0.25)',
        borderRadius: 14,
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.5)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <textarea
          value={promptText}
          onChange={(e) => setPromptText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isGenerating}
          placeholder="Describe any custom VFX effect... (Press Enter to generate, Shift+Enter for new line)"
          rows={2}
          style={{
            flex: 1,
            background: 'transparent',
            border: 'none',
            outline: 'none',
            color: '#f3f4f6',
            fontSize: 14,
            lineHeight: 1.5,
            resize: 'none',
            minHeight: 52,
            fontFamily: 'var(--font-sans)',
          }}
        />

        <button
          onClick={handleSubmit}
          disabled={!promptText.trim() || isGenerating}
          className="btn-gold-gradient"
          style={{
            padding: '14px 26px',
            borderRadius: 12,
            fontSize: 13,
            whiteSpace: 'nowrap',
          }}
        >
          {isGenerating ? (
            <>
              <Loader2 style={{ width: 16, height: 16 }} className="animate-spin" />
              <span>GENERATING...</span>
            </>
          ) : (
            <>
              <Sparkles style={{ width: 16, height: 16, fill: '#000000' }} />
              <span>GENERATE (LOCAL GPU)</span>
            </>
          )}
        </button>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          overflowX: 'auto',
          paddingTop: 8,
          borderTop: '1px solid rgba(250, 181, 13, 0.12)',
        }}
      >
        <span style={{ color: '#fab50d', fontSize: 11, fontWeight: 700, flexShrink: 0 }}>
          Try:
        </span>
        {quickPrompts.map((p, idx) => (
          <button
            key={idx}
            onClick={() => setPromptText(p)}
            style={{
              padding: '4px 12px',
              borderRadius: 9999,
              fontSize: 11,
              background: '#121212',
              color: '#9ca3af',
              border: '1px solid #242424',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'rgba(250, 181, 13, 0.5)';
              e.currentTarget.style.color = '#fab50d';
              e.currentTarget.style.background = '#181818';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#242424';
              e.currentTarget.style.color = '#9ca3af';
              e.currentTarget.style.background = '#121212';
            }}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  );
}
