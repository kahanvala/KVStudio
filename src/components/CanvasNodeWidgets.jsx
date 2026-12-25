import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Undo2,
  Trash2,
  Paintbrush,
  Sparkles,
  Circle,
  Square,
  Triangle,
  Star,
  Hexagon,
  Diamond,
  ArrowRight,
  Minus,
  ExternalLink,
  Film,
  Globe,
  Play,
  RefreshCw,
  FolderOpen,
  FileBox,
  FileText,
  Music,
  Image as ImageIcon,
  Bold,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Upload,
} from 'lucide-react';

// ============================================================================
// 1. Universal 8-Direction Resize Handles (N, S, E, W, NW, NE, SW, SE)
// ============================================================================
const RESIZE_DIRECTIONS = [
  { dir: 'n', style: { top: -4, left: 10, right: 10, height: 8, cursor: 'ns-resize' } },
  { dir: 's', style: { bottom: -4, left: 10, right: 10, height: 8, cursor: 'ns-resize' } },
  { dir: 'w', style: { left: -4, top: 10, bottom: 10, width: 8, cursor: 'ew-resize' } },
  { dir: 'e', style: { right: -4, top: 10, bottom: 10, width: 8, cursor: 'ew-resize' } },
  { dir: 'nw', style: { top: -5, left: -5, width: 12, height: 12, cursor: 'nwse-resize' }, corner: true },
  { dir: 'ne', style: { top: -5, right: -5, width: 12, height: 12, cursor: 'nesw-resize' }, corner: true },
  { dir: 'sw', style: { bottom: -5, left: -5, width: 12, height: 12, cursor: 'nesw-resize' }, corner: true },
  { dir: 'se', style: { bottom: -5, right: -5, width: 12, height: 12, cursor: 'nwse-resize' }, corner: true },
];

export function ResizeHandles({ onStartResize, accentColor = '#fab50d' }) {
  return (
    <>
      {RESIZE_DIRECTIONS.map(({ dir, style, corner }) => (
        <div
          key={dir}
          onMouseDown={(e) => {
            e.stopPropagation();
            onStartResize(dir, e);
          }}
          title={`Resize (${dir.toUpperCase()})`}
          style={{
            position: 'absolute',
            zIndex: 45,
            ...style,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {corner && (
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: 2,
                backgroundColor: accentColor,
                opacity: 0.75,
                boxShadow: `0 0 6px ${accentColor}`,
              }}
            />
          )}
        </div>
      ))}
    </>
  );
}

// ============================================================================
// 2. Shared Interactive Drawing Pad (Powers BOTH Sketch Pen & Paint Board)
// ============================================================================
const PAD_WIDTH = 800;
const PAD_HEIGHT = 500;

