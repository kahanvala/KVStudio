import React, { useState, useEffect, useRef } from 'react';
import { Search, Minus, Square, X } from 'lucide-react';

export function TitleBar({
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
  onSelectSnippet,
  allSnippets,
  onOpenMyCodes,
  onOpenSettings,
}) {
  const [isMaximized, setIsMaximized] = useState(false);
  const [gpuStatus, setGpuStatus] = useState({ active: true, gpuName: 'DirectX / Vulkan GPU' });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const searchInputRef = useRef(null);
  const dropdownRef = useRef(null);

  const filters = ['SOPs', 'POPs', 'DOPs', 'CHOPs'];

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.isMaximized().then(setIsMaximized);
      window.electronAPI.onMaximizeChange(setIsMaximized);
      window.electronAPI.checkGpuStatus().then((status) => {
        if (status) setGpuStatus(status);
      });
    }
  }, []);

  const filteredSuggestions = searchQuery.trim()
    ? (allSnippets || [])
        .filter((s) => {
          const q = searchQuery.toLowerCase();
          return (
            s.title.toLowerCase().includes(q) ||
            s.purpose?.toLowerCase().includes(q) ||
            s.tags?.toLowerCase().includes(q)
          );
        })
        .slice(0, 8)
    : [];

  const handleKeyDown = (e) => {
    if (!showSuggestions || filteredSuggestions.length === 0) {
      if (e.key === 'Enter' && filteredSuggestions.length > 0) {
        onSelectSnippet(filteredSuggestions[0]);
        setShowSuggestions(false);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < filteredSuggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredSuggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < filteredSuggestions.length) {
        onSelectSnippet(filteredSuggestions[selectedIndex]);
      } else if (filteredSuggestions.length > 0) {
        onSelectSnippet(filteredSuggestions[0]);
      }
      setShowSuggestions(false);
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleMinimize = () => {
    window.electronAPI?.minimizeWindow();
  };

  const handleMaximize = () => {
    window.electronAPI?.maximizeWindow().then(setIsMaximized);
  };

  const handleClose = () => {
    window.electronAPI?.closeWindow();
  };

  return (
    <header
      className="drag-region select-none"
      style={{
        height: 56,
        backgroundColor: '#000000',
        borderBottom: '1px solid rgba(250, 181, 13, 0.22)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 20px',
        position: 'relative',
        zIndex: 50,
        gap: 16,
      }}
    >
      {/* Left: Brand Title */}
      <div className="no-drag" style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexShrink: 0 }}>
        <span
          style={{
            color: '#fab50d',
            fontSize: 20,
            fontWeight: 900,
            letterSpacing: 0.5,
            textShadow: '0 0 16px rgba(250, 181, 13, 0.45)',
          }}
        >
          KV Studio
        </span>
        <span style={{ color: '#888888', fontSize: 12, fontWeight: 500 }}>
          (By Kahan Vala)
        </span>
      </div>

      {/* Middle: Glowing Search Bar + Fast Filter */}
      <div className="no-drag" style={{ flex: 1, maxWidth: 720, display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Search Bar */}
        <div style={{ flex: 1, position: 'relative' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#070707',
              border: '1.5px solid #fab50d',
              borderRadius: 9999,
              padding: '6px 16px',
              boxShadow: '0 0 16px rgba(250, 181, 13, 0.32)',
              gap: 10,
            }}
          >
            <Search style={{ width: 16, height: 16, color: '#fab50d', flexShrink: 0 }} />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                setShowSuggestions(true);
                setSelectedIndex(-1);
              }}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              onKeyDown={handleKeyDown}
              placeholder="Search 10K+ VEX Codes..."
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: '#f3f4f6',
                fontSize: 13,
                fontFamily: 'var(--font-sans)',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => {
                  onSearchChange('');
                  setShowSuggestions(false);
                }}
                style={{ background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', padding: '0 4px', fontSize: 12 }}
              >
                ✕
              </button>
            )}
          </div>

          {/* Auto-suggest dropdown */}
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div
              ref={dropdownRef}
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: '100%',
                marginTop: 8,
                background: '#0a0a0a',
                border: '1px solid rgba(250, 181, 13, 0.4)',
                borderRadius: 14,
                boxShadow: '0 16px 40px rgba(0, 0, 0, 0.95), 0 0 25px rgba(250, 181, 13, 0.25)',
                overflow: 'hidden',
                zIndex: 100,
                maxHeight: 300,
                overflowY: 'auto',
              }}
            >
              <div
                style={{
                  padding: '8px 14px',
                  background: '#121212',
                  fontSize: 11,
                  textTransform: 'uppercase',
                  fontWeight: 700,
                  color: '#fab50d',
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderBottom: '1px solid #222',
                }}
              >
                <span>Predicted VEX Codes</span>
                <span>Press Enter to Expand</span>
              </div>
              {filteredSuggestions.map((item, idx) => (
                <div
                  key={item.id}
                  onMouseDown={() => {
                    onSelectSnippet(item);
                    setShowSuggestions(false);
                  }}
                  style={{
                    padding: '10px 16px',
                    cursor: 'pointer',
                    borderBottom: '1px solid #161616',
                    background: idx === selectedIndex ? 'rgba(250, 181, 13, 0.18)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>{item.title}</span>
                      <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 4, background: 'rgba(250, 181, 13, 0.12)', color: '#fab50d', border: '1px solid rgba(250, 181, 13, 0.35)', fontFamily: 'var(--font-mono)' }}>
                        {item.node_type || 'Attribute Wrangle'}
                      </span>
                    </div>
                    <div style={{ fontSize: 11, color: '#888', marginTop: 3 }}>
                      {item.purpose || item.description}
                    </div>
                  </div>
                  <span style={{ fontSize: 13, color: '#fab50d', fontFamily: 'var(--font-mono)' }}>➔</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: KV Badge, Window Controls & Indicator */}
      <div className="no-drag" style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
        {/* KV Badge */}
        <div
          onClick={onOpenMyCodes}
          title="Kahan Vala - My Codes"
          style={{
            width: 32,
            height: 32,
            borderRadius: 9999,
            background: '#121212',
            border: '1.5px solid rgba(250, 181, 13, 0.55)',
            color: '#fab50d',
            fontSize: 12,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          KV
        </div>

        {/* Window controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            onClick={handleMinimize}
            style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: '#9ca3af', borderRadius: 6, cursor: 'pointer' }}
          >
            <Minus style={{ width: 14, height: 14 }} />
          </button>
          <button
            onClick={handleMaximize}
            style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: '#9ca3af', borderRadius: 6, cursor: 'pointer' }}
          >
            <Square style={{ width: 12, height: 12 }} />
          </button>
          <button
            onClick={handleClose}
            style={{ width: 30, height: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'transparent', border: 'none', color: '#9ca3af', borderRadius: 6, cursor: 'pointer' }}
          >
            <X style={{ width: 14, height: 14 }} />
          </button>
        </div>
      </div>
    </header>
  );
}
