import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Plus,
  Play,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Image as ImageIcon,
  StickyNote,
  PenTool,
  Eraser,
  Layers,
  Send,
  Trash2,
  Eye,
  Sliders,
  Check,
  Palette,
  Undo2,
  Redo2,
  Box,
  Move,
  CornerDownRight,
  Search,
  ExternalLink,
  Film,
  Music,
  FileCode,
  FileText,
  FileBox,
  Circle,
  Square,
  ArrowRight,
  Minus,
  Triangle,
  Star,
  Hexagon,
  Bold,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Tag,
  AlertTriangle,
  Flame,
  CheckCircle2,
  User,
  Clapperboard,
  Scissors,
  Sparkles,
  Volume2,
  FolderOpen,
} from 'lucide-react';
import {
  ResizeHandles,
  InteractiveDrawingPad,
  ShapeNodeContent,
  LinkEmbedNodeContent,
  FileEmbedNodeContent,
  NotesNodeContent,
} from './CanvasNodeWidgets';
import { buildHoudiniCanvasScript } from '../services/houdiniCanvasExporter';

function getDefaultNodeDimensions(nodeType = 'wrangle') {
  switch (nodeType) {
    case 'sketch_pen':
      return { width: 340, height: 290 };
    case 'paint':
      return { width: 350, height: 310 };
    case 'link_embed':
      return { width: 360, height: 320 };
    case 'file_embed':
      return { width: 310, height: 230 };
    case 'shapes':
    case 'outline':
      return { width: 260, height: 260 };
    case 'notes':
      return { width: 290, height: 230 };
    default:
      return { width: 270, height: 170 };
  }
}

const SNAP_MARGIN = 40;
const SNAP_HEADER_PAD = 46;
const SNAP_EDGE_PAD = 18;

function findMagneticBackdrop(nx, ny, nw, nh, backdropList) {
  const cx = nx + nw / 2;
  const cy = ny + nh / 2;
  let bestBd = null;
  let bestDist = Infinity;

  for (const bd of backdropList) {
    const withinX = nx + nw >= bd.x - SNAP_MARGIN && nx <= bd.x + bd.width + SNAP_MARGIN;
    const withinY = ny + nh >= bd.y - SNAP_MARGIN && ny <= bd.y + bd.height + SNAP_MARGIN;
    if (withinX && withinY) {
      const bx = bd.x + bd.width / 2;
      const by = bd.y + bd.height / 2;
      const dist = Math.hypot(cx - bx, cy - by);
      if (dist < bestDist) {
        bestDist = dist;
        bestBd = bd;
      }
    }
  }
  return bestBd;
}

function snapNodeInsideBackdrop(nx, ny, nw, nh, bd) {
  const effW = Math.max(bd.width, nw + SNAP_EDGE_PAD * 2);
  const effH = Math.max(bd.height, nh + SNAP_HEADER_PAD + SNAP_EDGE_PAD);
  const minX = bd.x + SNAP_EDGE_PAD;
  const maxX = bd.x + effW - nw - SNAP_EDGE_PAD;
  const minY = bd.y + SNAP_HEADER_PAD;
  const maxY = bd.y + effH - nh - SNAP_EDGE_PAD;

  return {
    x: Math.min(Math.max(nx, minX), maxX),
    y: Math.min(Math.max(ny, minY), maxY),
    expandedWidth: effW,
    expandedHeight: effH,
  };
}

// Department and Priority Signal Options
const SIGNAL_OPTIONS = [
  { id: 'none', label: 'No Signal', icon: Tag, color: '#888888', bg: 'transparent' },
  // Priorities
  { id: 'critical', label: 'Critical / Urgent', icon: Flame, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.18)' },
  { id: 'high', label: 'High Priority', icon: AlertTriangle, color: '#f97316', bg: 'rgba(249, 115, 22, 0.18)' },
  { id: 'medium', label: 'Medium Priority', icon: Sliders, color: '#eab308', bg: 'rgba(234, 179, 8, 0.18)' },
  { id: 'low', label: 'Low Priority', icon: CheckCircle2, color: '#22c55e', bg: 'rgba(34, 197, 94, 0.18)' },
  { id: 'error', label: 'Error / Bug Fix', icon: AlertTriangle, color: '#f43f5e', bg: 'rgba(244, 63, 94, 0.18)' },
  // Departments
  { id: 'director', label: 'For Director', icon: Clapperboard, color: '#fab50d', bg: 'rgba(250, 181, 13, 0.18)' },
  { id: 'producer', label: 'For Producer', icon: User, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.18)' },
  { id: 'editor', label: 'For Editor', icon: Scissors, color: '#a855f7', bg: 'rgba(168, 85, 247, 0.18)' },
  { id: 'vfx', label: 'For VFX Artist', icon: Sparkles, color: '#ec4899', bg: 'rgba(236, 72, 153, 0.18)' },
  { id: 'cg', label: 'For CG Artist', icon: Box, color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.18)' },
  { id: 'animator', label: 'For Animators', icon: Move, color: '#10b981', bg: 'rgba(16, 185, 129, 0.18)' },
  { id: 'coloring', label: 'For Coloring Dept', icon: Palette, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.18)' },
  { id: 'rigging', label: 'For Rigging Dept', icon: Layers, color: '#6366f1', bg: 'rgba(99, 102, 241, 0.18)' },
];

const NODE_PALETTE = ['#fab50d', '#38bdf8', '#10b981', '#a855f7', '#f97316', '#ef4444', '#ec4899', '#ffffff'];
const WIRE_PALETTE = ['#fab50d', '#38bdf8', '#4ade80', '#c084fc', '#f87171', '#fb923c'];