export function InteractiveDrawingPad({ mode = 'sketch', customData = {}, onUpdate }) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const activeStrokeRef = useRef(null);

  const strokes = customData.strokes || [];
  const tool = customData.tool || (mode === 'paint' ? 'brush' : 'smooth');
  const color = customData.color || (mode === 'paint' ? '#f59e0b' : '#fab50d');
  const thickness = customData.thickness || (mode === 'paint' ? 6 : 3);
  const opacity = customData.opacity ?? 1.0;
  const bgColor = customData.bgColor || '#0d0d12';

  const drawSingleStroke = useCallback((ctx, st) => {
    if (!st || !st.points || st.points.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const isEraser = st.tool === 'eraser';
    if (isEraser) {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
      ctx.globalAlpha = 1.0;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = st.color || '#fab50d';
      ctx.fillStyle = st.color || '#fab50d';
      ctx.globalAlpha = st.tool === 'marker' ? Math.min(st.opacity ?? 0.65, 0.65) : (st.opacity ?? 1.0);
    }

    const baseWidth = (st.thickness || 3) * 1.5;
    ctx.lineWidth = st.tool === 'brush' ? baseWidth * 1.4 : st.tool === 'marker' ? baseWidth * 1.9 : baseWidth;

    if (st.tool === 'neon') {
      ctx.shadowColor = st.color || '#fab50d';
      ctx.shadowBlur = 14;
    } else if (st.tool === 'brush') {
      ctx.shadowColor = st.color || '#fab50d';
      ctx.shadowBlur = 5;
    }

    if (st.tool === 'dashed') {
      ctx.setLineDash([baseWidth * 2.2, baseWidth * 1.5]);
    } else if (st.tool === 'chalk') {
      ctx.setLineDash([2, 3]);
    } else {
      ctx.setLineDash([]);
    }

    if (st.tool === 'spray' && !isEraser) {
      for (const p of st.points) {
        const radius = baseWidth * 2.2;
        for (let k = 0; k < 14; k++) {
          const angle = (k * 2.39996 + p.x * 0.1) % (Math.PI * 2);
          const dist = ((Math.sin(p.x + p.y + k * 7.3) + 1) * 0.5) * radius;
          ctx.fillRect(p.x + Math.cos(angle) * dist, p.y + Math.sin(angle) * dist, 1.8, 1.8);
        }
      }
      ctx.restore();
      return;
    }

    ctx.beginPath();
    if (st.points.length === 1) {
      ctx.arc(st.points[0].x, st.points[0].y, ctx.lineWidth * 0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.moveTo(st.points[0].x, st.points[0].y);
      for (let i = 1; i < st.points.length; i++) {
        const midX = (st.points[i - 1].x + st.points[i].x) * 0.5;
        const midY = (st.points[i - 1].y + st.points[i].y) * 0.5;
        ctx.quadraticCurveTo(st.points[i - 1].x, st.points[i - 1].y, midX, midY);
      }
      const last = st.points[st.points.length - 1];
      ctx.lineTo(last.x, last.y);
      ctx.stroke();
    }
    ctx.restore();
  }, []);

  const redrawAll = useCallback(
    (strokeList, activeStroke = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, PAD_WIDTH, PAD_HEIGHT);

      for (const st of strokeList) {
        drawSingleStroke(ctx, st);
      }
      if (activeStroke) {
        drawSingleStroke(ctx, activeStroke);
      }
    },
    [drawSingleStroke]
  );

  useEffect(() => {
    redrawAll(strokes, activeStrokeRef.current);
  }, [strokes, redrawAll]);

  const getPadCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(rect.width, 1)) * PAD_WIDTH,
      y: ((e.clientY - rect.top) / Math.max(rect.height, 1)) * PAD_HEIGHT,
    };
  };

  const commitImageSnapshot = (nextStrokes) => {
    const canvas = canvasRef.current;
    let imageDataUrl = '';
    if (canvas) {
      // Composite onto background color for crisp standalone PNG export & Houdini preview
      const off = document.createElement('canvas');
      off.width = PAD_WIDTH;
      off.height = PAD_HEIGHT;
      const octx = off.getContext('2d');
      octx.fillStyle = bgColor;
      octx.fillRect(0, 0, PAD_WIDTH, PAD_HEIGHT);
      octx.drawImage(canvas, 0, 0);
      imageDataUrl = off.toDataURL('image/png');
    }
    onUpdate({ strokes: nextStrokes, imageDataUrl });
  };

  const handlePointerDown = (e) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const pt = getPadCoords(e);
    const st = {
      tool,
      color,
      thickness,
      opacity,
      points: [pt],
    };
    activeStrokeRef.current = st;
    setIsDrawing(true);
    redrawAll(strokes, st);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing || !activeStrokeRef.current) return;
    e.stopPropagation();
    const pt = getPadCoords(e);
    activeStrokeRef.current.points.push(pt);
    redrawAll(strokes, activeStrokeRef.current);
  };

  const handlePointerUp = (e) => {
    if (!isDrawing || !activeStrokeRef.current) return;
    e.stopPropagation();
    const finished = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setIsDrawing(false);
    const nextStrokes = [...strokes, finished];
    redrawAll(nextStrokes, null);
    commitImageSnapshot(nextStrokes);
  };

  const toolOptions =
    mode === 'paint'
      ? [
          { id: 'pencil', label: 'Pencil' },
          { id: 'brush', label: 'Brush' },
          { id: 'spray', label: 'Spray' },
          { id: 'marker', label: 'Marker' },
          { id: 'eraser', label: 'Eraser' },
        ]
      : [
          { id: 'smooth', label: 'Pen' },
          { id: 'neon', label: 'Neon' },
          { id: 'chalk', label: 'Chalk' },
          { id: 'dashed', label: 'Dash' },
          { id: 'eraser', label: 'Erase' },
        ];

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        padding: 8,
        gap: 6,
        backgroundColor: '#09090d',
      }}
    >
      {/* Controls Row */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 5 }}>
        {toolOptions.map((t) => (
          <button
            key={t.id}
            onClick={() => onUpdate({ tool: t.id })}
            style={{
              padding: '2px 7px',
              borderRadius: 5,
              fontSize: 10,
              fontWeight: 700,
              border: '1px solid rgba(255,255,255,0.12)',
              backgroundColor: tool === t.id ? (mode === 'paint' ? '#f59e0b' : '#38bdf8') : '#17171d',
              color: tool === t.id ? '#000' : '#ccc',
              cursor: 'pointer',
            }}
          >
            {t.label}
          </button>
        ))}

        <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginLeft: 'auto' }}>
          {['#fab50d', '#38bdf8', '#10b981', '#f43f5e', '#a855f7', '#ffffff'].map((c) => (
            <div
              key={c}
              onClick={() => onUpdate({ color: c, tool: tool === 'eraser' ? (mode === 'paint' ? 'brush' : 'smooth') : tool })}
              style={{
                width: 13,
                height: 13,
                borderRadius: 999,
                backgroundColor: c,
                cursor: 'pointer',
                border: color === c ? '2px solid #fff' : '1px solid #444',
              }}
            />
          ))}
          <input
            type="color"
            value={color}
            onChange={(e) => onUpdate({ color: e.target.value })}
            title="Custom Color"
            style={{ width: 18, height: 18, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
          />
        </div>
      </div>

      {/* Size / Opacity / Actions Row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 10, color: '#999' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
          <span>Size:{thickness}px</span>
          <input
            type="range"
            min="1"
            max="28"
            value={thickness}
            onChange={(e) => onUpdate({ thickness: Number(e.target.value) })}
            style={{ flex: 1, accentColor: mode === 'paint' ? '#f59e0b' : '#38bdf8' }}
          />
        </label>
        {mode === 'paint' && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, width: 85 }}>
            <span>Alpha</span>
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.1"
              value={opacity}
              onChange={(e) => onUpdate({ opacity: Number(e.target.value) })}
              style={{ width: 48, accentColor: '#f59e0b' }}
            />
          </label>
        )}
        <button
          onClick={() => {
            if (strokes.length === 0) return;
            const next = strokes.slice(0, -1);
            redrawAll(next, null);
            commitImageSnapshot(next);
          }}
          title="Undo Stroke"
          style={{
            padding: '2px 6px',
            borderRadius: 4,
            border: '1px solid #333',
            backgroundColor: '#16161c',
            color: '#ddd',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 3,
          }}
        >
          <Undo2 style={{ width: 11, height: 11 }} />
        </button>
        <button
          onClick={() => {
            redrawAll([], null);
            onUpdate({ strokes: [], imageDataUrl: '' });
          }}
          title="Clear Canvas"
          style={{
            padding: '2px 6px',
            borderRadius: 4,
            border: '1px solid rgba(239,68,68,0.35)',
            backgroundColor: 'rgba(239,68,68,0.12)',
            color: '#f87171',
            cursor: 'pointer',
            fontSize: 10,
            fontWeight: 700,
          }}
        >
          Clear
        </button>
      </div>

      {/* Interactive HTML5 Canvas */}
      <div
        style={{
          flex: 1,
          minHeight: 110,
          backgroundColor: bgColor,
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.14)',
          overflow: 'hidden',
          position: 'relative',
          cursor: 'crosshair',
        }}
      >
        <canvas
          ref={canvasRef}
          width={PAD_WIDTH}
          height={PAD_HEIGHT}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            width: '100%',
            height: '100%',
            display: 'block',
            touchAction: 'none',
            cursor: tool === 'eraser' ? 'cell' : 'crosshair',
          }}
        />
        {strokes.length === 0 && !isDrawing && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255,255,255,0.22)',
              fontSize: 11,
              fontFamily: 'var(--font-mono)',
            }}
          >
            Click &amp; Drag here to {mode === 'paint' ? 'Paint' : 'Sketch'}
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 3. Vector Shapes & Outline Node Content
// ============================================================================
const SHAPE_LIST = [
  { id: 'circle', label: 'Circle' },
  { id: 'square', label: 'Square' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'star', label: 'Star' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'line', label: 'Line' },
];

