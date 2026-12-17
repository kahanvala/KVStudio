import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Search, Star } from 'lucide-react';
import { highlightVex } from '../services/vexHighlighter';

export function LibrarySection({
  snippets,
  selectedSnippet,
  onSelectSnippet,
  onQuickInsert,
  onToggleFavorite,
}) {
  const [localSearch, setLocalSearch] = useState('');

  const displaySnippets = (snippets || []).filter((s) => {
    if (!localSearch.trim()) return true;
    const q = localSearch.toLowerCase();
    return s.title.toLowerCase().includes(q) || s.purpose?.toLowerCase().includes(q);
  });

  const active = selectedSnippet || displaySnippets[0];

  return (
    <div
      style={{
        backgroundColor: '#080808',
        border: '1px solid rgba(250, 181, 13, 0.25)',
        borderRadius: 14,
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 10,
          borderBottom: '1px solid rgba(250, 181, 13, 0.15)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: '#f3f4f6', letterSpacing: 0.3 }}>
            Library (10K+ Codes)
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
            10,000+ Codes Indexed
          </span>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', width: 220 }}>
          <Search style={{ width: 14, height: 14, color: '#666', position: 'absolute', left: 12, top: 8 }} />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Search in library..."
            style={{
              width: '100%',
              backgroundColor: '#121212',
              border: '1px solid #333',
              borderRadius: 9999,
              padding: '5px 14px 5px 32px',
              fontSize: 12,
              color: '#eee',
              outline: 'none',
              fontFamily: 'var(--font-sans)',
            }}
          />
        </div>
      </div>

      {/* 3-Column Split */}
      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr 240px', gap: 16 }}>
        {/* Column 1: Accordion List */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            maxHeight: 200,
            overflowY: 'auto',
            paddingRight: 6,
          }}
        >
          {displaySnippets.map((item) => {
            const isSelected = active?.id === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onSelectSnippet(item)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  borderRadius: 8,
                  backgroundColor: isSelected ? '#161616' : '#0e0e0e',
                  border: isSelected ? '1px solid #fab50d' : '1px solid #1c1c1c',
                  color: isSelected ? '#fab50d' : '#d1d5db',
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 0 10px rgba(250, 181, 13, 0.2)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                  {isSelected ? (
                    <ChevronDown style={{ width: 14, height: 14, color: '#fab50d', flexShrink: 0 }} />
                  ) : (
                    <ChevronRight style={{ width: 14, height: 14, color: '#666', flexShrink: 0 }} />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.title}
                  </span>
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFavorite(item.id);
                  }}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, display: 'flex', alignItems: 'center' }}
                >
                  <Star
                    style={{
                      width: 13,
                      height: 13,
                      color: item.is_favorite ? '#fab50d' : '#444',
                      fill: item.is_favorite ? '#fab50d' : 'transparent',
                    }}
                  />
                </button>
              </div>
            );
          })}
        </div>

        {/* Column 2: Purpose & Code Snippet */}
        <div
          style={{
            backgroundColor: '#040404',
            border: '1px solid rgba(250, 181, 13, 0.2)',
            borderRadius: 10,
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            maxHeight: 200,
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#e5e7eb', marginBottom: 2 }}>
              Purpose
            </div>
            <div style={{ fontSize: 12, color: '#888888', lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
              {active?.purpose || 'Deform geometry using curl noise and position data'}
            </div>
          </div>

          <div style={{ marginTop: 8, flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#e5e7eb', marginBottom: 4 }}>
              VEX code snippet
            </div>
            <div
              style={{
                flex: 1,
                backgroundColor: '#000000',
                borderRadius: 8,
                padding: '8px 12px',
                border: '1px solid #1a1a1a',
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                lineHeight: 1.5,
                whiteSpace: 'pre',
                color: '#ddd',
              }}
              dangerouslySetInnerHTML={{
                __html: highlightVex(
                  active?.code?.split('\n').slice(0, 7).join('\n') || ''
                ),
              }}
            />
          </div>
        </div>

        {/* Column 3: Context & Quick Insert */}
        <div
          style={{
            backgroundColor: '#0a0a0a',
            border: '1px solid rgba(250, 181, 13, 0.25)',
            borderRadius: 10,
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            maxHeight: 200,
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#f3f4f6' }}>
              Context <span style={{ color: '#fab50d' }}>({active?.node_type || 'Geometry Wrangle'})</span>
            </div>
            <p style={{ fontSize: 11, color: '#888888', marginTop: 8, lineHeight: 1.5 }}>
              Convert context hence the Geometry Wrangle on this Wrangle. Run Over:{' '}
              <span style={{ color: '#fab50d', fontWeight: 600 }}>{active?.run_over || 'Points'}</span>.
            </p>
          </div>

          <div style={{ marginTop: 12 }}>
            <button
              onClick={() => onQuickInsert(active)}
              className="btn-gold-gradient"
              style={{
                width: '100%',
                padding: '11px',
                borderRadius: 10,
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: 0.5,
              }}
            >
              Quick Insert
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
