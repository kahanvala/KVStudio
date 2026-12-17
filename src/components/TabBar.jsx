import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Plus,
  Layers,
  Sparkles,
  BookOpen,
  Sun,
  KanbanSquare,
  ChevronDown,
} from 'lucide-react';

export function TabBar({
  tabs,
  activeTabId,
  onSelectTab,
  onCloseTab,
  onNewTab,
}) {
  const [showNewTabMenu, setShowNewTabMenu] = useState(false);
  const menuRef = useRef(null);
  const buttonRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        buttonRef.current &&
        !buttonRef.current.contains(event.target)
      ) {
        setShowNewTabMenu(false);
      }
    }
    if (showNewTabMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNewTabMenu]);

  const getTabIcon = (type) => {
    switch (type) {
      case 'canvas':
        return <Layers style={{ width: 14, height: 14, color: '#38bdf8' }} />;
      case 'tracker':
        return <KanbanSquare style={{ width: 14, height: 14, color: '#10b981' }} />;
      case 'generator':
        return <Sparkles style={{ width: 14, height: 14, color: '#fab50d' }} />;
      case 'library':
        return <BookOpen style={{ width: 14, height: 14, color: '#a855f7' }} />;
      case 'hdris':
        return <Sun style={{ width: 14, height: 14, color: '#f97316' }} />;
      default:
        return <Layers style={{ width: 14, height: 14, color: '#fab50d' }} />;
    }
  };

  const newTabOptions = [
    { type: 'canvas', label: 'KV Studio Canvas (Procedural Board)', icon: Layers, color: '#38bdf8' },
    { type: 'tracker', label: 'Project & Shot Tracker', icon: KanbanSquare, color: '#10b981' },
    { type: 'generator', label: 'AI VEX Generator', icon: Sparkles, color: '#fab50d' },
    { type: 'library', label: 'VEX Library (10K+)', icon: BookOpen, color: '#a855f7' },
    { type: 'hdris', label: 'HDRI Library (4K)', icon: Sun, color: '#f97316' },
  ];

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        backgroundColor: '#070707',
        borderBottom: '1px solid rgba(250, 181, 13, 0.25)',
        height: 38,
        padding: '0 8px',
        gap: 6,
        userSelect: 'none',
        position: 'relative',
        zIndex: 500,
        overflow: 'visible',
      }}
    >
      {/* Scrollable Tabs List - Only tabs inside this container */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          flex: 1,
          overflowX: 'auto',
          overflowY: 'hidden',
          scrollbarWidth: 'none',
          minWidth: 0,
        }}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                borderRadius: '8px 8px 0 0',
                backgroundColor: isActive ? '#141414' : 'transparent',
                borderTop: isActive ? '2px solid #fab50d' : '2px solid transparent',
                borderLeft: isActive ? '1px solid #262626' : '1px solid transparent',
                borderRight: isActive ? '1px solid #262626' : '1px solid transparent',
                borderBottom: isActive ? '1px solid #141414' : 'none',
                color: isActive ? '#ffffff' : '#888888',
                fontSize: 12,
                fontWeight: isActive ? 700 : 500,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                whiteSpace: 'nowrap',
                maxWidth: 240,
                flexShrink: 0,
              }}
            >
              {getTabIcon(tab.type)}
              <span
                style={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {tab.title}
              </span>
              {tabs.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onCloseTab(tab.id);
                  }}
                  title="Close Tab"
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 2,
                    borderRadius: 4,
                    color: '#666',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = '#ef4444')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = '#666')}
                >
                  <X style={{ width: 12, height: 12 }} />
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Plus / New Tab Button - OUTSIDE the scroll container */}
      <div style={{ position: 'relative', flexShrink: 0, zIndex: 1000 }}>
        <button
          ref={buttonRef}
          onClick={() => setShowNewTabMenu((prev) => !prev)}
          title="Open New Tab"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            padding: '5px 8px',
            borderRadius: 6,
            backgroundColor: showNewTabMenu ? 'rgba(250, 181, 13, 0.25)' : '#121212',
            border: '1px solid rgba(250, 181, 13, 0.45)',
            color: '#fab50d',
            fontSize: 11,
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <Plus style={{ width: 13, height: 13 }} />
          <ChevronDown style={{ width: 11, height: 11 }} />
        </button>

        {/* Dropdown Menu - Floats completely outside above the main area */}
        {showNewTabMenu && (
          <div
            ref={menuRef}
            style={{
              position: 'absolute',
              top: 'calc(100% + 6px)',
              left: 0,
              backgroundColor: '#0d0d0f',
              border: '1.5px solid rgba(250, 181, 13, 0.5)',
              borderRadius: 10,
              padding: '8px 0',
              width: 270,
              boxShadow: '0 16px 48px rgba(0, 0, 0, 0.95), 0 0 20px rgba(250, 181, 13, 0.15)',
              zIndex: 999999,
            }}
          >
            <div
              style={{
                fontSize: 10,
                fontWeight: 800,
                color: '#888888',
                textTransform: 'uppercase',
                padding: '4px 14px 8px 14px',
                fontFamily: 'var(--font-mono)',
                letterSpacing: 0.6,
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                marginBottom: 4,
              }}
            >
              OPEN WORKFLOW TAB
            </div>
            {newTabOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.type}
                  onClick={() => {
                    onNewTab(opt.type, opt.label);
                    setShowNewTabMenu(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '9px 14px',
                    background: 'none',
                    border: 'none',
                    color: '#e2e8f0',
                    fontSize: 12.5,
                    fontWeight: 600,
                    textAlign: 'left',
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(250, 181, 13, 0.15)';
                    e.currentTarget.style.color = '#fab50d';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                    e.currentTarget.style.color = '#e2e8f0';
                  }}
                >
                  <Icon style={{ width: 16, height: 16, color: opt.color, flexShrink: 0 }} />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right Studio Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, paddingRight: 6, flexShrink: 0 }}>
        <span
          style={{
            fontSize: 10,
            fontWeight: 800,
            color: '#fab50d',
            letterSpacing: 1,
            textTransform: 'uppercase',
            fontFamily: 'var(--font-mono)',
          }}
        >
          KV STUDIO CANVAS ENGINE
        </span>
      </div>
    </div>
  );
}

export default TabBar;