export function renderShapeSvgElement(shape, { isOutline, color, strokeWidth = 4 }) {
  const fill = isOutline ? 'none' : color;
  const stroke = isOutline || shape === 'line' || shape === 'arrow' ? color : 'none';
  const sw = strokeWidth;

  switch (shape) {
    case 'circle':
      return <circle cx="60" cy="60" r="44" fill={fill} stroke={stroke} strokeWidth={sw} />;
    case 'square':
      return <rect x="16" y="16" width="88" height="88" rx="8" fill={fill} stroke={stroke} strokeWidth={sw} />;
    case 'triangle':
      return <polygon points="60,12 108,102 12,102" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
    case 'hexagon':
      return (
        <polygon
          points="60,10 104,35 104,85 60,110 16,85 16,35"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );
    case 'diamond':
      return <polygon points="60,10 110,60 60,110 10,60" fill={fill} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" />;
    case 'star':
      return (
        <polygon
          points="60,10 74,42 108,45 82,68 90,104 60,86 30,104 38,68 12,45 46,42"
          fill={fill}
          stroke={stroke}
          strokeWidth={sw}
          strokeLinejoin="round"
        />
      );
    case 'arrow':
      if (isOutline) {
        return (
          <polygon
            points="12,46 68,46 68,24 108,60 68,96 68,74 12,74"
            fill="none"
            stroke={color}
            strokeWidth={sw}
            strokeLinejoin="round"
          />
        );
      }
      return <polygon points="12,46 68,46 68,24 108,60 68,96 68,74 12,74" fill={color} />;
    case 'line':
      return <line x1="14" y1="100" x2="106" y2="20" stroke={color} strokeWidth={Math.max(sw, 5)} strokeLinecap="round" />;
    default:
      return <circle cx="60" cy="60" r="44" fill={fill} stroke={stroke} strokeWidth={sw} />;
  }
}

