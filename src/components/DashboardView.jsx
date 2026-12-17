import React from 'react';
import { BookOpen, Sparkles, Bookmark, Star, Cpu, ArrowRight, Sun } from 'lucide-react';

export function DashboardView({
  totalCount,
  myCodesCount,
  favoritesCount,
  onNavigate,
  recentSnippets,
  onSelectSnippet,
}) {
  return (
    <div
      className="select-none"
      style={{
        flex: 1,
        padding: '24px 28px',
        overflowY: 'auto',
        backgroundColor: '#000000',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      {/* Welcome Banner */}
      <div
        style={{
          position: 'relative',
          borderRadius: 16,
          background: 'linear-gradient(135deg, #121212 0%, #080808 60%, #000000 100%)',
          border: '1px solid rgba(250, 181, 13, 0.3)',
          padding: '26px 30px',
          overflow: 'hidden',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.7), 0 0 20px rgba(250, 181, 13, 0.08)',
        }}
      >
        <div style={{ maxWidth: 640 }}>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 14px',
              borderRadius: 9999,
              background: 'rgba(250, 181, 13, 0.1)',
              border: '1px solid rgba(250, 181, 13, 0.35)',
              color: '#fab50d',
              fontSize: 11,
              fontWeight: 800,
              marginBottom: 12,
            }}
          >
            <span className="gpu-pulse-dot"></span>
            <span>OFFLINE LOCAL GPU COPILOT ACTIVE</span>
          </div>

          <h1 style={{ fontSize: 26, fontWeight: 900, color: '#ffffff', letterSpacing: 0.5, marginBottom: 8 }}>
            Welcome to <span style={{ color: '#fab50d' }}>VEX Gen</span>
          </h1>

          <p style={{ fontSize: 13, color: '#9ca3af', lineHeight: 1.6, marginBottom: 20 }}>
            The next-generation Houdini VEX workspace powered by local quantized coding LLMs and a compressed SQLite library of over 10,000+ production-grade snippets across SOPs, POPs, DOPs, and CHOPs.
          </p>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <button
              onClick={() => onNavigate('generator')}
              className="btn-gold-gradient"
              style={{
                padding: '12px 22px',
                borderRadius: 12,
                fontSize: 13,
              }}
            >
              <Sparkles style={{ width: 15, height: 15, fill: '#000' }} />
              <span>Launch AI Generator</span>
            </button>

            <button
              onClick={() => onNavigate('library')}
              className="btn-outline-amber"
              style={{
                padding: '12px 22px',
                borderRadius: 12,
                fontSize: 13,
              }}
            >
              <BookOpen style={{ width: 15, height: 15, color: '#fab50d' }} />
              <span>Browse 10K+ Library</span>
            </button>

            <button
              onClick={() => onNavigate('hdris')}
              className="btn-outline-amber"
              style={{
                padding: '12px 22px',
                borderRadius: 12,
                fontSize: 13,
              }}
            >
              <Sun style={{ width: 15, height: 15, color: '#fab50d' }} />
              <span>4K HDRI Studio</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metrics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
        <div
          style={{
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#9ca3af' }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              INDEXED LIBRARY
            </span>
            <BookOpen style={{ width: 16, height: 16, color: '#fab50d' }} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#ffffff', margin: '10px 0 4px' }}>
            10,000+
          </div>
          <div style={{ fontSize: 11, color: '#666' }}>
            Curated SQLite recipes
          </div>
        </div>

        <div
          style={{
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#9ca3af' }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              MY SAVED CODES
            </span>
            <Bookmark style={{ width: 16, height: 16, color: '#fab50d' }} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#fab50d', margin: '10px 0 4px' }}>
            {myCodesCount}
          </div>
          <div style={{ fontSize: 11, color: '#666' }}>
            Auto-saved user snippets
          </div>
        </div>

        <div
          style={{
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#9ca3af' }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              FAVORITES
            </span>
            <Star style={{ width: 16, height: 16, color: '#fab50d' }} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: '#ffffff', margin: '10px 0 4px' }}>
            {favoritesCount}
          </div>
          <div style={{ fontSize: 11, color: '#666' }}>
            Starred quick references
          </div>
        </div>

        <div
          style={{
            padding: '18px 20px',
            borderRadius: 14,
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', color: '#9ca3af' }}>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 0.5, fontFamily: 'var(--font-mono)' }}>
              INFERENCE ENGINE
            </span>
            <Cpu style={{ width: 16, height: 16, color: '#fab50d' }} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#4ade80', margin: '16px 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: 9999, background: '#4ade80', display: 'inline-block' }}></span>
            <span>GPU ONLINE</span>
          </div>
          <div style={{ fontSize: 11, color: '#666' }}>
            Zero cloud latency
          </div>
        </div>
      </div>

      {/* Featured Starter Algorithms */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <h2 style={{ fontSize: 12, fontWeight: 800, color: '#d1d5db', letterSpacing: 0.8, textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>
            Featured Production Algorithms
          </h2>
          <button
            onClick={() => onNavigate('library')}
            style={{ background: 'transparent', border: 'none', color: '#fab50d', fontSize: 12, fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <span>View All</span>
            <ArrowRight style={{ width: 14, height: 14 }} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {recentSnippets.slice(0, 6).map((item) => (
            <div
              key={item.id}
              onClick={() => {
                onSelectSnippet(item);
                onNavigate('generator');
              }}
              style={{
                padding: '16px 18px',
                borderRadius: 14,
                backgroundColor: '#080808',
                border: '1px solid #1c1c1c',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#fab50d';
                e.currentTarget.style.boxShadow = '0 0 16px rgba(250, 181, 13, 0.2)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#1c1c1c';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#ffffff' }}>
                    {item.title}
                  </span>
                  <span style={{ fontSize: 10, padding: '2px 8px', borderRadius: 4, background: 'rgba(250, 181, 13, 0.1)', color: '#fab50d', border: '1px solid rgba(250, 181, 13, 0.3)', fontFamily: 'var(--font-mono)' }}>
                    {item.context}
                  </span>
                </div>
                <p style={{ fontSize: 11, color: '#888888', lineHeight: 1.5 }}>
                  {item.purpose}
                </p>
              </div>

              <div style={{ marginTop: 14, paddingTop: 10, borderTop: '1px solid #141414', display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: '#666', fontFamily: 'var(--font-mono)' }}>
                <span>{item.node_type}</span>
                <span style={{ color: '#fab50d', fontWeight: 700 }}>Load ➔</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
