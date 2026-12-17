import React, { useState, useEffect } from 'react';
import {
  Folder,
  ChevronRight,
  ChevronDown,
  Search,
  Star,
  Activity,
  Box,
  Sparkles,
  Cpu,
  Camera,
  Binary,
  Layers,
  Cloud,
  Zap,
  Droplets,
  Database,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Info,
} from 'lucide-react';
import { highlightVex } from '../services/vexHighlighter';
import {
  searchSnippets,
  getSearchCount,
  getFolderCount,
  CATEGORY_TOTALS,
} from '../services/db';

export function FullLibraryView({
  categories,
  onSelectSnippet,
  onQuickInsert,
  onToggleFavorite,
  activeFilter,
  onFilterChange,
  onSendToCanvas,
}) {
  const [openFolder, setOpenFolder] = useState('ALL');
  const [selectedItem, setSelectedItem] = useState(null);
  const [filterQuery, setFilterQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageSize = 50;

  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(10000);
  const [isLoading, setIsLoading] = useState(false);
  const [jumpId, setJumpId] = useState('');
  const [jumpPage, setJumpPage] = useState('');
  const [showDbInfo, setShowDbInfo] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedPath, setCopiedPath] = useState(false);

  const iconMap = {
    'ALL': Database,
    'Molding': Layers,
    'Cosmic & Sci-Fi': Sparkles,
    'Energy & Magic': Zap,
    'Nature & Weather': Cloud,
    'ASMR & Satisfying': Layers,
    'Destruction & Impact': Cpu,
    'Fluids & Liquids': Droplets,
    'Procedural & Biological': Box,
    'Deformers & Noise': Activity,
    'Geometry Manipulation': Box,
    'Particles (POPs)': Sparkles,
    'Dynamics (DOPs)': Cpu,
    'Camera & Vectors': Camera,
    'Math & Trigonometry': Binary,
    'Volumetrics & Fields': Cloud,
  };

  // Reset page when folder, context, or query changes
  useEffect(() => {
    setPage(1);
  }, [openFolder, activeFilter, filterQuery]);

  // Fetch from SQLite dynamically
  useEffect(() => {
    let active = true;
    async function loadSnippets() {
      setIsLoading(true);
      const cat = openFolder === 'ALL' ? '' : openFolder;
      const ctx = activeFilter === 'ALL' ? '' : activeFilter;

      try {
        const [fetched, count] = await Promise.all([
          searchSnippets({
            query: filterQuery,
            context: ctx,
            category: cat,
            limit: pageSize,
            offset: (page - 1) * pageSize,
          }),
          getSearchCount({
            query: filterQuery,
            context: ctx,
            category: cat,
          }),
        ]);

        if (active) {
          setItems(fetched);
          setTotalCount(count);
          if (fetched.length > 0) {
            setSelectedItem((prev) => {
              if (prev && fetched.some((f) => f.id === prev.id)) return prev;
              return fetched[0];
            });
          } else {
            setSelectedItem(null);
          }
          setIsLoading(false);
        }
      } catch (err) {
        console.error('Error fetching snippets in FullLibraryView:', err);
        if (active) setIsLoading(false);
      }
    }

    loadSnippets();
    return () => {
      active = false;
    };
  }, [openFolder, activeFilter, filterQuery, page]);

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  const handleJumpToId = async (e) => {
    e?.preventDefault();
    const clean = jumpId.trim().replace(/^#/, '');
    const num = parseInt(clean, 10);
    if (!isNaN(num) && num >= 1 && num <= 10000) {
      setFilterQuery(String(num));
      setJumpId('');
    }
  };

  const handleJumpToPage = (e) => {
    e?.preventDefault();
    const p = parseInt(jumpPage.trim(), 10);
    if (!isNaN(p) && p >= 1 && p <= totalPages) {
      setPage(p);
      setJumpPage('');
    }
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyDbPath = () => {
    navigator.clipboard.writeText('d:\\KV House\\VEX Gen\\public\\vex_library.db');
    setCopiedPath(true);
    setTimeout(() => setCopiedPath(false), 2000);
  };

  const allFolders = [
    { name: 'ALL', label: 'All Task Folders', count: 10000, indexedCount: '10,000' },
    { name: 'Molding', label: 'Molding', count: 750, indexedCount: '750', isNew: true },
    { name: 'Cosmic & Sci-Fi', label: 'Cosmic & Sci-Fi', count: 800, indexedCount: '800' },
    { name: 'Energy & Magic', label: 'Energy & Magic', count: 750, indexedCount: '750' },
    { name: 'Nature & Weather', label: 'Nature & Weather', count: 800, indexedCount: '800' },
    { name: 'ASMR & Satisfying', label: 'ASMR & Satisfying', count: 750, indexedCount: '750' },
    { name: 'Procedural & Biological', label: 'Procedural & Biological', count: 800, indexedCount: '800' },
    { name: 'Geometry Manipulation', label: 'Geometry Manipulation', count: 750, indexedCount: '750' },
    { name: 'Particles (POPs)', label: 'Particles (POPs)', count: 800, indexedCount: '800' },
    { name: 'Dynamics (DOPs)', label: 'Dynamics (DOPs)', count: 750, indexedCount: '750' },
    { name: 'Destruction & Impact', label: 'Destruction & Impact', count: 700, indexedCount: '700' },
    { name: 'Fluids & Liquids', label: 'Fluids & Liquids', count: 600, indexedCount: '600' },
    { name: 'Deformers & Noise', label: 'Deformers & Noise', count: 650, indexedCount: '650' },
    { name: 'Volumetrics & Fields', label: 'Volumetrics & Fields', count: 550, indexedCount: '550' },
    { name: 'Camera & Vectors', label: 'Camera & Vectors', count: 275, indexedCount: '275' },
    { name: 'Math & Trigonometry', label: 'Math & Trigonometry', count: 275, indexedCount: '275' },
  ];

  return (
    <div
      className="select-none"
      style={{
        flex: 1,
        padding: '20px 24px',
        overflow: 'hidden',
        backgroundColor: '#000000',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Top Header & Search */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 14,
          borderBottom: '1px solid rgba(250, 181, 13, 0.22)',
          marginBottom: 14,
          gap: 16,
        }}
      >
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#fab50d' }}>10K+</span>
            <span>Organized VEX Library</span>
            <span
              style={{
                fontSize: 10,
                padding: '2px 8px',
                borderRadius: 9999,
                background: 'rgba(250, 181, 13, 0.15)',
                color: '#fab50d',
                border: '1px solid rgba(250, 181, 13, 0.3)',
                fontFamily: 'var(--font-mono)',
              }}
            >
              10,000 CODES INDEXED
            </span>
          </h2>
          <p style={{ fontSize: 12, color: '#888888', marginTop: 3 }}>
            Complete 10,000 Houdini VEX catalog stored in local SQLite. Fast offline indexing across SOPs, POPs, DOPs, CHOPs.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Database Info Button */}
          <button
            onClick={() => setShowDbInfo(!showDbInfo)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 8,
              backgroundColor: showDbInfo ? '#fab50d' : '#111111',
              color: showDbInfo ? '#000000' : '#fab50d',
              border: '1px solid rgba(250, 181, 13, 0.4)',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
          >
            <Database style={{ width: 13, height: 13 }} />
            <span>DB File & Info</span>
          </button>

          {/* Fast Context Filter Pills */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              background: '#090909',
              border: '1px solid rgba(250, 181, 13, 0.3)',
              borderRadius: 9999,
              padding: 3,
            }}
          >
            {['ALL', 'SOPs', 'POPs', 'DOPs', 'CHOPs'].map((c) => {
              const isSelected = (!activeFilter && c === 'ALL') || activeFilter === c;
              return (
                <button
                  key={c}
                  onClick={() => onFilterChange(c === 'ALL' ? '' : c)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 9999,
                    fontSize: 11,
                    fontWeight: 700,
                    border: 'none',
                    cursor: 'pointer',
                    backgroundColor: isSelected ? '#fab50d' : 'transparent',
                    color: isSelected ? '#000000' : '#9ca3af',
                    boxShadow: isSelected ? '0 0 10px rgba(250, 181, 13, 0.4)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {c}
                </button>
              );
            })}
          </div>

          {/* Search Box */}
          <div style={{ position: 'relative', width: 230 }}>
            <Search style={{ width: 13, height: 13, color: '#fab50d', position: 'absolute', left: 12, top: 9 }} />
            <input
              type="text"
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              placeholder="Search or ID # (e.g. 500000)..."
              style={{
                width: '100%',
                backgroundColor: '#0a0a0a',
                border: '1px solid rgba(250, 181, 13, 0.45)',
                borderRadius: 9999,
                padding: '6px 14px 6px 32px',
                fontSize: 11,
                color: '#ffffff',
                outline: 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* Database Info Dropdown / Banner */}
      {showDbInfo && (
        <div
          style={{
            marginBottom: 14,
            padding: '12px 18px',
            borderRadius: 10,
            backgroundColor: '#0a0a0a',
            border: '1px solid #fab50d',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxShadow: '0 4px 20px rgba(250, 181, 13, 0.15)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <Database style={{ width: 22, height: 22, color: '#fab50d', flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span>Local SQLite Database File:</span>
                <span style={{ color: '#fab50d', fontFamily: 'var(--font-mono)' }}>vex_library.db (28.37 MB)</span>
                <span style={{ fontSize: 10, background: '#181818', padding: '2px 6px', borderRadius: 4, color: '#4ade80' }}>
                  100% Offline Active
                </span>
              </div>
              <div style={{ fontSize: 11, color: '#888', marginTop: 2, fontFamily: 'var(--font-mono)' }}>
                Physical Path: d:\KV House\VEX Gen\public\vex_library.db &nbsp;•&nbsp; 10,000 Indexed Recipes &nbsp;•&nbsp; Latency: &lt; 1.0ms
              </div>
            </div>
          </div>
          <button
            onClick={handleCopyDbPath}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 6,
              background: '#161616',
              border: '1px solid rgba(250, 181, 13, 0.3)',
              color: '#fab50d',
              fontSize: 11,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {copiedPath ? <Check style={{ width: 13, height: 13, color: '#4ade80' }} /> : <Copy style={{ width: 13, height: 13 }} />}
            <span>{copiedPath ? 'Path Copied!' : 'Copy DB Path'}</span>
          </button>
        </div>
      )}

      {/* Main 3-Column Split */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '270px 1.1fr 1.2fr', gap: 16, overflow: 'hidden' }}>
        {/* Column 1: Task-based Folders with Exact Counts */}
        <div
          style={{
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            borderRadius: 14,
            padding: 12,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', letterSpacing: 0.6, color: '#888', padding: '4px 8px', fontFamily: 'var(--font-mono)' }}>
            TASK FOLDERS (10,000 CODES)
          </div>

          {allFolders.map((cat) => {
            const Icon = iconMap[cat.name] || Folder;
            const isOpen = openFolder === cat.name;

            return (
              <div
                key={cat.name}
                onClick={() => setOpenFolder(cat.name)}
                style={{
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: isOpen ? '1px solid #fab50d' : '1px solid #1a1a1a',
                  backgroundColor: isOpen ? 'rgba(250, 181, 13, 0.12)' : '#0b0b0b',
                  color: isOpen ? '#fab50d' : '#d1d5db',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  boxShadow: isOpen ? '0 0 12px rgba(250, 181, 13, 0.18)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                  <Icon style={{ width: 15, height: 15, flexShrink: 0, color: isOpen ? '#fab50d' : '#888' }} />
                  <span style={{ fontSize: 12, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {cat.label}
                  </span>
                  {cat.isNew && (
                    <span
                      style={{
                        fontSize: 9,
                        fontWeight: 900,
                        backgroundColor: '#fab50d',
                        color: '#000000',
                        padding: '1px 5px',
                        borderRadius: 3,
                        fontFamily: 'var(--font-mono)',
                        flexShrink: 0,
                      }}
                    >
                      NEW
                    </span>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                      color: isOpen ? '#fab50d' : '#777',
                      background: isOpen ? 'rgba(250, 181, 13, 0.2)' : '#141414',
                      padding: '2px 6px',
                      borderRadius: 4,
                    }}
                  >
                    {cat.count.toLocaleString()}
                  </span>
                  {isOpen ? (
                    <ChevronDown style={{ width: 14, height: 14, color: '#fab50d', flexShrink: 0 }} />
                  ) : (
                    <ChevronRight style={{ width: 14, height: 14, color: '#444', flexShrink: 0 }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Column 2: Filtered Snippet List with Pagination & Jump */}
        <div
          style={{
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            borderRadius: 14,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          {/* Header of Column 2 */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11,
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: 0.6,
              color: '#888',
              padding: '4px 6px 10px',
              borderBottom: '1px solid #181818',
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span style={{ color: '#eee' }}>
              {openFolder === 'ALL' ? 'ALL 10,000 CODES' : openFolder}
            </span>
            <span style={{ color: '#fab50d', fontWeight: 900 }}>
              {totalCount.toLocaleString()} Codes Available
            </span>
          </div>

          {/* Jump to Snippet ID / Jump to Page Controls */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              padding: '8px 0',
              borderBottom: '1px solid #141414',
            }}
          >
            {/* Jump to ID Form */}
            <form onSubmit={handleJumpToId} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 10, color: '#777', fontFamily: 'var(--font-mono)' }}>Jump ID:</span>
              <input
                type="text"
                value={jumpId}
                onChange={(e) => setJumpId(e.target.value)}
                placeholder="1–10000"
                style={{
                  width: 80,
                  backgroundColor: '#121212',
                  border: '1px solid #282828',
                  borderRadius: 4,
                  padding: '3px 6px',
                  fontSize: 11,
                  color: '#fab50d',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '3px 8px',
                  borderRadius: 4,
                  backgroundColor: '#181818',
                  border: '1px solid rgba(250, 181, 13, 0.3)',
                  color: '#fab50d',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Go
              </button>
            </form>

            {/* Jump to Page Form */}
            <form onSubmit={handleJumpToPage} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ fontSize: 10, color: '#777', fontFamily: 'var(--font-mono)' }}>Page:</span>
              <input
                type="text"
                value={jumpPage}
                onChange={(e) => setJumpPage(e.target.value)}
                placeholder={`${page}/${totalPages}`}
                style={{
                  width: 55,
                  backgroundColor: '#121212',
                  border: '1px solid #282828',
                  borderRadius: 4,
                  padding: '3px 6px',
                  fontSize: 11,
                  color: '#fab50d',
                  fontFamily: 'var(--font-mono)',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  padding: '3px 8px',
                  borderRadius: 4,
                  backgroundColor: '#181818',
                  border: '1px solid rgba(250, 181, 13, 0.3)',
                  color: '#fab50d',
                  fontSize: 10,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                Go
              </button>
            </form>
          </div>

          {/* Snippets List */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '8px 2px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#fab50d', fontSize: 12 }}>
                Querying 10,000 SQLite database...
              </div>
            ) : items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#666', fontSize: 12 }}>
                No snippets match this filter or ID.
              </div>
            ) : (
              items.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      setSelectedItem(item);
                      onSelectSnippet?.(item);
                    }}
                    style={{
                      padding: '10px 14px',
                      borderRadius: 10,
                      border: isSelected ? '1px solid #fab50d' : '1px solid #1a1a1a',
                      backgroundColor: isSelected ? '#141414' : '#090909',
                      cursor: 'pointer',
                      boxShadow: isSelected ? '0 0 12px rgba(250, 181, 13, 0.18)' : 'none',
                      transition: 'all 0.12s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: isSelected ? '#fab50d' : '#f3f4f6',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          maxWidth: 240,
                        }}
                      >
                        {item.title}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleFavorite?.(item.id);
                        }}
                        style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2 }}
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

                    <p
                      style={{
                        fontSize: 11,
                        color: '#888888',
                        lineHeight: 1.35,
                        margin: '2px 0 6px',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {item.purpose || item.description}
                    </p>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10, color: '#666', fontFamily: 'var(--font-mono)' }}>
                      <span
                        style={{
                          color: '#fab50d',
                          background: 'rgba(250, 181, 13, 0.1)',
                          padding: '1px 5px',
                          borderRadius: 3,
                          border: '1px solid rgba(250, 181, 13, 0.25)',
                        }}
                      >
                        {item.category}
                      </span>
                      <span>•</span>
                      <span style={{ color: '#bbb' }}>{item.context}</span>
                      <span>•</span>
                      <span>{item.node_type}</span>
                      <span>•</span>
                      <span>{item.run_over}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom Pagination Bar */}
          <div
            style={{
              paddingTop: 8,
              borderTop: '1px solid #181818',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
            }}
          >
            <span style={{ color: '#888', fontSize: 10 }}>
              {totalCount > 0 ? (
                <>
                  {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, totalCount).toLocaleString()} of {totalCount.toLocaleString()}
                </>
              ) : (
                '0 results'
              )}
            </span>

            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '4px 8px',
                  borderRadius: 4,
                  backgroundColor: page <= 1 ? '#0e0e0e' : '#1a1a1a',
                  color: page <= 1 ? '#444' : '#fab50d',
                  border: '1px solid #262626',
                  cursor: page <= 1 ? 'not-allowed' : 'pointer',
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                <ArrowLeft style={{ width: 11, height: 11 }} /> Prev
              </button>
              <span style={{ color: '#ccc', fontSize: 10 }}>
                {page} / {totalPages.toLocaleString()}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '4px 8px',
                  borderRadius: 4,
                  backgroundColor: page >= totalPages ? '#0e0e0e' : '#1a1a1a',
                  color: page >= totalPages ? '#444' : '#fab50d',
                  border: '1px solid #262626',
                  cursor: page >= totalPages ? 'not-allowed' : 'pointer',
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                Next <ArrowRight style={{ width: 11, height: 11 }} />
              </button>
            </div>
          </div>
        </div>

        {/* Column 3: Full Code & Suggested Node Flow Preview */}
        <div
          style={{
            backgroundColor: '#080808',
            border: '1px solid rgba(250, 181, 13, 0.25)',
            borderRadius: 14,
            padding: 16,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          {selectedItem ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Header with Title and Actions */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  paddingBottom: 10,
                  borderBottom: '1px solid #1a1a1a',
                  marginBottom: 10,
                  gap: 12,
                }}
              >
                <div>
                  <h3 style={{ fontSize: 14, fontWeight: 800, color: '#ffffff', lineHeight: 1.3 }}>
                    {selectedItem.title}
                  </h3>
                  <p style={{ fontSize: 11, color: '#888888', marginTop: 3 }}>
                    {selectedItem.purpose}
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <button
                    onClick={() => handleCopyCode(selectedItem.code)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '6px 10px',
                      borderRadius: 8,
                      backgroundColor: '#141414',
                      border: '1px solid rgba(250, 181, 13, 0.3)',
                      color: '#fab50d',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {copiedCode ? <Check style={{ width: 12, height: 12, color: '#4ade80' }} /> : <Copy style={{ width: 12, height: 12 }} />}
                    <span>{copiedCode ? 'Copied' : 'Copy'}</span>
                  </button>
                  <button
                    onClick={() => onQuickInsert?.(selectedItem)}
                    className="btn-gold-gradient"
                    style={{ padding: '6px 14px', borderRadius: 8, fontSize: 11, fontWeight: 800 }}
                  >
                    Quick Insert
                  </button>
                  {onSendToCanvas && (
                    <button
                      onClick={() => onSendToCanvas(selectedItem)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 8,
                        fontSize: 11,
                        fontWeight: 800,
                        backgroundColor: 'rgba(56, 189, 248, 0.15)',
                        border: '1px solid rgba(56, 189, 248, 0.45)',
                        color: '#38bdf8',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                      title="Send this VEX snippet as an interactive node onto KV Studio Canvas"
                    >
                      <Layers style={{ width: 12, height: 12 }} />
                      <span>Send to Canvas</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Node Setup Flow Summary */}
              <div
                style={{
                  padding: '7px 12px',
                  borderRadius: 8,
                  backgroundColor: '#0c0c0c',
                  border: '1px solid rgba(250, 181, 13, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 10,
                  marginBottom: 10,
                }}
              >
                <span style={{ color: '#fab50d', fontFamily: 'var(--font-mono)' }}>
                  [{selectedItem.inputs?.[0] || 'Input Geometry'}]
                </span>
                <span style={{ color: '#555', fontFamily: 'var(--font-mono)' }}>➔</span>
                <span
                  style={{
                    padding: '2px 8px',
                    borderRadius: 4,
                    background: 'rgba(250, 181, 13, 0.15)',
                    color: '#fab50d',
                    fontWeight: 700,
                    border: '1px solid rgba(250, 181, 13, 0.35)',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  [{selectedItem.node_type || 'Attribute Wrangle'}]
                </span>
                <span style={{ color: '#555', fontFamily: 'var(--font-mono)' }}>➔</span>
                <span style={{ color: '#4ade80', fontFamily: 'var(--font-mono)' }}>
                  [{selectedItem.outputs?.[0] || 'Final Mesh'}]
                </span>
              </div>

              {/* Code Preview */}
              <div
                style={{
                  flex: 1,
                  background: '#000000',
                  borderRadius: 8,
                  padding: 12,
                  border: '1px solid #161616',
                  overflowY: 'auto',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  lineHeight: 1.6,
                  whiteSpace: 'pre',
                }}
                dangerouslySetInnerHTML={{ __html: highlightVex(selectedItem.code) }}
              />
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#666', fontSize: 13 }}>
              Select a snippet to preview.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