export function ShapeNodeContent({ node, isOutline, onUpdateData }) {
  const shape = node.customData?.shape || (isOutline ? 'hexagon' : 'circle');
  const activeColor = isOutline ? (node.customData?.strokeColor || '#06b6d4') : (node.customData?.color || '#fab50d');
  const strokeWidth = node.customData?.strokeWidth || 4;

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        padding: 10,
        backgroundColor: '#09090c',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: 8,
      }}
    >
      {/* Clean Wrapping Shape Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, justifyContent: 'center' }}>
        {SHAPE_LIST.map((sh) => {
          const active = shape === sh.id;
          return (
            <button
              key={sh.id}
              onClick={() => onUpdateData({ shape: sh.id })}
              style={{
                padding: '3px 7px',
                borderRadius: 5,
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: active ? (isOutline ? '#06b6d4' : '#fab50d') : '#1a1a22',
                color: active ? '#000' : '#bbb',
                border: '1px solid rgba(255,255,255,0.08)',
                cursor: 'pointer',
              }}
            >
              {sh.label}
            </button>
          );
        })}
      </div>

      {/* Color & Thickness Bar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
        {['#fab50d', '#38bdf8', '#10b981', '#06b6d4', '#f43f5e', '#a855f7', '#ffffff'].map((c) => (
          <div
            key={c}
            onClick={() => onUpdateData(isOutline ? { strokeColor: c } : { color: c })}
            style={{
              width: 12,
              height: 12,
              borderRadius: 999,
              backgroundColor: c,
              cursor: 'pointer',
              border: activeColor === c ? '2px solid #fff' : '1px solid #444',
            }}
          />
        ))}
        {(isOutline || shape === 'line' || shape === 'arrow') && (
          <input
            type="range"
            min="2"
            max="12"
            value={strokeWidth}
            onChange={(e) => onUpdateData({ strokeWidth: Number(e.target.value) })}
            title={`Stroke Width: ${strokeWidth}px`}
            style={{ width: 64, accentColor: '#06b6d4' }}
          />
        )}
      </div>

      {/* Responsive Vector Shape Preview */}
      <div
        style={{
          flex: 1,
          minHeight: 80,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#0e0e13',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.06)',
          padding: 8,
        }}
      >
        <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%', maxHeight: '100%' }}>
          {renderShapeSvgElement(shape, { isOutline, color: activeColor, strokeWidth })}
        </svg>
      </div>
    </div>
  );
}

