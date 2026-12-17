import React from 'react';
import { BookOpen, Sparkles, Sun, Layers, KanbanSquare, Settings } from 'lucide-react';

export function Sidebar({ currentTab, onTabChange, onOpenGpuModal, width = 210 }) {
  const isCompact = width < 140;

  const navItems = [
    { id: 'canvas', label: 'KV Studio Canvas', icon: Layers, color: '#38bdf8' },
    { id: 'tracker', label: 'Project Tracker', icon: KanbanSquare, color: '#10b981' },
    { id: 'library', label: 'VEX Library', icon: BookOpen, color: '#a855f7' },
    { id: 'hdris', label: 'HDRI Library', icon: Sun, color: '#f97316' },
    { id: 'generator', label: 'AI Generator', icon: Sparkles, color: '#fab50d' },
  ];

  return (
    <aside
      className="select-none"
      style={{
        width: width,
        backgroundColor: '#000000',
        borderRight: '1px solid rgba(250, 181, 13, 0.22)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: isCompact ? '16px 8px' : '20px 12px',
        flexShrink: 0,
        transition: 'width 0.05s ease',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              title={item.label}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: isCompact ? 'center' : 'flex-start',
                gap: 12,
                padding: isCompact ? '10px 0' : '11px 16px',
                borderRadius: 12,
                fontSize: 13,
                fontWeight: 600,
                border: isActive ? '1px solid #fab50d' : '1px solid transparent',
                backgroundColor: isActive ? 'rgba(250, 181, 13, 0.12)' : 'transparent',
                color: isActive ? '#fab50d' : '#9ca3af',
                cursor: 'pointer',
                boxShadow: isActive ? '0 0 16px rgba(250, 181, 13, 0.25)' : 'none',
                transition: 'all 0.15s ease',
                textAlign: 'left',
              }}
            >
              <Icon style={{ width: 18, height: 18, flexShrink: 0, color: isActive ? '#fab50d' : '#888' }} />
              {!isCompact && <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>}
            </button>
          );
        })}
      </div>

      {/* Bottom GPU status capsule */}
      <div style={{ paddingTop: 16, borderTop: '1px solid rgba(250, 181, 13, 0.15)' }}>
        <div
          onClick={onOpenGpuModal}
          title="LOCAL GPU Status"
          style={{
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.35)',
            borderRadius: 14,
            padding: isCompact ? '10px 6px' : '14px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: isCompact ? 'center' : 'space-between',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          {!isCompact && (
            <div>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#f3f4f6', letterSpacing: 0.5 }}>
                LOCAL GPU
              </div>
              <div style={{ fontSize: 10, color: '#888', fontFamily: 'var(--font-mono)', marginTop: 2 }}>
                STATUS
              </div>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <span className="gpu-pulse-dot"></span>
          </div>
        </div>
      </div>
    </aside>
  );
}
export default Sidebar;