export function CanvasView({ canvasData, onUpdateCanvas, showToast }) {
  const containerRef = useRef(null);
  const didMarqueeDragRef = useRef(false);

  // Viewport Transform (Pan & Zoom)
  const [pan, setPan] = useState(canvasData?.pan || { x: 360, y: 200 });
  const [zoom, setZoom] = useState(canvasData?.zoom || 1.0);
  const [isPanning, setIsPanning] = useState(false);
  const [startPan, setStartPan] = useState({ x: 0, y: 0 });

  // Core Canvas State
  const [nodes, setNodes] = useState(
    canvasData?.nodes || [
      {
        id: 'node_1',
        title: 'v_debris_emitter',
        category: 'SOP',
        nodeType: 'wrangle',
        x: 120,
        y: 100,
        width: 270,
        code: '@v = normalize(@P) * chf("speed");\n@pscale = fit01(rand(@ptnum), 0.02, 0.12);\n@life = 3.5;',
        flags: { display: false, bypass: false, template: true },
        color: '#fab50d',
        signal: 'high',
      },
      {
        id: 'node_2',
        title: 'pyro_explosion_solver',
        category: 'DOP',
        nodeType: 'wrangle',
        x: 520,
        y: 140,
        width: 280,
        code: '// Sparse gas combustion & expansion\nf@density *= 0.985;\nv@vel += curlnoise(@P * 0.4) * chf("turb");',
        flags: { display: true, bypass: false, template: false },
        color: '#f97316',
        signal: 'vfx',
      },
      {
        id: 'node_3',
        title: 'out_fx_render_null',
        category: 'Output',
        nodeType: 'wrangle',
        x: 920,
        y: 180,
        width: 230,
        code: '// Final beauty render pass output\n// $HIP/geo/sim_debris.$F4.bgeo.sc',
        flags: { display: true, bypass: false, template: false },
        color: '#38bdf8',
        signal: 'director',
      },
    ]
  );

  const [connections, setConnections] = useState(
    canvasData?.connections || [
      { id: 'conn_1', fromNode: 'node_1', fromPort: 'out_0', toNode: 'node_2', toPort: 'in_0', color: '#fab50d' },
      { id: 'conn_2', fromNode: 'node_2', fromPort: 'out_0', toNode: 'node_3', toPort: 'in_0', color: '#fab50d' },
    ]
  );

  const [references, setReferences] = useState(canvasData?.references || []);
  const [stickies, setStickies] = useState(canvasData?.stickies || []);
  const [backdrops, setBackdrops] = useState(
    canvasData?.backdrops || [
      {
        id: 'bd_1',
        title: 'STAGE 01: PROCEDURAL DEBRIS & PYRO SIMULATION',
        x: 80,
        y: 50,
        width: 780,
        height: 380,
        color: 'rgba(250, 181, 13, 0.08)',
      },
    ]
  );

  // Freehand Drawing State
  const [isDrawMode, setIsDrawMode] = useState(false);
  const [brushType, setBrushType] = useState('smooth'); // 'smooth' | 'neon' | 'chalk'
  const [brushColor, setBrushColor] = useState('#fab50d');
  const [brushSize, setBrushSize] = useState(4);
  const [strokes, setStrokes] = useState(canvasData?.strokes || []);
  const [currentStroke, setCurrentStroke] = useState(null);

  // Interaction State
  const [draggingEntity, setDraggingEntity] = useState(null);
  const [resizingEntity, setResizingEntity] = useState(null);
  const [magneticTargetBdId, setMagneticTargetBdId] = useState(null);
  const [embedServerUrl, setEmbedServerUrl] = useState('');
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selectionBox, setSelectionBox] = useState(null); // { startX, startY, endX, endY } in world coords
  const [selectedItems, setSelectedItems] = useState({
    nodes: [],
    backdrops: [],
    refs: [],
    stickies: [],
    wires: [],
  });
  const [activeSignalMenuNodeId, setActiveSignalMenuNodeId] = useState(null);
  const [activeColorMenuEntity, setActiveColorMenuEntity] = useState(null); // { type: 'node'|'wire', id }
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const totalSelectedCount =
    selectedItems.nodes.length +
    selectedItems.backdrops.length +
    selectedItems.refs.length +
    selectedItems.stickies.length +
    selectedItems.wires.length;

  const isEntitySelected = useCallback(
    (kind, id) => {
      const key =
        kind === 'node'
          ? 'nodes'
          : kind === 'backdrop'
          ? 'backdrops'
          : kind === 'ref'
          ? 'refs'
          : kind === 'sticky'
          ? 'stickies'
          : 'wires';
      return selectedItems[key].includes(id);
    },
    [selectedItems]
  );

  const clearSelection = useCallback(() => {
    setSelectedItems({ nodes: [], backdrops: [], refs: [], stickies: [], wires: [] });
  }, []);

  const selectSingle = useCallback((kind, id) => {
    const base = { nodes: [], backdrops: [], refs: [], stickies: [], wires: [] };
    const key =
      kind === 'node'
        ? 'nodes'
        : kind === 'backdrop'
        ? 'backdrops'
        : kind === 'ref'
        ? 'refs'
        : kind === 'sticky'
        ? 'stickies'
        : 'wires';
    base[key] = [id];
    setSelectedItems(base);
  }, []);

  const toggleSelectItem = useCallback((kind, id) => {
    const key =
      kind === 'node'
        ? 'nodes'
        : kind === 'backdrop'
        ? 'backdrops'
        : kind === 'ref'
        ? 'refs'
        : kind === 'sticky'
        ? 'stickies'
        : 'wires';
    setSelectedItems((prev) => {
      const exists = prev[key].includes(id);
      return {
        ...prev,
        [key]: exists ? prev[key].filter((x) => x !== id) : [...prev[key], id],
      };
    });
  }, []);

  const selectedWireId =
    selectedItems.wires.length === 1 && totalSelectedCount === 1 ? selectedItems.wires[0] : null;

  useEffect(() => {
    if (window.electronAPI?.getEmbedServerUrl) {
      window.electronAPI.getEmbedServerUrl().then((url) => {
        if (url) setEmbedServerUrl(url);
      });
    }
  }, []);

  const updateNodeCustomData = useCallback((nodeId, patch) => {
    setNodes((prev) =>
      prev.map((node) =>
        node.id === nodeId ? { ...node, customData: { ...(node.customData || {}), ...patch } } : node
      )
    );
  }, []);

  // History stack for Undo / Redo
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);

  const snapshotState = useCallback(() => {
    return JSON.stringify({ nodes, connections, references, stickies, backdrops, strokes });
  }, [nodes, connections, references, stickies, backdrops, strokes]);

  const pushUndo = useCallback(() => {
    const snap = snapshotState();
    setUndoStack((prev) => [...prev.slice(-30), snap]);
    setRedoStack([]);
  }, [snapshotState]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const currentSnap = snapshotState();
    const prevSnap = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, currentSnap]);

    try {
      const parsed = JSON.parse(prevSnap);
      if (parsed.nodes) setNodes(parsed.nodes);
      if (parsed.connections) setConnections(parsed.connections);
      if (parsed.references) setReferences(parsed.references);
      if (parsed.stickies) setStickies(parsed.stickies);
      if (parsed.backdrops) setBackdrops(parsed.backdrops);
      if (parsed.strokes) setStrokes(parsed.strokes);
      if (showToast) showToast('Undo', 'info');
    } catch (e) {
      console.error(e);
    }
  }, [undoStack, snapshotState, showToast]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    const currentSnap = snapshotState();
    const nextSnap = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setUndoStack((prev) => [...prev, currentSnap]);

    try {
      const parsed = JSON.parse(nextSnap);
      if (parsed.nodes) setNodes(parsed.nodes);
      if (parsed.connections) setConnections(parsed.connections);
      if (parsed.references) setReferences(parsed.references);
      if (parsed.stickies) setStickies(parsed.stickies);
      if (parsed.backdrops) setBackdrops(parsed.backdrops);
      if (parsed.strokes) setStrokes(parsed.strokes);
      if (showToast) showToast('Redo', 'info');
    } catch (e) {
      console.error(e);
    }
  }, [redoStack, snapshotState, showToast]);

  // Sync back to parent
  useEffect(() => {
    if (onUpdateCanvas) {
      onUpdateCanvas({ pan, zoom, nodes, connections, references, stickies, backdrops, strokes });
    }
  }, [pan, zoom, nodes, connections, references, stickies, backdrops, strokes, onUpdateCanvas]);

  // Coordinate Conversion
  const screenToWorld = useCallback(
    (screenX, screenY) => {
      const rect = containerRef.current?.getBoundingClientRect() || { left: 0, top: 0 };
      const sx = screenX - rect.left;
      const sy = screenY - rect.top;
      return {
        x: (sx - pan.x) / zoom,
        y: (sy - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  const startResize = useCallback(
    (type, id, dir, origX, origY, origW, origH, e) => {
      e.stopPropagation();
      pushUndo();
      const world = screenToWorld(e.clientX, e.clientY);
      setResizingEntity({
        type,
        id,
        dir,
        startWorldX: world.x,
        startWorldY: world.y,
        origX,
        origY,
        origW,
        origH,
      });
    },
    [pushUndo, screenToWorld]
  );

  const deleteSelectedItems = useCallback(() => {
    if (totalSelectedCount === 0) return;
    pushUndo();
    const delNodeSet = new Set(selectedItems.nodes);
    const delWireSet = new Set(selectedItems.wires);
    const delRefSet = new Set(selectedItems.refs);
    const delStickySet = new Set(selectedItems.stickies);
    const delBdSet = new Set(selectedItems.backdrops);

    setNodes((prev) => prev.filter((n) => !delNodeSet.has(n.id)));
    setConnections((prev) =>
      prev.filter((c) => !delWireSet.has(c.id) && !delNodeSet.has(c.fromNode) && !delNodeSet.has(c.toNode))
    );
    setReferences((prev) => prev.filter((r) => !delRefSet.has(r.id)));
    setStickies((prev) => prev.filter((s) => !delStickySet.has(s.id)));
    setBackdrops((prev) => prev.filter((b) => !delBdSet.has(b.id)));
    clearSelection();
    if (showToast) {
      showToast(
        totalSelectedCount === 1 ? 'Deleted selected item' : `Deleted ${totalSelectedCount} selected items`,
        'info'
      );
    }
  }, [totalSelectedCount, selectedItems, pushUndo, clearSelection, showToast]);

  const startMultiDrag = useCallback(
    (worldX, worldY, overrideSelection = null) => {
      const sel = overrideSelection || selectedItems;
      const nodeSet = new Set(sel.nodes);
      const bdSet = new Set(sel.backdrops);
      const refSet = new Set(sel.refs);
      const stickySet = new Set(sel.stickies);

      // Also include any nodes residing inside selected backdrops
      backdrops.forEach((bd) => {
        if (!bdSet.has(bd.id)) return;
        nodes.forEach((n) => {
          const nw = n.width || 270;
          const nh = n.height || getDefaultNodeDimensions(n.nodeType).height;
          const cx = n.x + nw / 2;
          const cy = n.y + nh / 2;
          if (cx >= bd.x && cx <= bd.x + bd.width && cy >= bd.y && cy <= bd.y + bd.height) {
            nodeSet.add(n.id);
          }
        });
      });

      const origPositions = { nodes: {}, backdrops: {}, refs: {}, stickies: {} };
      nodes.forEach((n) => {
        if (nodeSet.has(n.id)) origPositions.nodes[n.id] = { x: n.x, y: n.y };
      });
      backdrops.forEach((b) => {
        if (bdSet.has(b.id)) origPositions.backdrops[b.id] = { x: b.x, y: b.y };
      });
      references.forEach((r) => {
        if (refSet.has(r.id)) origPositions.refs[r.id] = { x: r.x, y: r.y };
      });
      stickies.forEach((s) => {
        if (stickySet.has(s.id)) origPositions.stickies[s.id] = { x: s.x, y: s.y };
      });

      setDraggingEntity({
        type: 'multi',
        startWorldX: worldX,
        startWorldY: worldY,
        origPositions,
      });
    },
    [selectedItems, backdrops, nodes, references, stickies]
  );

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in text inputs or textareas
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
        return;
      }

      // Ctrl + A: Select ALL nodes, backdrops, refs, and wires on canvas
      if (e.ctrlKey && (e.key === 'a' || e.key === 'A')) {
        e.preventDefault();
        setSelectedItems({
          nodes: nodes.map((n) => n.id),
          backdrops: backdrops.map((b) => b.id),
          refs: references.map((r) => r.id),
          stickies: stickies.map((s) => s.id),
          wires: connections.map((c) => c.id),
        });
        if (showToast) showToast(`Selected all ${nodes.length} nodes & containers`, 'info');
        return;
      }

      // Ctrl + S: Search All Available Nodes
      if (e.ctrlKey && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        return;
      }

      // Ctrl + Z: Undo
      if (e.ctrlKey && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        handleUndo();
        return;
      }

      // Ctrl + R or Ctrl + Y: Redo
      if ((e.ctrlKey && (e.key === 'r' || e.key === 'R')) || (e.ctrlKey && (e.key === 'y' || e.key === 'Y'))) {
        e.preventDefault();
        handleRedo();
        return;
      }

      // Delete key: Remove ALL selected entities
      if (e.key === 'Delete' || e.key === 'Backspace') {
        deleteSelectedItems();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [nodes, backdrops, references, stickies, connections, deleteSelectedItems, handleUndo, handleRedo, showToast]);

  // PureRef Clipboard Paste
  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          const reader = new FileReader();
          reader.onload = (event) => {
            pushUndo();
            const world = screenToWorld(mousePos.x || 400, mousePos.y || 300);
            const newRef = {
              id: `ref_${Date.now()}`,
              title: `Reference Media #${references.length + 1}`,
              src: event.target.result,
              x: world.x,
              y: world.y,
              width: 340,
              height: 220,
              opacity: 1.0,
            };
            setReferences((prev) => [...prev, newRef]);
            if (showToast) showToast('Image pasted to Canvas Reference Board!', 'success');
          };
          reader.readAsDataURL(blob);
          break;
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [screenToWorld, mousePos, references.length, pushUndo, showToast]);

  // Pan & Zoom Event Handlers (with Alt + LMB Pan & Ctrl + LMB Zoom)
  const handleWheel = (e) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.12 : 0.89;
    const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.15), 4.0);

    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    setPan({
      x: mouseX - (mouseX - pan.x) * (newZoom / zoom),
      y: mouseY - (mouseY - pan.y) * (newZoom / zoom),
    });
    setZoom(newZoom);
  };

  const handleMouseDown = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });

    // Ctrl + Left Click Drag: Smooth Zoom
    if (e.ctrlKey && e.button === 0 && !isDrawMode) {
      setIsPanning(true);
      setStartPan({ x: e.clientX, y: e.clientY });
      return;
    }

    // Alt + Left Click OR Middle Click OR Spacebar: Pan infinite canvas
    if (e.altKey || e.button === 1 || e.spaceKey) {
      if (!isDrawMode) {
        setIsPanning(true);
        setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        return;
      }
    }

    // Drawing mode stroke initiation
    if (isDrawMode && e.button === 0) {
      const world = screenToWorld(e.clientX, e.clientY);
      setCurrentStroke({
        type: brushType,
        color: brushColor,
        size: brushSize,
        points: [world],
      });
      return;
    }

    // LMB Drag on Empty Canvas Background -> Marquee Box Select!
    const isCanvasBg = e.target === containerRef.current || e.target?.dataset?.canvasSurface === 'true';
    if (e.button === 0 && isCanvasBg) {
      if (!e.shiftKey) {
        clearSelection();
      }
      const world = screenToWorld(e.clientX, e.clientY);
      setSelectionBox({
        startX: world.x,
        startY: world.y,
        endX: world.x,
        endY: world.y,
      });
    }
  };

  const handleMouseMove = (e) => {
    setMousePos({ x: e.clientX, y: e.clientY });

    // Ctrl + Drag Zoom
    if (isPanning && e.ctrlKey) {
      const dy = startPan.y - e.clientY;
      const zoomFactor = dy > 0 ? 1.02 : 0.98;
      const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.15), 4.0);
      setZoom(newZoom);
      setStartPan({ x: e.clientX, y: e.clientY });
      return;
    }

    // Viewport Pan
    if (isPanning) {
      setPan({
        x: e.clientX - startPan.x,
        y: e.clientY - startPan.y,
      });
      return;
    }

    // LMB Marquee Box Selection
    if (selectionBox) {
      const world = screenToWorld(e.clientX, e.clientY);
      const nextBox = { ...selectionBox, endX: world.x, endY: world.y };
      setSelectionBox(nextBox);

      const minX = Math.min(nextBox.startX, nextBox.endX);
      const maxX = Math.max(nextBox.startX, nextBox.endX);
      const minY = Math.min(nextBox.startY, nextBox.endY);
      const maxY = Math.max(nextBox.startY, nextBox.endY);

      if (maxX - minX > 4 || maxY - minY > 4) {
        didMarqueeDragRef.current = true;
        const hitNodes = nodes
          .filter((n) => {
            const nw = n.width || 270;
            const nh = n.height || getDefaultNodeDimensions(n.nodeType).height;
            return n.x < maxX && n.x + nw > minX && n.y < maxY && n.y + nh > minY;
          })
          .map((n) => n.id);

        const hitBackdrops = backdrops
          .filter((bd) => bd.x < maxX && bd.x + bd.width > minX && bd.y < maxY && bd.y + bd.height > minY)
          .map((bd) => bd.id);

        const hitRefs = references
          .filter((r) => r.x < maxX && r.x + (r.width || 340) > minX && r.y < maxY && r.y + (r.height || 220) > minY)
          .map((r) => r.id);

        const hitStickies = stickies
          .filter((s) => s.x < maxX && s.x + 220 > minX && s.y < maxY && s.y + 140 > minY)
          .map((s) => s.id);

        const hitNodeSet = new Set(hitNodes);
        const hitWires = connections
          .filter((c) => hitNodeSet.has(c.fromNode) && hitNodeSet.has(c.toNode))
          .map((c) => c.id);

        setSelectedItems({
          nodes: hitNodes,
          backdrops: hitBackdrops,
          refs: hitRefs,
          stickies: hitStickies,
          wires: hitWires,
        });
      }
      return;
    }

    // 8-Direction Resizing
    if (resizingEntity) {
      const world = screenToWorld(e.clientX, e.clientY);
      const dx = world.x - resizingEntity.startWorldX;
      const dy = world.y - resizingEntity.startWorldY;
      const { dir, origX, origY, origW, origH, type, id } = resizingEntity;

      const minW = type === 'backdrop' ? 240 : 190;
      const minH = type === 'backdrop' ? 160 : 130;

      let nx = origX;
      let ny = origY;
      let nw = origW;
      let nh = origH;

      if (dir.includes('e')) nw = Math.max(minW, origW + dx);
      if (dir.includes('s')) nh = Math.max(minH, origH + dy);
      if (dir.includes('w')) {
        const appliedDx = Math.min(origW - minW, dx);
        nx = origX + appliedDx;
        nw = origW - appliedDx;
      }
      if (dir.includes('n')) {
        const appliedDy = Math.min(origH - minH, dy);
        ny = origY + appliedDy;
        nh = origH - appliedDy;
      }

      const applyGeom = (item) => (item.id === id ? { ...item, x: nx, y: ny, width: nw, height: nh } : item);
      if (type === 'node') setNodes((prev) => prev.map(applyGeom));
      else if (type === 'backdrop') setBackdrops((prev) => prev.map(applyGeom));
      else if (type === 'ref') setReferences((prev) => prev.map(applyGeom));
      return;
    }

    // Entity Dragging (Multi-Selection Group Drag OR Single Item Drag)
    if (draggingEntity) {
      const world = screenToWorld(e.clientX, e.clientY);

      if (draggingEntity.type === 'multi') {
        const totalDx = world.x - draggingEntity.startWorldX;
        const totalDy = world.y - draggingEntity.startWorldY;
        const { nodes: origNodes, backdrops: origBds, refs: origRefs, stickies: origStickies } =
          draggingEntity.origPositions;

        setNodes((prev) =>
          prev.map((n) => (origNodes[n.id] ? { ...n, x: origNodes[n.id].x + totalDx, y: origNodes[n.id].y + totalDy } : n))
        );
        setBackdrops((prev) =>
          prev.map((b) => (origBds[b.id] ? { ...b, x: origBds[b.id].x + totalDx, y: origBds[b.id].y + totalDy } : b))
        );
        setReferences((prev) =>
          prev.map((r) => (origRefs[r.id] ? { ...r, x: origRefs[r.id].x + totalDx, y: origRefs[r.id].y + totalDy } : r))
        );
        setStickies((prev) =>
          prev.map((s) =>
            origStickies[s.id] ? { ...s, x: origStickies[s.id].x + totalDx, y: origStickies[s.id].y + totalDy } : s
          )
        );
        return;
      }

      const nx = world.x - draggingEntity.offsetX;
      const ny = world.y - draggingEntity.offsetY;

      if (draggingEntity.type === 'node') {
        const draggedNode = nodes.find((n) => n.id === draggingEntity.id);
        const nw = draggedNode?.width || 270;
        const nh = draggedNode?.height || getDefaultNodeDimensions(draggedNode?.nodeType).height;
        const targetBd = findMagneticBackdrop(nx, ny, nw, nh, backdrops);
        setMagneticTargetBdId(targetBd ? targetBd.id : null);

        // Gentle magnetic edge attraction when node touches backdrop margin
        let finalX = nx;
        let finalY = ny;
        if (targetBd) {
          const snapped = snapNodeInsideBackdrop(nx, ny, nw, nh, targetBd);
          const centerX = nx + nw / 2;
          const centerY = ny + nh / 2;
          const insideBd =
            centerX >= targetBd.x &&
            centerX <= targetBd.x + targetBd.width &&
            centerY >= targetBd.y &&
            centerY <= targetBd.y + targetBd.height;
          if (insideBd) {
            finalX = snapped.x;
            finalY = snapped.y;
          } else {
            finalX = nx + (snapped.x - nx) * 0.32;
            finalY = ny + (snapped.y - ny) * 0.32;
          }
        }
        setNodes((prev) => prev.map((n) => (n.id === draggingEntity.id ? { ...n, x: finalX, y: finalY } : n)));
      } else if (draggingEntity.type === 'ref') {
        setReferences((prev) => prev.map((r) => (r.id === draggingEntity.id ? { ...r, x: nx, y: ny } : r)));
      } else if (draggingEntity.type === 'sticky') {
        setStickies((prev) => prev.map((s) => (s.id === draggingEntity.id ? { ...s, x: nx, y: ny } : s)));
      } else if (draggingEntity.type === 'backdrop') {
        const totalDx = nx - draggingEntity.origX;
        const totalDy = ny - draggingEntity.origY;

        setBackdrops((prev) => prev.map((b) => (b.id === draggingEntity.id ? { ...b, x: nx, y: ny } : b)));

        if (draggingEntity.origNodePositions) {
          setNodes((prev) =>
            prev.map((n) => {
              const origPos = draggingEntity.origNodePositions[n.id];
              return origPos ? { ...n, x: origPos.x + totalDx, y: origPos.y + totalDy } : n;
            })
          );
        }
      }
      return;
    }

    // Active Drawing
    if (isDrawMode && currentStroke) {
      const world = screenToWorld(e.clientX, e.clientY);
      setCurrentStroke((prev) => ({
        ...prev,
        points: [...prev.points, world],
      }));
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setResizingEntity(null);
    setSelectionBox(null);

    // Magnetic Snap Lock-in on Drop inside/near Backdrop Container
    if (draggingEntity?.type === 'node' && magneticTargetBdId) {
      const targetBd = backdrops.find((b) => b.id === magneticTargetBdId);
      const draggedNode = nodes.find((n) => n.id === draggingEntity.id);
      if (targetBd && draggedNode) {
        const nw = draggedNode.width || 270;
        const nh = draggedNode.height || getDefaultNodeDimensions(draggedNode.nodeType).height;
        const snapped = snapNodeInsideBackdrop(draggedNode.x, draggedNode.y, nw, nh, targetBd);
        setNodes((prev) =>
          prev.map((n) => (n.id === draggedNode.id ? { ...n, x: snapped.x, y: snapped.y } : n))
        );
        if (snapped.expandedWidth > targetBd.width || snapped.expandedHeight > targetBd.height) {
          setBackdrops((prev) =>
            prev.map((b) =>
              b.id === targetBd.id ? { ...b, width: snapped.expandedWidth, height: snapped.expandedHeight } : b
            )
          );
        }
      }
    }

    setMagneticTargetBdId(null);
    setDraggingEntity(null);

    if (connectingFrom) {
      setConnectingFrom(null);
    }

    if (isDrawMode && currentStroke && currentStroke.points.length > 1) {
      pushUndo();
      setStrokes((prev) => [...prev, currentStroke]);
      setCurrentStroke(null);
    }
  };

  // Wire Connection Sockets
  const handlePortMouseDown = (e, nodeId, portId, portType) => {
    e.stopPropagation();
    const world = screenToWorld(e.clientX, e.clientY);
    setConnectingFrom({ nodeId, portId, portType, x: world.x, y: world.y });
  };

  const handlePortMouseUp = (e, targetNodeId, targetPortId, targetPortType) => {
    e.stopPropagation();
    if (!connectingFrom) return;
    if (connectingFrom.nodeId === targetNodeId) return; // No self loops
    if (connectingFrom.portType === targetPortType) return; // Output must connect to Input

    pushUndo();
    const fromNode = connectingFrom.portType === 'out' ? connectingFrom.nodeId : targetNodeId;
    const fromPort = connectingFrom.portType === 'out' ? connectingFrom.portId : targetPortId;
    const toNode = connectingFrom.portType === 'in' ? connectingFrom.nodeId : targetNodeId;
    const toPort = connectingFrom.portType === 'in' ? connectingFrom.portId : targetPortId;

    const newConn = {
      id: `conn_${Date.now()}`,
      fromNode,
      fromPort,
      toNode,
      toPort,
      color: '#fab50d',
    };
    setConnections((prev) => [...prev, newConn]);
    setConnectingFrom(null);
    if (showToast) showToast('Nodes connected!', 'info');
  };

  // Add Specific Nodes
  const spawnNode = (config) => {
    pushUndo();
    const world = screenToWorld(mousePos.x || window.innerWidth / 2, mousePos.y || window.innerHeight / 2);
    const defaults = getDefaultNodeDimensions(config.nodeType || 'wrangle');
    const newNode = {
      id: `node_${Date.now()}`,
      title: config.title || 'custom_node',
      category: config.category || 'SOP',
      nodeType: config.nodeType || 'wrangle',
      x: world.x - 100,
      y: world.y - 60,
      width: config.width || defaults.width,
      height: config.height || defaults.height,
      color: config.color || '#fab50d',
      signal: config.signal || 'none',
      code: config.code || '',
      flags: { display: true, bypass: false, template: false },
      customData: config.customData || {},
    };
    setNodes((prev) => [...prev, newNode]);
    setIsSearchOpen(false);
    if (showToast) showToast(`Added ${config.title} to Canvas!`, 'success');
  };

  // Add Backdrop with Container Detection
  const handleAddBackdrop = () => {
    pushUndo();
    const world = screenToWorld(window.innerWidth / 2, window.innerHeight / 2);
    const newBd = {
      id: `bd_${Date.now()}`,
      title: 'CONTAINER: NETWORK GROUP',
      x: world.x - 60,
      y: world.y - 60,
      width: 520,
      height: 360,
      color: 'rgba(250, 181, 13, 0.08)',
    };
    setBackdrops((prev) => [...prev, newBd]);
    if (showToast) showToast('Created grouping container backdrop!', 'success');
  };

  // Push ENTIRE Canvas Network (All Node Types, Containers, Wires, Parameter UI) to Houdini
  const handlePushToHoudini = async () => {
    if (showToast) showToast('Synthesizing full KV Studio Python network for Houdini (Port 1881)...', 'info');

    const pyScript = buildHoudiniCanvasScript({ nodes, connections, backdrops, stickies });

    try {
      if (window.electronAPI?.copyToClipboard) {
        await window.electronAPI.copyToClipboard(pyScript);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(pyScript);
      }

      if (window.electronAPI?.pushToHoudini) {
        const res = await window.electronAPI.pushToHoudini({
          action: 'exec_python',
          code: pyScript,
          title: 'kv_canvas_network',
        });
        if (res && res.success) {
          if (showToast) showToast('Generated full Canvas network & Parameter Window UI inside Houdini /obj/!', 'success');
        } else {
          if (showToast) showToast('Copied full Houdini Python script (ALL nodes & containers) to clipboard! Paste in Houdini Python Shell.', 'info');
        }
      } else {
        if (showToast) showToast('Copied full Houdini Python script (ALL nodes & containers) to clipboard!', 'info');
      }
    } catch (e) {
      try {
        navigator.clipboard.writeText(pyScript);
      } catch {}
      if (showToast) showToast('Copied full Houdini Python script to clipboard!', 'info');
    }
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onWheel={handleWheel}
      onClick={() => {
        if (didMarqueeDragRef.current) {
          didMarqueeDragRef.current = false;
          setActiveSignalMenuNodeId(null);
          setActiveColorMenuEntity(null);
          return;
        }
        clearSelection();
        setActiveSignalMenuNodeId(null);
        setActiveColorMenuEntity(null);
      }}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: '#0a0a0c',
        backgroundImage: `radial-gradient(circle, rgba(250, 181, 13, 0.12) 1px, transparent 1px)`,
        backgroundSize: `${24 * zoom}px ${24 * zoom}px`,
        backgroundPosition: `${pan.x}px ${pan.y}px`,
        position: 'relative',
        overflow: 'hidden',
        cursor: isDrawMode ? 'crosshair' : isPanning ? 'grabbing' : 'default',
        userSelect: 'none',
      }}
    >
      {/* Top Floating Control Toolbar */}
      <div
        style={{
          position: 'absolute',
          top: 14,
          left: 16,
          zIndex: 100,
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          backgroundColor: 'rgba(10, 10, 12, 0.92)',
          border: '1.5px solid rgba(250, 181, 13, 0.4)',
          borderRadius: 12,
          padding: '6px 12px',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.85), 0 0 15px rgba(250, 181, 13, 0.15)',
          backdropFilter: 'blur(12px)',
          maxWidth: 'calc(100% - 32px)',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Quick Search All Nodes */}
        <button
          onClick={() => setIsSearchOpen(true)}
          title="Search All Available Nodes (Ctrl + S)"
          style={{
            padding: '6px 12px',
            borderRadius: 8,
            backgroundColor: 'rgba(250, 181, 13, 0.18)',
            border: '1px solid rgba(250, 181, 13, 0.5)',
            color: '#fab50d',
            fontSize: 12,
            fontWeight: 800,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <Search style={{ width: 13, height: 13 }} />
          <span>Search Nodes (Ctrl+S)</span>
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '0 2px' }} />

        {/* Quick Add Core VFX Nodes */}
        <button
          onClick={() => spawnNode({ title: 'attribwrangle_sop', category: 'SOP', nodeType: 'wrangle', color: '#fab50d' })}
          title="Add SOP Wrangle Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#fab50d',
            color: '#000',
            fontSize: 11.5,
            fontWeight: 800,
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
          }}
        >
          <Plus style={{ width: 13, height: 13 }} />
          <span>SOP</span>
        </button>

        <button
          onClick={() => spawnNode({ title: 'pyrosolver_dop', category: 'DOP', nodeType: 'wrangle', color: '#f97316' })}
          title="Add DOP Solver Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: 'rgba(249, 115, 22, 0.2)',
            border: '1px solid rgba(249, 115, 22, 0.5)',
            color: '#f97316',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
          }}
        >
          <Plus style={{ width: 13, height: 13 }} />
          <span>DOP</span>
        </button>

        <button
          onClick={() => spawnNode({ title: 'pop_solver_pop', category: 'POP', nodeType: 'wrangle', color: '#10b981' })}
          title="Add POP Particle Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            border: '1px solid rgba(16, 185, 129, 0.5)',
            color: '#10b981',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            cursor: 'pointer',
          }}
        >
          <Plus style={{ width: 13, height: 13 }} />
          <span>POP</span>
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '0 2px' }} />

        {/* Specialized In-Built Nodes Menu */}
        <button
          onClick={() =>
            spawnNode({
              title: 'sketch_pen_pad',
              category: 'DRAW',
              nodeType: 'sketch_pen',
              width: 340,
              height: 290,
              color: '#38bdf8',
              customData: { tool: 'smooth', color: '#fab50d', thickness: 3, strokes: [] },
            })
          }
          title="Add Sketch Pen Node (Color, Stroke, Thickness)"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#38bdf8',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <PenTool style={{ width: 13, height: 13 }} />
          <span>Sketch</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'link_embed_player',
              category: 'MEDIA',
              nodeType: 'link_embed',
              width: 360,
              height: 320,
              color: '#ec4899',
              customData: { url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', viewMode: 'player' },
            })
          }
          title="Add Link Embed Node (YouTube, X, LinkedIn, Instagram, Vimeo, Dailymotion)"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#ec4899',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <Film style={{ width: 13, height: 13 }} />
          <span>Link</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'file_asset_embed',
              category: 'FILE',
              nodeType: 'file_embed',
              width: 310,
              height: 230,
              color: '#a855f7',
              customData: { fileName: '', filePath: '', ext: '', sizeFormatted: '' },
            })
          }
          title="Add File Embed Node (VFX Assets, OBJ, HIP, RAT, HDR, Video, Audio)"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#a855f7',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <FileBox style={{ width: 13, height: 13 }} />
          <span>File</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'paint_board',
              category: 'PAINT',
              nodeType: 'paint',
              width: 350,
              height: 310,
              color: '#f59e0b',
              customData: { tool: 'brush', color: '#f59e0b', thickness: 6, opacity: 1.0, strokes: [] },
            })
          }
          title="Add Paint Drawing Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#f59e0b',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <Palette style={{ width: 13, height: 13 }} />
          <span>Paint</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'shape_solid',
              category: 'SHAPE',
              nodeType: 'shapes',
              width: 260,
              height: 260,
              color: '#10b981',
              customData: { shape: 'circle', color: '#fab50d' },
            })
          }
          title="Add Solid Shape Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#10b981',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <Circle style={{ width: 13, height: 13 }} />
          <span>Shape</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'shape_outline',
              category: 'OUTLINE',
              nodeType: 'outline',
              width: 260,
              height: 260,
              color: '#06b6d4',
              customData: { shape: 'hexagon', strokeColor: '#06b6d4', strokeWidth: 4 },
            })
          }
          title="Add Outline Wireframe Shape Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#06b6d4',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <Square style={{ width: 13, height: 13 }} />
          <span>Outline</span>
        </button>

        <button
          onClick={() =>
            spawnNode({
              title: 'notes_document',
              category: 'NOTE',
              nodeType: 'notes',
              width: 280,
              color: '#fef08a',
              customData: {
                text: 'Production Shot Note:\nRefine turbulence frequency on smoke burst.',
                fontSize: 13,
                fontFamily: 'sans-serif',
                isBold: false,
                isUnderline: false,
                isStrike: false,
                color: '#ffffff',
                align: 'left',
              },
            })
          }
          title="Add Rich Notes Node"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#fef08a',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <FileText style={{ width: 13, height: 13 }} />
          <span>Notes</span>
        </button>

        <button
          onClick={handleAddBackdrop}
          title="Add Group Container Backdrop Node (Moves all inside nodes together)"
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            backgroundColor: '#16161a',
            border: '1px solid #333',
            color: '#38bdf8',
            fontSize: 11.5,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            cursor: 'pointer',
          }}
        >
          <Box style={{ width: 13, height: 13 }} />
          <span>Backdrop Container</span>
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '0 2px' }} />

        {/* Undo / Redo */}
        <button
          onClick={handleUndo}
          disabled={undoStack.length === 0}
          title="Undo (Ctrl + Z)"
          style={{
            background: 'none',
            border: 'none',
            color: undoStack.length > 0 ? '#fab50d' : '#555',
            cursor: undoStack.length > 0 ? 'pointer' : 'default',
            padding: 4,
          }}
        >
          <Undo2 style={{ width: 15, height: 15 }} />
        </button>

        <button
          onClick={handleRedo}
          disabled={redoStack.length === 0}
          title="Redo (Ctrl + R / Ctrl + Y)"
          style={{
            background: 'none',
            border: 'none',
            color: redoStack.length > 0 ? '#fab50d' : '#555',
            cursor: redoStack.length > 0 ? 'pointer' : 'default',
            padding: 4,
          }}
        >
          <Redo2 style={{ width: 15, height: 15 }} />
        </button>

        <div style={{ width: 1, height: 20, backgroundColor: 'rgba(255, 255, 255, 0.15)', margin: '0 2px' }} />

        {/* Push to Houdini */}
        <button
          onClick={handlePushToHoudini}
          title="Push entire node network to live Houdini /obj/ session"
          className="btn-gold-gradient"
          style={{
            padding: '6px 14px',
            borderRadius: 8,
            fontSize: 11.5,
            fontWeight: 900,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            cursor: 'pointer',
          }}
        >
          <Send style={{ width: 13, height: 13 }} />
          <span>PUSH TO HOUDINI</span>
        </button>
      </div>

      {/* Top Right Zoom Controls & Shortcut Help (Kept down below toolbar to avoid overlap) */}
      <div
        style={{
          position: 'absolute',
          top: 68,
          right: 16,
          zIndex: 90,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backgroundColor: 'rgba(10, 10, 12, 0.92)',
          border: '1px solid rgba(255, 255, 255, 0.18)',
          borderRadius: 10,
          padding: '5px 12px',
          boxShadow: '0 6px 20px rgba(0, 0, 0, 0.75)',
          backdropFilter: 'blur(10px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <span style={{ fontSize: 10.5, color: '#888', fontFamily: 'var(--font-mono)' }}>
          LMB Drag: Select | Alt+LMB: Pan | Ctrl+LMB: Zoom | Del: Delete
        </span>
        <div style={{ width: 1, height: 14, backgroundColor: '#333' }} />
        <button
          onClick={() => setZoom((z) => Math.min(z * 1.2, 4.0))}
          style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', padding: 2 }}
          title="Zoom In"
        >
          <ZoomIn style={{ width: 14, height: 14 }} />
        </button>
        <span style={{ fontSize: 11, fontWeight: 800, color: '#fab50d', minWidth: 42, textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
          {Math.round(zoom * 100)}%
        </span>
        <button
          onClick={() => setZoom((z) => Math.max(z * 0.8, 0.15))}
          style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', padding: 2 }}
          title="Zoom Out"
        >
          <ZoomOut style={{ width: 14, height: 14 }} />
        </button>
        <button
          onClick={() => {
            setZoom(1.0);
            setPan({ x: 360, y: 200 });
          }}
          style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', padding: 2 }}
          title="Recenter Canvas View"
        >
          <RotateCcw style={{ width: 13, height: 13 }} />
        </button>
      </div>

      {/* Floating Node Search Modal (Ctrl + S) */}
      {isSearchOpen && (
        <div
          style={{
            position: 'absolute',
            top: 65,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1000,
            width: 480,
            backgroundColor: '#0d0d10',
            border: '1.5px solid #fab50d',
            borderRadius: 12,
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.95), 0 0 25px rgba(250, 181, 13, 0.25)',
            overflow: 'hidden',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid rgba(255, 255, 255, 0.1)' }}>
            <Search style={{ width: 18, height: 18, color: '#fab50d', marginRight: 10 }} />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all available nodes (e.g. Wrangle, Pyro, POP, Sketch, Link, File, Notes, Shape)..."
              style={{
                width: '100%',
                background: 'none',
                border: 'none',
                outline: 'none',
                color: '#fff',
                fontSize: 13.5,
                fontFamily: 'var(--font-mono)',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') setIsSearchOpen(false);
              }}
            />
          </div>

          <div style={{ maxHeight: 320, overflowY: 'auto', padding: 8 }}>
            {[
              { title: 'Attribute Wrangle (SOP)', cat: 'SOP', type: 'wrangle', desc: 'Point/Primitive VEX Attribute manipulation', color: '#fab50d' },
              { title: 'Pyro Solver GPU (DOP)', cat: 'DOP', type: 'wrangle', desc: 'Gas combustion, density, smoke simulation', color: '#f97316' },
              { title: 'Particle Solver (POP)', cat: 'POP', type: 'wrangle', desc: 'POP particle forces, velocity, pscale', color: '#10b981' },
              { title: 'Sketch Pen Drawing Node', cat: 'DRAW', type: 'sketch_pen', desc: 'Interactive canvas sketch with styles & thickness', color: '#38bdf8' },
              { title: 'Link Embed Player (YouTube/Vimeo)', cat: 'MEDIA', type: 'link_embed', desc: 'Embed responsive video player preview', color: '#ec4899' },
              { title: 'File Asset Embed Node', cat: 'FILE', type: 'file_embed', desc: 'Embed VFX files (.hip, .obj, .hdr, .rat, .mp4, audio)', color: '#a855f7' },
              { title: 'Paint Board Node', cat: 'PAINT', type: 'paint', desc: 'Freehand art pad with brush & eraser', color: '#f59e0b' },
              { title: 'Solid Vector Shape', cat: 'SHAPE', type: 'shapes', desc: 'Circle, Square, Arrow, Triangle, Star', color: '#10b981' },
              { title: 'Outline Wireframe Shape', cat: 'OUTLINE', type: 'outline', desc: 'Wireframe shapes without fill', color: '#06b6d4' },
              { title: 'Rich Notes Document', cat: 'NOTE', type: 'notes', desc: 'Formatted notes with bold, underline, fonts', color: '#fef08a' },
              { title: 'Backdrop Container Frame', cat: 'BOX', type: 'backdrop', desc: 'Group container for moving nodes together', color: '#38bdf8' },
            ]
              .filter((item) => item.title.toLowerCase().includes(searchQuery.toLowerCase()) || item.desc.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((item, idx) => (
                <div
                  key={idx}
                  onClick={() => {
                    if (item.type === 'backdrop') {
                      handleAddBackdrop();
                    } else {
                      spawnNode({
                        title: item.title,
                        category: item.cat,
                        nodeType: item.type,
                        color: item.color,
                      });
                    }
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 12px',
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'all 0.12s ease',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(250, 181, 13, 0.15)')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                >
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{item.title}</div>
                    <div style={{ fontSize: 11, color: '#888' }}>{item.desc}</div>
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 4,
                      backgroundColor: item.color,
                      color: '#000',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {item.cat}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Floating Multi-Selection Action Bar */}
      {totalSelectedCount > 1 && (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            position: 'absolute',
            bottom: 18,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 120,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            backgroundColor: 'rgba(12, 12, 16, 0.96)',
            border: '1.5px solid #fab50d',
            borderRadius: 12,
            padding: '7px 14px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.85), 0 0 20px rgba(250, 181, 13, 0.25)',
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 800, color: '#fab50d', fontFamily: 'var(--font-mono)' }}>
            {totalSelectedCount} Selected — Drag any to move all
          </span>
          <button
            onClick={deleteSelectedItems}
            style={{
              padding: '4px 10px',
              borderRadius: 6,
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid #ef4444',
              color: '#f87171',
              fontSize: 11,
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <Trash2 style={{ width: 12, height: 12 }} />
            <span>Delete All ({totalSelectedCount})</span>
          </button>
          <button
            onClick={clearSelection}
            style={{
              padding: '4px 8px',
              borderRadius: 6,
              backgroundColor: '#1a1a22',
              border: '1px solid #333',
              color: '#aaa',
              fontSize: 11,
              cursor: 'pointer',
            }}
          >
            Clear
          </button>
        </div>
      )}

      {/* Infinite Transformed World Surface */}
      <div
        data-canvas-surface="true"
        style={{
          transformOrigin: '0 0',
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          width: '100%',
          height: '100%',
          position: 'absolute',
          top: 0,
          left: 0,
        }}
      >
        {/* LMB Marquee Selection Box */}
        {selectionBox && (
          <div
            style={{
              position: 'absolute',
              left: Math.min(selectionBox.startX, selectionBox.endX),
              top: Math.min(selectionBox.startY, selectionBox.endY),
              width: Math.abs(selectionBox.endX - selectionBox.startX),
              height: Math.abs(selectionBox.endY - selectionBox.startY),
              backgroundColor: 'rgba(250, 181, 13, 0.12)',
              border: '1.5px dashed #fab50d',
              borderRadius: 4,
              pointerEvents: 'none',
              zIndex: 95,
              boxShadow: '0 0 18px rgba(250, 181, 13, 0.25)',
            }}
          />
        )}

        {/* Layer 0: Backdrops (Grouping Containers with 8-way resize & Magnetic Snap) */}
        {backdrops.map((bd) => {
          const isSelected = isEntitySelected('backdrop', bd.id);
          const isMagnetic = magneticTargetBdId === bd.id;
          return (
            <div
              key={bd.id}
              onClick={(e) => {
                e.stopPropagation();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (e.shiftKey) {
                  toggleSelectItem('backdrop', bd.id);
                  return;
                }
                const world = screenToWorld(e.clientX, e.clientY);
                if (isEntitySelected('backdrop', bd.id) && totalSelectedCount > 1) {
                  pushUndo();
                  startMultiDrag(world.x, world.y);
                  return;
                }
                selectSingle('backdrop', bd.id);
                pushUndo();

                // Detect all nodes whose centers are inside this backdrop and store original coords
                const origNodePositions = {};
                nodes.forEach((n) => {
                  const nw = n.width || 270;
                  const nh = n.height || getDefaultNodeDimensions(n.nodeType).height;
                  const cx = n.x + nw / 2;
                  const cy = n.y + nh / 2;
                  if (cx >= bd.x && cx <= bd.x + bd.width && cy >= bd.y && cy <= bd.y + bd.height) {
                    origNodePositions[n.id] = { x: n.x, y: n.y };
                  }
                });

                setDraggingEntity({
                  type: 'backdrop',
                  id: bd.id,
                  origX: bd.x,
                  origY: bd.y,
                  offsetX: world.x - bd.x,
                  offsetY: world.y - bd.y,
                  origNodePositions,
                });
              }}
              style={{
                position: 'absolute',
                left: bd.x,
                top: bd.y,
                width: bd.width,
                height: bd.height,
                backgroundColor: isMagnetic ? 'rgba(56, 189, 248, 0.12)' : bd.color,
                border: isMagnetic
                  ? '2.5px dashed #38bdf8'
                  : isSelected
                  ? '2px dashed #fab50d'
                  : '1.5px dashed rgba(250, 181, 13, 0.45)',
                borderRadius: 16,
                padding: 12,
                zIndex: 1,
                transition: 'border-color 0.12s ease, box-shadow 0.12s ease',
                boxShadow: isMagnetic
                  ? '0 0 32px rgba(56, 189, 248, 0.4)'
                  : isSelected
                  ? '0 0 25px rgba(250, 181, 13, 0.25)'
                  : 'none',
              }}
            >
              <ResizeHandles
                accentColor={isMagnetic ? '#38bdf8' : '#fab50d'}
                onStartResize={(dir, e) => startResize('backdrop', bd.id, dir, bd.x, bd.y, bd.width, bd.height, e)}
              />
              {isMagnetic && (
                <div
                  style={{
                    position: 'absolute',
                    top: -12,
                    right: 16,
                    padding: '2px 8px',
                    borderRadius: 999,
                    backgroundColor: '#38bdf8',
                    color: '#000',
                    fontSize: 9.5,
                    fontWeight: 900,
                    fontFamily: 'var(--font-mono)',
                    boxShadow: '0 0 12px rgba(56,189,248,0.7)',
                  }}
                >
                  MAGNETIC SNAP READY
                </div>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <input
                  type="text"
                  value={bd.title}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBackdrops((prev) => prev.map((b) => (b.id === bd.id ? { ...b, title: val } : b)));
                  }}
                  style={{
                    fontSize: 12,
                    fontWeight: 800,
                    color: '#fab50d',
                    letterSpacing: 0.8,
                    fontFamily: 'var(--font-mono)',
                    background: 'none',
                    border: 'none',
                    outline: 'none',
                    width: '75%',
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {/* Backdrop Color Swatch */}
                  {['rgba(250, 181, 13, 0.08)', 'rgba(56, 189, 248, 0.08)', 'rgba(16, 185, 129, 0.08)', 'rgba(168, 85, 247, 0.08)'].map(
                    (c) => (
                      <div
                        key={c}
                        onClick={(e) => {
                          e.stopPropagation();
                          setBackdrops((prev) => prev.map((b) => (b.id === bd.id ? { ...b, color: c } : b)));
                        }}
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: 999,
                          backgroundColor: c.replace('0.08', '0.8'),
                          cursor: 'pointer',
                        }}
                      />
                    )
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      pushUndo();
                      setBackdrops((prev) => prev.filter((b) => b.id !== bd.id));
                    }}
                    style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
                  >
                    <Trash2 style={{ width: 13, height: 13 }} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Layer 1: SVG Connection Bézier Wires */}
        <svg
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 12000,
            height: 12000,
            pointerEvents: 'none',
            overflow: 'visible',
            zIndex: 10,
          }}
        >
          {connections.map((conn) => {
            const from = nodes.find((n) => n.id === conn.fromNode);
            const to = nodes.find((n) => n.id === conn.toNode);
            if (!from || !to) return null;

            const fromH = from.height || getDefaultNodeDimensions(from.nodeType).height;
            const x1 = from.x + from.width / 2;
            const y1 = from.y + fromH;
            const x2 = to.x + to.width / 2;
            const y2 = to.y;

            const dy = Math.max(Math.abs(y2 - y1) * 0.5, 40);
            const pathD = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
            const isSelected = isEntitySelected('wire', conn.id);
            const wireColor = conn.color || '#fab50d';

            return (
              <g
                key={conn.id}
                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (e.shiftKey) {
                    toggleSelectItem('wire', conn.id);
                  } else {
                    selectSingle('wire', conn.id);
                  }
                }}
              >
                {/* Glow Wire Layer */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={isSelected ? '#38bdf8' : wireColor}
                  strokeOpacity={isSelected ? 0.6 : 0.25}
                  strokeWidth={isSelected ? 10 : 7}
                />
                {/* Core Wire Layer */}
                <path d={pathD} fill="none" stroke={isSelected ? '#ffffff' : wireColor} strokeWidth={isSelected ? 3.5 : 2.5} />
              </g>
            );
          })}

          {/* Active Wire Dragging from Port */}
          {connectingFrom && (
            <path
              d={`M ${connectingFrom.x} ${connectingFrom.y} L ${screenToWorld(mousePos.x, mousePos.y).x} ${screenToWorld(mousePos.x, mousePos.y).y}`}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={2.5}
              strokeDasharray="5,5"
            />
          )}
        </svg>

        {/* Selected Wire Controls Float (Color change & Delete) */}
        {selectedWireId && (
          <div
            style={{
              position: 'absolute',
              left: mousePos.x,
              top: mousePos.y,
              zIndex: 999,
              backgroundColor: '#121216',
              border: '1px solid #fab50d',
              borderRadius: 8,
              padding: '6px 10px',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              boxShadow: '0 8px 24px rgba(0,0,0,0.8)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <span style={{ fontSize: 11, fontWeight: 700, color: '#fab50d' }}>Wire:</span>
            {WIRE_PALETTE.map((c) => (
              <div
                key={c}
                onClick={() => {
                  setConnections((prev) => prev.map((conn) => (conn.id === selectedWireId ? { ...conn, color: c } : conn)));
                }}
                style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: c, cursor: 'pointer' }}
              />
            ))}
            <button
              onClick={() => {
                pushUndo();
                setConnections((prev) => prev.filter((conn) => conn.id !== selectedWireId));
                clearSelection();
              }}
              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', marginLeft: 4 }}
              title="Delete Wire"
            >
              <Trash2 style={{ width: 14, height: 14 }} />
            </button>
          </div>
        )}

        {/* Layer 2: Freehand Drawings */}
        <svg
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: 12000,
            height: 12000,
            pointerEvents: 'none',
            overflow: 'visible',
            zIndex: 15,
          }}
        >
          {strokes.map((st, sIdx) => {
            if (st.points.length < 2) return null;
            const d = st.points.reduce((acc, p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), '');
            return (
              <path
                key={sIdx}
                d={d}
                fill="none"
                stroke={st.color}
                strokeWidth={st.size}
                strokeLinecap="round"
                strokeLinejoin="round"
                filter={st.type === 'neon' ? 'drop-shadow(0px 0px 6px rgba(250, 181, 13, 0.8))' : 'none'}
              />
            );
          })}
          {currentStroke && currentStroke.points.length > 1 && (
            <path
              d={currentStroke.points.reduce((acc, p, idx) => (idx === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`), '')}
              fill="none"
              stroke={currentStroke.color}
              strokeWidth={currentStroke.size}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>

        {/* Layer 3: Pinned Reference Cards (PureRef style, 8-way resizable) */}
        {references.map((ref) => {
          const rw = ref.width || 340;
          const rh = ref.height || 220;
          const isRefSel = isEntitySelected('ref', ref.id);
          return (
            <div
              key={ref.id}
              onClick={(e) => {
                e.stopPropagation();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (e.shiftKey) {
                  toggleSelectItem('ref', ref.id);
                  return;
                }
                const world = screenToWorld(e.clientX, e.clientY);
                if (isEntitySelected('ref', ref.id) && totalSelectedCount > 1) {
                  pushUndo();
                  startMultiDrag(world.x, world.y);
                  return;
                }
                selectSingle('ref', ref.id);
                pushUndo();
                setDraggingEntity({ type: 'ref', id: ref.id, offsetX: world.x - ref.x, offsetY: world.y - ref.y });
              }}
              style={{
                position: 'absolute',
                left: ref.x,
                top: ref.y,
                width: rw,
                height: rh,
                backgroundColor: '#111114',
                border: isRefSel ? '2px solid #fab50d' : '1.5px solid rgba(250, 181, 13, 0.35)',
                borderRadius: 10,
                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
                zIndex: 20,
                overflow: 'visible',
                display: 'flex',
                flexDirection: 'column',
                opacity: ref.opacity || 1.0,
              }}
            >
              <ResizeHandles
                accentColor="#fab50d"
                onStartResize={(dir, e) => startResize('ref', ref.id, dir, ref.x, ref.y, rw, rh, e)}
              />
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  width: '100%',
                  height: '100%',
                  borderRadius: 9,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '4px 8px',
                    backgroundColor: '#18181c',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                    cursor: 'grab',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <ImageIcon style={{ width: 12, height: 12, color: '#fab50d' }} />
                    <span style={{ fontSize: 10.5, fontWeight: 700, color: '#e5e7eb' }}>{ref.title}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      pushUndo();
                      setReferences((prev) => prev.filter((r) => r.id !== ref.id));
                    }}
                    style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer' }}
                  >
                    <Trash2 style={{ width: 12, height: 12 }} />
                  </button>
                </div>
                <img src={ref.src} alt={ref.title} style={{ width: '100%', flex: 1, minHeight: 0, objectFit: 'contain', display: 'block', backgroundColor: '#000' }} draggable={false} />
              </div>
            </div>
          );
        })}

        {/* Layer 4: All Procedural Nodes (8-way Resizable + Interactive Widgets) */}
        {nodes.map((n) => {
          const isSelected = isEntitySelected('node', n.id);
          const signalInfo = SIGNAL_OPTIONS.find((s) => s.id === n.signal) || SIGNAL_OPTIONS[0];
          const SignalIcon = signalInfo.icon;
          const defaults = getDefaultNodeDimensions(n.nodeType);
          const nw = n.width || defaults.width;
          const nh = n.height || defaults.height;

          return (
            <div
              key={n.id}
              onClick={(e) => {
                e.stopPropagation();
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                if (e.shiftKey) {
                  toggleSelectItem('node', n.id);
                  return;
                }
                const world = screenToWorld(e.clientX, e.clientY);
                if (isEntitySelected('node', n.id) && totalSelectedCount > 1) {
                  pushUndo();
                  startMultiDrag(world.x, world.y);
                  return;
                }
                selectSingle('node', n.id);
                pushUndo();
                setDraggingEntity({ type: 'node', id: n.id, offsetX: world.x - n.x, offsetY: world.y - n.y });
              }}
              style={{
                position: 'absolute',
                left: n.x,
                top: n.y,
                width: nw,
                height: nh,
                backgroundColor: '#121215',
                border: isSelected ? '2px solid #fab50d' : `1.5px solid ${n.color || 'rgba(250, 181, 13, 0.4)'}`,
                borderRadius: 12,
                boxShadow: isSelected ? '0 0 25px rgba(250, 181, 13, 0.5)' : '0 10px 30px rgba(0, 0, 0, 0.8)',
                zIndex: activeSignalMenuNodeId === n.id ? 60 : 30,
                overflow: 'visible',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {/* All 8-Direction Resize Handles */}
              <ResizeHandles
                accentColor={n.color || '#fab50d'}
                onStartResize={(dir, e) => startResize('node', n.id, dir, n.x, n.y, nw, nh, e)}
              />

              {/* Input Connection Socket (Top) */}
              <div
                onMouseDown={(e) => handlePortMouseDown(e, n.id, 'in_0', 'in')}
                onMouseUp={(e) => handlePortMouseUp(e, n.id, 'in_0', 'in')}
                title="Input Connection Socket (Click/Drag to connect)"
                style={{
                  position: 'absolute',
                  top: -6,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 14,
                  height: 12,
                  backgroundColor: n.color || '#fab50d',
                  borderRadius: 3,
                  cursor: 'crosshair',
                  zIndex: 50,
                  border: '1.5px solid #000',
                }}
              />

              {/* Node Header */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '7px 10px',
                  backgroundColor: '#19191e',
                  borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                  borderTopLeftRadius: 11,
                  borderTopRightRadius: 11,
                  cursor: 'grab',
                  flexShrink: 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0, flex: 1 }}>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 900,
                      padding: '2px 5px',
                      borderRadius: 4,
                      backgroundColor: n.color || '#fab50d',
                      color: '#000',
                      fontFamily: 'var(--font-mono)',
                      flexShrink: 0,
                    }}
                  >
                    {n.category}
                  </span>
                  <input
                    type="text"
                    value={n.title}
                    onMouseDown={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, title: val } : node)));
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: '#fff',
                      fontSize: 12,
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                      width: '100%',
                      minWidth: 40,
                    }}
                  />
                </div>

                {/* Right Header Actions: Signal Badge, Color Picker, Trash */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                  {/* Signal Icon Badge */}
                  <div style={{ position: 'relative' }}>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSignalMenuNodeId(activeSignalMenuNodeId === n.id ? null : n.id);
                      }}
                      title={`Signal: ${signalInfo.label} (Click to change)`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 3,
                        padding: '2px 6px',
                        borderRadius: 6,
                        backgroundColor: signalInfo.bg,
                        border: `1px solid ${signalInfo.color}`,
                        color: signalInfo.color,
                        fontSize: 9.5,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      <SignalIcon style={{ width: 11, height: 11 }} />
                      {signalInfo.id !== 'none' && <span>{signalInfo.label.split(' ')[0]}</span>}
                    </button>

                    {/* Signal Dropdown Selector */}
                    {activeSignalMenuNodeId === n.id && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '100%',
                          right: 0,
                          marginTop: 4,
                          backgroundColor: '#121216',
                          border: '1.5px solid #fab50d',
                          borderRadius: 8,
                          padding: 4,
                          width: 190,
                          zIndex: 999,
                          boxShadow: '0 8px 24px rgba(0,0,0,0.9)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        {SIGNAL_OPTIONS.map((sig) => {
                          const Icon = sig.icon;
                          return (
                            <div
                              key={sig.id}
                              onClick={() => {
                                setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, signal: sig.id } : node)));
                                setActiveSignalMenuNodeId(null);
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                padding: '5px 8px',
                                borderRadius: 5,
                                fontSize: 11,
                                fontWeight: 600,
                                color: sig.color,
                                cursor: 'pointer',
                              }}
                              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(250, 181, 13, 0.15)')}
                              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                            >
                              <Icon style={{ width: 12, height: 12 }} />
                              <span>{sig.label}</span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Color Picker Toggle */}
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      const nextCol = NODE_PALETTE[(NODE_PALETTE.indexOf(n.color) + 1) % NODE_PALETTE.length];
                      setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, color: nextCol } : node)));
                    }}
                    title="Change Node Accent Color"
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 999,
                      backgroundColor: n.color || '#fab50d',
                      cursor: 'pointer',
                      border: '1px solid #fff',
                    }}
                  />

                  {/* Delete Node */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      pushUndo();
                      setNodes((prev) => prev.filter((node) => node.id !== n.id));
                      setConnections((prev) => prev.filter((c) => c.fromNode !== n.id && c.toNode !== n.id));
                    }}
                    title="Delete Node"
                    style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', padding: 2 }}
                  >
                    <Trash2 style={{ width: 12, height: 12 }} />
                  </button>
                </div>
              </div>

              {/* Flex Body Wrapper with Clean Clipped Inner Corners */}
              <div
                style={{
                  flex: 1,
                  minHeight: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                  borderBottomLeftRadius: 11,
                  borderBottomRightRadius: 11,
                }}
              >
                {/* Type 1: Standard Procedural VEX Wrangle */}
                {n.nodeType === 'wrangle' && (
                  <div
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{ padding: '8px 10px', backgroundColor: '#09090c', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
                  >
                    <textarea
                      value={n.code}
                      onChange={(e) => {
                        const val = e.target.value;
                        setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, code: val } : node)));
                      }}
                      placeholder="// VEX code..."
                      style={{
                        width: '100%',
                        flex: 1,
                        minHeight: 60,
                        background: 'none',
                        border: 'none',
                        outline: 'none',
                        color: '#a1a1aa',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        lineHeight: 1.4,
                        resize: 'none',
                      }}
                    />
                  </div>
                )}

                {/* Type 2: Interactive Sketch Pen Node */}
                {n.nodeType === 'sketch_pen' && (
                  <InteractiveDrawingPad
                    mode="sketch"
                    customData={n.customData}
                    onUpdate={(patch) => updateNodeCustomData(n.id, patch)}
                  />
                )}

                {/* Type 3: Interactive Paint Board Node */}
                {n.nodeType === 'paint' && (
                  <InteractiveDrawingPad
                    mode="paint"
                    customData={n.customData}
                    onUpdate={(patch) => updateNodeCustomData(n.id, patch)}
                  />
                )}

                {/* Type 4: Universal Multi-Platform Link Embed Node */}
                {n.nodeType === 'link_embed' && (
                  <LinkEmbedNodeContent
                    node={n}
                    embedServerUrl={embedServerUrl}
                    onUpdateData={(patch) => updateNodeCustomData(n.id, patch)}
                    showToast={showToast}
                  />
                )}

                {/* Type 5: Real Local File Embed Node */}
                {n.nodeType === 'file_embed' && (
                  <FileEmbedNodeContent
                    node={n}
                    onUpdateData={(patch) => updateNodeCustomData(n.id, patch)}
                    showToast={showToast}
                  />
                )}

                {/* Type 6: Solid Vector Shape Node */}
                {n.nodeType === 'shapes' && (
                  <ShapeNodeContent
                    node={n}
                    isOutline={false}
                    onUpdateData={(patch) => updateNodeCustomData(n.id, patch)}
                  />
                )}

                {/* Type 7: Outline Wireframe Shape Node */}
                {n.nodeType === 'outline' && (
                  <ShapeNodeContent
                    node={n}
                    isOutline={true}
                    onUpdateData={(patch) => updateNodeCustomData(n.id, patch)}
                  />
                )}

                {/* Type 8: Rich Notes Node */}
                {n.nodeType === 'notes' && (
                  <NotesNodeContent
                    node={n}
                    onUpdateData={(patch) => updateNodeCustomData(n.id, patch)}
                  />
                )}
              </div>

              {/* Output Connection Socket (Bottom) */}
              <div
                onMouseDown={(e) => handlePortMouseDown(e, n.id, 'out_0', 'out')}
                onMouseUp={(e) => handlePortMouseUp(e, n.id, 'out_0', 'out')}
                title="Output Connection Socket"
                style={{
                  position: 'absolute',
                  bottom: -6,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  width: 14,
                  height: 12,
                  backgroundColor: n.color || '#fab50d',
                  borderRadius: 3,
                  cursor: 'crosshair',
                  zIndex: 50,
                  border: '1.5px solid #000',
                }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CanvasView;