// ============================================================================
// 4. Universal Multi-Platform Link Embed Node (YT, X, LinkedIn, IG, Vimeo, DM)
// ============================================================================
export function parsePlatformLink(rawUrl = '') {
  const url = (rawUrl || '').trim();
  if (!url) return { platform: 'Web Link', color: '#888', embedUrl: null, canPlayInline: false };

  let parsed;
  try {
    parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
  } catch {
    return { platform: 'Web Link', color: '#888', embedUrl: null, canPlayInline: false };
  }

  const host = parsed.hostname.toLowerCase();
  const full = parsed.toString();

  // YouTube (watch, youtu.be, shorts, live, embed)
  if (host.includes('youtube.com') || host.includes('youtu.be')) {
    let vid = '';
    if (host.includes('youtu.be')) {
      vid = parsed.pathname.replace(/^\//, '').split('/')[0];
    } else if (parsed.pathname.includes('/shorts/')) {
      vid = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
    } else if (parsed.pathname.includes('/live/')) {
      vid = parsed.pathname.split('/live/')[1]?.split('/')[0] || '';
    } else if (parsed.pathname.includes('/embed/')) {
      vid = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
    } else {
      vid = parsed.searchParams.get('v') || '';
    }
    const embedUrl = vid ? `https://www.youtube.com/embed/${vid}?rel=0&modestbranding=1` : null;
    const thumb = vid ? `https://i.ytimg.com/vi/${vid}/hqdefault.jpg` : '';
    return { platform: 'YouTube', color: '#ef4444', embedUrl, fallbackThumb: thumb, canPlayInline: !!embedUrl, canonical: full };
  }

  // Vimeo
  if (host.includes('vimeo.com')) {
    const parts = parsed.pathname.split('/').filter(Boolean);
    const vid = parts.find((p) => /^\d+$/.test(p)) || '';
    const embedUrl = vid ? `https://player.vimeo.com/video/${vid}` : null;
    return { platform: 'Vimeo', color: '#38bdf8', embedUrl, canPlayInline: !!embedUrl, canonical: full };
  }

  // Dailymotion
  if (host.includes('dailymotion.com') || host.includes('dai.ly')) {
    const seg = parsed.pathname.split('/').filter(Boolean).pop()?.split('_')[0] || '';
    const embedUrl = seg ? `https://www.dailymotion.com/embed/video/${seg}` : null;
    return { platform: 'Dailymotion', color: '#60a5fa', embedUrl, canPlayInline: !!embedUrl, canonical: full };
  }

  if (host.includes('x.com') || host.includes('twitter.com')) {
    return { platform: 'X (Twitter)', color: '#e5e7eb', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('linkedin.com')) {
    return { platform: 'LinkedIn', color: '#0a66c2', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('instagram.com')) {
    return { platform: 'Instagram', color: '#ec4899', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('tiktok.com')) {
    return { platform: 'TikTok', color: '#2dd4bf', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('artstation.com')) {
    return { platform: 'ArtStation', color: '#13aff0', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('behance.net')) {
    return { platform: 'Behance', color: '#3b82f6', embedUrl: null, canPlayInline: false, canonical: full };
  }
  if (host.includes('github.com')) {
    return { platform: 'GitHub', color: '#a855f7', embedUrl: null, canPlayInline: false, canonical: full };
  }

  return { platform: host.replace(/^www\./, ''), color: '#fab50d', embedUrl: null, canPlayInline: false, canonical: full };
}

export function LinkEmbedNodeContent({ node, embedServerUrl, onUpdateData, showToast }) {
  const url = node.customData?.url || '';
  const info = parsePlatformLink(url);
  const [viewMode, setViewMode] = useState(node.customData?.viewMode || (info.canPlayInline ? 'player' : 'card'));
  const [loadingMeta, setLoadingMeta] = useState(false);

  const meta = node.customData?.meta || {};

  const handleFetchPreview = useCallback(
    async (targetUrl) => {
      if (!targetUrl || !targetUrl.startsWith('http')) return;
      setLoadingMeta(true);
      try {
        if (window.electronAPI?.fetchLinkMetadata) {
          const res = await window.electronAPI.fetchLinkMetadata(targetUrl);
          if (res?.success) {
            onUpdateData({
              meta: {
                title: res.title || '',
                description: res.description || '',
                image: res.image || info.fallbackThumb || '',
                author: res.author || '',
                siteName: res.siteName || info.platform,
              },
            });
          } else if (info.fallbackThumb) {
            onUpdateData({ meta: { ...meta, image: info.fallbackThumb, siteName: info.platform } });
          }
        }
      } catch {
      } finally {
        setLoadingMeta(false);
      }
    },
    [info.fallbackThumb, info.platform, meta, onUpdateData]
  );

  useEffect(() => {
    if (url && url.startsWith('http') && !node.customData?.meta?.title && !loadingMeta) {
      handleFetchPreview(url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url]);

  const playerSrc = info.embedUrl
    ? embedServerUrl
      ? `${embedServerUrl}/player?src=${encodeURIComponent(info.embedUrl)}`
      : info.embedUrl
    : null;

  const displayThumb = meta.image || info.fallbackThumb || '';

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        padding: 10,
        backgroundColor: '#09090c',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: 7,
      }}
    >
      {/* URL Bar + Platform Pill */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <span
          style={{
            padding: '3px 7px',
            borderRadius: 5,
            backgroundColor: `${info.color}26`,
            border: `1px solid ${info.color}66`,
            color: info.color,
            fontSize: 9.5,
            fontWeight: 800,
            whiteSpace: 'nowrap',
          }}
        >
          {info.platform}
        </span>
        <input
          type="text"
          value={url}
          onChange={(e) => {
            const val = e.target.value;
            const parsed = parsePlatformLink(val);
            onUpdateData({ url: val, meta: {} });
            setViewMode(parsed.canPlayInline ? 'player' : 'card');
          }}
          placeholder="Paste YouTube, X, LinkedIn, IG, Vimeo, Dailymotion, ArtStation URL..."
          style={{
            flex: 1,
            minWidth: 0,
            padding: '4px 8px',
            backgroundColor: '#16161c',
            border: '1px solid #333',
            borderRadius: 6,
            color: '#f9a8d4',
            fontSize: 10.5,
            fontFamily: 'var(--font-mono)',
            outline: 'none',
          }}
        />
        <button
          onClick={() => handleFetchPreview(info.canonical || url)}
          title="Refresh Link Preview"
          style={{
            padding: 5,
            borderRadius: 6,
            backgroundColor: '#181820',
            border: '1px solid #333',
            color: '#ccc',
            cursor: 'pointer',
          }}
        >
          <RefreshCw style={{ width: 12, height: 12, animation: loadingMeta ? 'spin 1s linear infinite' : 'none' }} />
        </button>
      </div>

      {/* Mode Switcher + External Browser Button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {info.canPlayInline && (
          <>
            <button
              onClick={() => {
                setViewMode('player');
                onUpdateData({ viewMode: 'player' });
              }}
              style={{
                padding: '3px 8px',
                borderRadius: 5,
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: viewMode === 'player' ? '#ec4899' : '#181820',
                color: viewMode === 'player' ? '#000' : '#bbb',
                border: '1px solid #333',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <Play style={{ width: 10, height: 10 }} />
              <span>Player</span>
            </button>
            <button
              onClick={() => {
                setViewMode('card');
                onUpdateData({ viewMode: 'card' });
              }}
              style={{
                padding: '3px 8px',
                borderRadius: 5,
                fontSize: 10,
                fontWeight: 700,
                backgroundColor: viewMode === 'card' ? '#ec4899' : '#181820',
                color: viewMode === 'card' ? '#000' : '#bbb',
                border: '1px solid #333',
                cursor: 'pointer',
              }}
            >
              Preview Card
            </button>
          </>
        )}
        <button
          onClick={async () => {
            const target = info.canonical || url;
            if (!target) return;
            if (window.electronAPI?.openExternalUrl) {
              await window.electronAPI.openExternalUrl(target);
            } else {
              window.open(target, '_blank', 'noopener,noreferrer');
            }
            if (showToast) showToast(`Opened ${info.platform} link in browser`, 'info');
          }}
          style={{
            marginLeft: 'auto',
            padding: '3px 8px',
            borderRadius: 5,
            fontSize: 10,
            fontWeight: 700,
            backgroundColor: 'rgba(236, 72, 153, 0.14)',
            border: '1px solid rgba(236, 72, 153, 0.45)',
            color: '#f472b6',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
          }}
        >
          <ExternalLink style={{ width: 10, height: 10 }} />
          <span>Open</span>
        </button>
      </div>

      {/* Preview / Player Body */}
      <div
        style={{
          flex: 1,
          minHeight: 110,
          backgroundColor: '#0f0f15',
          borderRadius: 8,
          border: '1px solid rgba(255,255,255,0.1)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {viewMode === 'player' && playerSrc ? (
          <iframe
            key={playerSrc}
            src={playerSrc}
            title={meta.title || `${info.platform} Player`}
            style={{ width: '100%', height: '100%', minHeight: 130, border: 'none', flex: 1, backgroundColor: '#000' }}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
            {displayThumb ? (
              <div style={{ position: 'relative', flex: 1, minHeight: 75, backgroundColor: '#000', overflow: 'hidden' }}>
                <img src={displayThumb} alt={meta.title || info.platform} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                {info.canPlayInline && (
                  <button
                    onClick={() => setViewMode('player')}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      padding: '8px 14px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(239, 68, 68, 0.92)',
                      color: '#fff',
                      border: 'none',
                      fontWeight: 800,
                      fontSize: 11,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Play style={{ width: 12, height: 12 }} />
                    <span>Play</span>
                  </button>
                )}
              </div>
            ) : (
              <div
                style={{
                  flex: 1,
                  minHeight: 64,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: `linear-gradient(135deg, ${info.color}22, #111118)`,
                  color: info.color,
                  gap: 8,
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                <Globe style={{ width: 18, height: 18 }} />
                <span>{info.platform} Preview</span>
              </div>
            )}
            <div style={{ padding: '7px 10px', borderTop: '1px solid rgba(255,255,255,0.08)', backgroundColor: '#13131a' }}>
              <div
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  color: '#fff',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {meta.title || (url ? url.replace(/^https?:\/\//, '') : 'Enter any social or video URL above')}
              </div>
              {meta.description && (
                <div
                  style={{
                    fontSize: 10,
                    color: '#9ca3af',
                    marginTop: 2,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {meta.description}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 5. Real File Embed Node (Native File Picker, Drag-Drop, Preview & Launch)
// ============================================================================
function getVfxFileCategory(ext = '') {
  const e = ext.toLowerCase();
  if (['hip', 'hiplc', 'hipnc'].includes(e)) return 'Houdini Scene';
  if (['bgeo', 'sc', 'vdb'].includes(e)) return 'VFX Sim / Cache';
  if (['obj', 'fbx', 'abc', 'usd', 'usda', 'usdc', 'blend'].includes(e)) return '3D Geometry / Scene';
  if (['hdr', 'exr', 'rat'].includes(e)) return 'HDRI / Deep Texture';
  if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'svg'].includes(e)) return 'Image Texture';
  if (['mp4', 'mov', 'mkv', 'avi', 'webm'].includes(e)) return 'Video Footage';
  if (['mp3', 'wav', 'ogg'].includes(e)) return 'Audio Track';
  if (['pdf', 'txt', 'doc', 'docx', 'md', 'vex', 'py'].includes(e)) return 'Document / Script';
  return 'VFX Asset';
}

export function FileEmbedNodeContent({ node, onUpdateData, showToast }) {
  const fileInputRef = useRef(null);
  const { filePath, fileName, ext = 'file', sizeFormatted, previewDataUrl, textPreview } = node.customData || {};

  const handleSelectFile = async () => {
    if (window.electronAPI?.selectLocalFile) {
      const res = await window.electronAPI.selectLocalFile();
      if (res && !res.canceled) {
        onUpdateData({
          filePath: res.filePath,
          fileName: res.fileName,
          ext: res.ext,
          sizeFormatted: res.sizeFormatted,
          previewDataUrl: res.previewDataUrl || '',
          textPreview: res.textPreview || '',
        });
        if (showToast) showToast(`Attached "${res.fileName}" (${res.sizeFormatted})`, 'success');
      }
    } else {
      fileInputRef.current?.click();
    }
  };

  const handleBrowserFileChange = (file) => {
    if (!file) return;
    const fName = file.name;
    const fExt = fName.split('.').pop()?.toLowerCase() || 'file';
    const fSize = file.size > 1024 * 1024 ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
    const fPath = file.path || fName;

    if (file.type.startsWith('image/') && file.size <= 8 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        onUpdateData({ filePath: fPath, fileName: fName, ext: fExt, sizeFormatted: fSize, previewDataUrl: ev.target.result, textPreview: '' });
      };
      reader.readAsDataURL(file);
    } else {
      onUpdateData({ filePath: fPath, fileName: fName, ext: fExt, sizeFormatted: fSize, previewDataUrl: '', textPreview: '' });
    }
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    const dropped = e.dataTransfer?.files?.[0];
    if (!dropped) return;
    if (dropped.path && window.electronAPI?.inspectLocalFilePath) {
      const res = await window.electronAPI.inspectLocalFilePath(dropped.path);
      if (res && !res.canceled) {
        onUpdateData({
          filePath: res.filePath,
          fileName: res.fileName,
          ext: res.ext,
          sizeFormatted: res.sizeFormatted,
          previewDataUrl: res.previewDataUrl || '',
          textPreview: res.textPreview || '',
        });
        if (showToast) showToast(`Attached "${res.fileName}"`, 'success');
        return;
      }
    }
    handleBrowserFileChange(dropped);
  };

  const isVideo = ['mp4', 'mov', 'webm', 'mkv', 'avi'].includes(ext.toLowerCase()) && filePath;
  const isAudio = ['mp3', 'wav', 'ogg'].includes(ext.toLowerCase()) && filePath;

  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      onDragOver={(e) => {
        e.preventDefault();
        e.stopPropagation();
      }}
      onDrop={handleDrop}
      style={{
        padding: 10,
        backgroundColor: '#09090d',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: 8,
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: 'none' }}
        onChange={(e) => handleBrowserFileChange(e.target.files?.[0])}
      />

      {/* Clickable File Header Card */}
      <div
        onClick={handleSelectFile}
        title="Click to browse or drop any file (.hip, .obj, .blend, .hdr, .rat, .mp4, .pdf, audio...)"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: 10,
          backgroundColor: '#14141a',
          borderRadius: 8,
          border: '1px dashed rgba(168, 85, 247, 0.5)',
          cursor: 'pointer',
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 6,
            backgroundColor: 'rgba(168, 85, 247, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#c084fc',
            flexShrink: 0,
          }}
        >
          {isAudio ? <Music style={{ width: 18, height: 18 }} /> : previewDataUrl ? <ImageIcon style={{ width: 18, height: 18 }} /> : <FileBox style={{ width: 18, height: 18 }} />}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11.5, fontWeight: 700, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {fileName || 'Click to Choose File or Drop Here...'}
          </div>
          <div style={{ fontSize: 9.5, color: '#9ca3af', fontFamily: 'var(--font-mono)' }}>
            {fileName ? `${sizeFormatted || 'Local'} • ${getVfxFileCategory(ext)} (.${ext})` : 'Supports .hip .obj .blend .hdr .rat .mp4 .pdf .wav'}
          </div>
        </div>
      </div>

      {/* Inline File Preview (Image / Video / Audio / Text) */}
      {previewDataUrl && (
        <div style={{ flex: 1, minHeight: 70, borderRadius: 6, overflow: 'hidden', backgroundColor: '#000', border: '1px solid #222' }}>
          <img src={previewDataUrl} alt={fileName} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
        </div>
      )}
      {isVideo && (
        <video
          controls
          src={`file:///${filePath.replace(/\\/g, '/')}`}
          style={{ width: '100%', flex: 1, minHeight: 90, borderRadius: 6, backgroundColor: '#000' }}
        />
      )}
      {isAudio && (
        <audio controls src={`file:///${filePath.replace(/\\/g, '/')}`} style={{ width: '100%', height: 34 }} />
      )}
      {textPreview && (
        <pre
          style={{
            flex: 1,
            minHeight: 60,
            margin: 0,
            padding: 8,
            borderRadius: 6,
            backgroundColor: '#101016',
            color: '#cbd5e1',
            fontSize: 9.5,
            fontFamily: 'var(--font-mono)',
            overflow: 'auto',
            whiteSpace: 'pre-wrap',
          }}
        >
          {textPreview}
        </pre>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
        <button
          onClick={handleSelectFile}
          style={{
            flex: 1,
            padding: '6px 8px',
            borderRadius: 6,
            backgroundColor: '#181822',
            border: '1px solid rgba(168, 85, 247, 0.35)',
            color: '#e9d5ff',
            fontSize: 10.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <Upload style={{ width: 12, height: 12 }} />
          <span>{fileName ? 'Change File' : 'Select File'}</span>
        </button>

        <button
          onClick={async () => {
            if (!filePath) {
              if (showToast) showToast('Select a local file first!', 'info');
              handleSelectFile();
              return;
            }
            if (window.electronAPI?.openPathExternal) {
              const res = await window.electronAPI.openPathExternal(filePath);
              if (res?.success) {
                if (showToast) showToast(`Launched "${fileName}" in default app`, 'success');
              } else if (showToast) {
                showToast(res?.error || 'Could not open file', 'error');
              }
            }
          }}
          style={{
            flex: 1,
            padding: '6px 8px',
            borderRadius: 6,
            backgroundColor: 'rgba(168, 85, 247, 0.16)',
            border: '1px solid rgba(168, 85, 247, 0.45)',
            color: '#c084fc',
            fontSize: 10.5,
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 5,
          }}
        >
          <FolderOpen style={{ width: 12, height: 12 }} />
          <span>Open App</span>
        </button>
      </div>
    </div>
  );
}

// ============================================================================
// 6. Rich Notes Node Content
// ============================================================================
export function NotesNodeContent({ node, onUpdateData }) {
  const d = node.customData || {};
  return (
    <div
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        padding: 10,
        backgroundColor: '#0b0b0e',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        gap: 6,
      }}
    >
      {/* Rich Formatting Toolbar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
        <select
          value={d.fontFamily || 'sans-serif'}
          onChange={(e) => onUpdateData({ fontFamily: e.target.value })}
          style={{
            backgroundColor: '#18181f',
            border: '1px solid #333',
            color: '#fef08a',
            borderRadius: 4,
            fontSize: 10,
            padding: '2px 4px',
          }}
        >
          <option value="sans-serif">Sans</option>
          <option value="var(--font-mono), monospace">Mono</option>
          <option value="Georgia, serif">Serif</option>
        </select>

        <select
          value={d.fontSize || 12}
          onChange={(e) => onUpdateData({ fontSize: Number(e.target.value) })}
          style={{
            backgroundColor: '#18181f',
            border: '1px solid #333',
            color: '#fff',
            borderRadius: 4,
            fontSize: 10,
            padding: '2px 4px',
          }}
        >
          {[10, 12, 14, 16, 20, 24].map((sz) => (
            <option key={sz} value={sz}>
              {sz}px
            </option>
          ))}
        </select>

        <button
          onClick={() => onUpdateData({ isBold: !d.isBold })}
          style={{
            padding: '3px 6px',
            borderRadius: 4,
            backgroundColor: d.isBold ? '#fab50d' : '#222',
            color: d.isBold ? '#000' : '#888',
            border: 'none',
            cursor: 'pointer',
          }}
          title="Bold"
        >
          <Bold style={{ width: 11, height: 11 }} />
        </button>
        <button
          onClick={() => onUpdateData({ isUnderline: !d.isUnderline })}
          style={{
            padding: '3px 6px',
            borderRadius: 4,
            backgroundColor: d.isUnderline ? '#fab50d' : '#222',
            color: d.isUnderline ? '#000' : '#888',
            border: 'none',
            cursor: 'pointer',
          }}
          title="Underline"
        >
          <Underline style={{ width: 11, height: 11 }} />
        </button>
        <button
          onClick={() => onUpdateData({ isStrike: !d.isStrike })}
          style={{
            padding: '3px 6px',
            borderRadius: 4,
            backgroundColor: d.isStrike ? '#fab50d' : '#222',
            color: d.isStrike ? '#000' : '#888',
            border: 'none',
            cursor: 'pointer',
          }}
          title="Strikethrough"
        >
          <Strikethrough style={{ width: 11, height: 11 }} />
        </button>

        {['left', 'center', 'right'].map((al) => {
          const AlignIcon = al === 'center' ? AlignCenter : al === 'right' ? AlignRight : AlignLeft;
          return (
            <button
              key={al}
              onClick={() => onUpdateData({ align: al })}
              style={{
                padding: '3px 5px',
                borderRadius: 4,
                backgroundColor: (d.align || 'left') === al ? '#38bdf8' : '#222',
                color: (d.align || 'left') === al ? '#000' : '#888',
                border: 'none',
                cursor: 'pointer',
              }}
              title={`Align ${al}`}
            >
              <AlignIcon style={{ width: 11, height: 11 }} />
            </button>
          );
        })}

        <input
          type="color"
          value={d.color || '#ffffff'}
          onChange={(e) => onUpdateData({ color: e.target.value })}
          title="Text Color"
          style={{ width: 18, height: 18, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
        />
      </div>

      <textarea
        value={d.text || ''}
        onChange={(e) => onUpdateData({ text: e.target.value })}
        placeholder="Type note text here..."
        style={{
          width: '100%',
          flex: 1,
          minHeight: 80,
          background: '#111116',
          borderRadius: 6,
          padding: 8,
          border: '1px solid rgba(255,255,255,0.06)',
          outline: 'none',
          color: d.color || '#ffffff',
          fontFamily: d.fontFamily || 'sans-serif',
          fontSize: d.fontSize || 12,
          fontWeight: d.isBold ? 'bold' : 'normal',
          textAlign: d.align || 'left',
          textDecoration: `${d.isUnderline ? 'underline ' : ''}${d.isStrike ? 'line-through' : ''}`.trim(),
          lineHeight: 1.45,
          resize: 'none',
        }}
      />
    </div>
  );
}
