import React, { useState } from 'react';
import { Bookmark, Star, Trash2, Edit2, Copy, Check, Search, X } from 'lucide-react';
import { highlightVex } from '../services/vexHighlighter';

export function MyCodesModal({
  isOpen,
  onClose,
  myCodes,
  onSelectSnippet,
  onDeleteSnippet,
  onToggleFavorite,
  onUpdateSnippet,
}) {
  const [search, setSearch] = useState('');
  const [filterFavOnly, setFilterFavOnly] = useState(false);
  const [selectedItem, setSelectedItem] = useState(myCodes[0] || null);
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  if (!isOpen) return null;

  const filteredCodes = myCodes.filter((c) => {
    if (filterFavOnly && !c.is_favorite) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      c.title.toLowerCase().includes(q) ||
      c.code?.toLowerCase().includes(q) ||
      c.purpose?.toLowerCase().includes(q)
    );
  });

  const active = selectedItem || filteredCodes[0];

  const handleStartRename = (item) => {
    setEditingId(item.id);
    setEditTitle(item.title);
  };

  const handleSaveRename = (id) => {
    if (editTitle.trim()) {
      onUpdateSnippet(id, { title: editTitle.trim() });
    }
    setEditingId(null);
  };

  const handleCopyCode = async (item) => {
    if (window.electronAPI?.copyToClipboard) {
      await window.electronAPI.copyToClipboard(item.code);
    } else {
      await navigator.clipboard.writeText(item.code);
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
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
          width: 920,
          maxWidth: '92vw',
          height: 620,
          maxHeight: '85vh',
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
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <Bookmark style={{ width: 20, height: 20, color: '#fab50d' }} />
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 800, color: '#ffffff' }}>
                My Codes & Auto-Saved Snippets
              </h2>
              <p style={{ fontSize: 12, color: '#888888', marginTop: 2 }}>
                Persistent offline local database storage of your custom and AI-generated VEX recipes.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{ width: 32, height: 32, borderRadius: 8, background: '#161616', border: '1px solid #282828', color: '#999', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
          >
            <X style={{ width: 16, height: 16 }} />
          </button>
        </div>

        {/* Toolbar */}
        <div
          style={{
            padding: '12px 24px',
            backgroundColor: '#0a0a0a',
            borderBottom: '1px solid rgba(250, 181, 13, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <div style={{ position: 'relative', flex: 1, maxWidth: 420 }}>
            <Search style={{ width: 14, height: 14, color: '#888', position: 'absolute', left: 12, top: 10 }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search your saved codes..."
              style={{
                width: '100%',
                backgroundColor: '#121212',
                border: '1px solid #333',
                borderRadius: 9999,
                padding: '7px 16px 7px 34px',
                fontSize: 12,
                color: '#fff',
                outline: 'none',
              }}
            />
          </div>

          <button
            onClick={() => setFilterFavOnly(!filterFavOnly)}
            style={{
              padding: '6px 16px',
              borderRadius: 9999,
              fontSize: 12,
              fontWeight: 700,
              border: filterFavOnly ? '1px solid #fab50d' : '1px solid #333',
              backgroundColor: filterFavOnly ? '#fab50d' : '#141414',
              color: filterFavOnly ? '#000000' : '#ccc',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Star style={{ width: 14, height: 14, fill: filterFavOnly ? '#000' : 'none' }} />
            <span>Favorites Only ({myCodes.filter((c) => c.is_favorite).length})</span>
          </button>
        </div>

        {/* Content Split */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Left: Snippets List */}
          <div
            style={{
              width: 320,
              borderRight: '1px solid rgba(250, 181, 13, 0.15)',
              padding: 14,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              backgroundColor: '#050505',
            }}
          >
            {filteredCodes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 10px', color: '#666', fontSize: 12 }}>
                No saved codes found. Generate code or star library recipes to save them here!
              </div>
            ) : (
              filteredCodes.map((item) => {
                const isSelected = active?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedItem(item)}
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      border: isSelected ? '1px solid #fab50d' : '1px solid #1a1a1a',
                      backgroundColor: isSelected ? '#141414' : '#0c0c0c',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      {editingId === item.id ? (
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          onBlur={() => handleSaveRename(item.id)}
                          onKeyDown={(e) => e.key === 'Enter' && handleSaveRename(item.id)}
                          autoFocus
                          style={{
                            width: '100%',
                            background: '#1a1a1a',
                            border: '1px solid #fab50d',
                            fontSize: 12,
                            fontWeight: 700,
                            color: '#fff',
                            padding: '2px 6px',
                            borderRadius: 4,
                            outline: 'none',
                          }}
                        />
                      ) : (
                        <span style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#fab50d' : '#f3f4f6', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 190 }}>
                          {item.title}
                        </span>
                      )}

                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(item.id, true);
                          }}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
                        >
                          <Star style={{ width: 14, height: 14, color: item.is_favorite ? '#fab50d' : '#555', fill: item.is_favorite ? '#fab50d' : 'transparent' }} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleStartRename(item);
                          }}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, color: '#666' }}
                        >
                          <Edit2 style={{ width: 14, height: 14 }} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteSnippet(item.id);
                          }}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, color: '#666' }}
                        >
                          <Trash2 style={{ width: 14, height: 14 }} />
                        </button>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, fontSize: 10, color: '#666', fontFamily: 'var(--font-mono)' }}>
                      <span style={{ color: '#fab50d' }}>{item.context || 'SOPs'}</span>
                      <span>•</span>
                      <span>{item.node_type || 'Attribute Wrangle'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right: Code Details */}
          <div style={{ flex: 1, padding: '20px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', overflowY: 'auto', backgroundColor: '#020202' }}>
            {active ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: 12, borderBottom: '1px solid #1a1a1a', marginBottom: 14 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 800, color: '#ffffff' }}>{active.title}</h3>
                    <p style={{ fontSize: 12, color: '#888888', marginTop: 4 }}>
                      {active.purpose || active.description || 'Custom VEX Code snippet'}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <button onClick={() => handleCopyCode(active)} className="btn-outline-amber" style={{ padding: '7px 14px', borderRadius: 8, fontSize: 12 }}>
                      {copiedId === active.id ? (
                        <>
                          <Check style={{ width: 14, height: 14, color: '#4ade80' }} />
                          <span style={{ color: '#4ade80' }}>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy style={{ width: 14, height: 14, color: '#fab50d' }} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        onSelectSnippet(active);
                        onClose();
                      }}
                      className="btn-gold-gradient"
                      style={{ padding: '7px 16px', borderRadius: 8, fontSize: 12 }}
                    >
                      Load into Editor
                    </button>
                  </div>
                </div>

                {/* Code Block */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: '#000000',
                    border: '1px solid #1a1a1a',
                    borderRadius: 12,
                    padding: 16,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 12,
                    lineHeight: 1.6,
                    whiteSpace: 'pre',
                    overflowY: 'auto',
                  }}
                  dangerouslySetInnerHTML={{ __html: highlightVex(active.code) }}
                />
              </div>
            ) : (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 13 }}>
                Select a code snippet from the left panel to preview.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
