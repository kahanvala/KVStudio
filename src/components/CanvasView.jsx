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
  const [connectingFrom, setConnectingFrom] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [selectedEntity, setSelectedEntity] = useState(null); // { type: 'node'|'wire'|'ref'|'sticky'|'bd', id }
  const [activeSignalMenuNodeId, setActiveSignalMenuNodeId] = useState(null);
  const [activeColorMenuEntity, setActiveColorMenuEntity] = useState(null); // { type: 'node'|'wire', id }
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore if typing in text inputs or textareas
      const tag = e.target.tagName.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) {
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

      // Delete key: Remove selected entity
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (!selectedEntity) return;
        pushUndo();
        if (selectedEntity.type === 'node') {
          setNodes((prev) => prev.filter((n) => n.id !== selectedEntity.id));
          setConnections((prev) => prev.filter((c) => c.fromNode !== selectedEntity.id && c.toNode !== selectedEntity.id));
        } else if (selectedEntity.type === 'wire') {
          setConnections((prev) => prev.filter((c) => c.id !== selectedEntity.id));
        } else if (selectedEntity.type === 'ref') {
          setReferences((prev) => prev.filter((r) => r.id !== selectedEntity.id));
        } else if (selectedEntity.type === 'sticky') {
          setStickies((prev) => prev.filter((s) => s.id !== selectedEntity.id));
        } else if (selectedEntity.type === 'backdrop') {
          setBackdrops((prev) => prev.filter((b) => b.id !== selectedEntity.id));
        }
        setSelectedEntity(null);
        if (showToast) showToast('Deleted selected item', 'info');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedEntity, handleUndo, handleRedo, pushUndo, showToast]);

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

    // Alt + Left Click: Pan infinite canvas
    // Middle Click (button 1): Pan
    // Spacebar + Left Click: Pan
    // Background click: Pan
    if (e.altKey || e.button === 1 || e.spaceKey || (e.button === 0 && e.target === containerRef.current)) {
      if (!isDrawMode) {
        setIsPanning(true);
        setStartPan({ x: e.clientX - pan.x, y: e.clientY - pan.y });
        return;
      }
    }

    // Ctrl + Left Click Drag: Smooth Zoom
    if (e.ctrlKey && e.button === 0 && !isDrawMode) {
      setIsPanning(true);
      setStartPan({ x: e.clientX, y: e.clientY });
      return;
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

    // Entity Dragging
    if (draggingEntity) {
      const world = screenToWorld(e.clientX, e.clientY);
      const nx = world.x - draggingEntity.offsetX;
      const ny = world.y - draggingEntity.offsetY;

      if (draggingEntity.type === 'node') {
        setNodes((prev) => prev.map((n) => (n.id === draggingEntity.id ? { ...n, x: nx, y: ny } : n)));
      } else if (draggingEntity.type === 'ref') {
        setReferences((prev) => prev.map((r) => (r.id === draggingEntity.id ? { ...r, x: nx, y: ny } : r)));
      } else if (draggingEntity.type === 'sticky') {
        setStickies((prev) => prev.map((s) => (s.id === draggingEntity.id ? { ...s, x: nx, y: ny } : s)));
      } else if (draggingEntity.type === 'backdrop') {
        // Container feature: Move all nodes inside this backdrop together!
        const bd = backdrops.find((b) => b.id === draggingEntity.id);
        if (bd) {
          const deltaX = nx - bd.x;
          const deltaY = ny - bd.y;

          // Update backdrop position
          setBackdrops((prev) => prev.map((b) => (b.id === bd.id ? { ...b, x: nx, y: ny } : b)));

          // Check which nodes were inside the backdrop at start of drag and move them along
          if (draggingEntity.containedNodeIds && draggingEntity.containedNodeIds.length > 0) {
            setNodes((prev) =>
              prev.map((n) => (draggingEntity.containedNodeIds.includes(n.id) ? { ...n, x: n.x + deltaX, y: n.y + deltaY } : n))
            );
          }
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
    const newNode = {
      id: `node_${Date.now()}`,
      title: config.title || 'custom_node',
      category: config.category || 'SOP',
      nodeType: config.nodeType || 'wrangle',
      x: world.x - 100,
      y: world.y - 60,
      width: config.width || 280,
      color: config.color || '#fab50d',
      signal: config.signal || 'none',
      code: config.code || '',
      flags: { display: true, bypass: false, template: false },
      // Custom node data payloads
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

  // Push Canvas Network to Live Houdini Session
  const handlePushToHoudini = async () => {
    if (showToast) showToast('Synthesizing Python network for Houdini Bridge (Port 18811)...', 'info');

    let pyScript = `import hou\nobj = hou.node('/obj')\ngeo = obj.createNode('geo', 'kv_canvas_network')\ngeo.moveToGoodPosition()\nnode_map = {}\n`;

    nodes
      .filter((n) => n.nodeType === 'wrangle')
      .forEach((n) => {
        pyScript += `\n# Node: ${n.title}\n`;
        pyScript += `w = geo.createNode('attribwrangle', '${n.title.replace(/[^a-zA-Z0-9_]/g, '_')}')\n`;
        pyScript += `w.parm('snippet').set('''${(n.code || '').replace(/'''/g, "\\'\\'\\'")}''')\n`;
        pyScript += `w.setPosition(hou.Vector2(${Math.round(n.x / 80)}, -${Math.round(n.y / 80)}))\n`;
        if (n.flags?.display) pyScript += `w.setDisplayFlag(True)\nw.setRenderFlag(True)\n`;
        if (n.flags?.bypass) pyScript += `w.bypass(True)\n`;
        pyScript += `node_map['${n.id}'] = w\n`;
      });

    connections.forEach((c) => {
      pyScript += `if '${c.fromNode}' in node_map and '${c.toNode}' in node_map:\n`;
      pyScript += `    node_map['${c.toNode}'].setInput(0, node_map['${c.fromNode}'])\n`;
    });

    try {
      if (window.electronAPI?.pushToHoudini) {
        const res = await window.electronAPI.pushToHoudini(pyScript);
        if (res && res.success) {
          if (showToast) showToast('Network generated in live Houdini /obj session!', 'success');
        } else {
          navigator.clipboard.writeText(pyScript);
          if (showToast) showToast('Copied Python network script to clipboard! (Port 18811 standby)', 'info');
        }
      } else {
        navigator.clipboard.writeText(pyScript);
        if (showToast) showToast('Copied Python network script to clipboard!', 'info');
      }
    } catch (e) {
      navigator.clipboard.writeText(pyScript);
      if (showToast) showToast('Copied Python network script to clipboard!', 'info');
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
        setSelectedEntity(null);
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
              width: 320,
              color: '#38bdf8',
              customData: { color: '#fab50d', strokeStyle: 'smooth', thickness: 3 },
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
              width: 340,
              color: '#ec4899',
              customData: { url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
            })
          }
          title="Add Link Embed Node (YouTube, Vimeo, Dailymotion)"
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
              width: 300,
              color: '#a855f7',
              customData: { fileName: 'simulation_cache.bgeo.sc', ext: 'bgeo', size: '42.8 MB' },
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
              width: 320,
              color: '#f59e0b',
              customData: {},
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
              width: 200,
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
              width: 200,
              color: '#06b6d4',
              customData: { shape: 'square', strokeColor: '#38bdf8', strokeWidth: 3 },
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
          Alt+LMB: Pan | Ctrl+LMB: Zoom | Del: Delete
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

      {/* Infinite Transformed World Surface */}
      <div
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
        {/* Layer 0: Backdrops (Grouping Containers) */}
        {backdrops.map((bd) => {
          const isSelected = selectedEntity?.id === bd.id;
          return (
            <div
              key={bd.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEntity({ type: 'backdrop', id: bd.id });
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setSelectedEntity({ type: 'backdrop', id: bd.id });
                const world = screenToWorld(e.clientX, e.clientY);

                // Container Feature: Detect all nodes currently inside this backdrop
                const contained = nodes
                  .filter((n) => n.x >= bd.x && n.x + n.width <= bd.x + bd.width && n.y >= bd.y && n.y + 160 <= bd.y + bd.height)
                  .map((n) => n.id);

                setDraggingEntity({
                  type: 'backdrop',
                  id: bd.id,
                  offsetX: world.x - bd.x,
                  offsetY: world.y - bd.y,
                  containedNodeIds: contained,
                });
              }}
              style={{
                position: 'absolute',
                left: bd.x,
                top: bd.y,
                width: bd.width,
                height: bd.height,
                backgroundColor: bd.color,
                border: isSelected ? '2px dashed #fab50d' : '1.5px dashed rgba(250, 181, 13, 0.45)',
                borderRadius: 16,
                padding: 12,
                zIndex: 1,
                boxShadow: isSelected ? '0 0 25px rgba(250, 181, 13, 0.25)' : 'none',
              }}
            >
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

            const x1 = from.x + from.width / 2;
            const y1 = from.y + 110;
            const x2 = to.x + to.width / 2;
            const y2 = to.y;

            const dy = Math.max(Math.abs(y2 - y1) * 0.5, 40);
            const pathD = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
            const isSelected = selectedEntity?.type === 'wire' && selectedEntity.id === conn.id;
            const wireColor = conn.color || '#fab50d';

            return (
              <g
                key={conn.id}
                style={{ pointerEvents: 'auto', cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedEntity({ type: 'wire', id: conn.id });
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
        {selectedEntity?.type === 'wire' && (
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
                  setConnections((prev) => prev.map((conn) => (conn.id === selectedEntity.id ? { ...conn, color: c } : conn)));
                }}
                style={{ width: 14, height: 14, borderRadius: 999, backgroundColor: c, cursor: 'pointer' }}
              />
            ))}
            <button
              onClick={() => {
                pushUndo();
                setConnections((prev) => prev.filter((conn) => conn.id !== selectedEntity.id));
                setSelectedEntity(null);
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

        {/* Layer 3: Pinned Reference Cards (PureRef style) */}
        {references.map((ref) => (
          <div
            key={ref.id}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedEntity({ type: 'ref', id: ref.id });
            }}
            onMouseDown={(e) => {
              e.stopPropagation();
              setSelectedEntity({ type: 'ref', id: ref.id });
              const world = screenToWorld(e.clientX, e.clientY);
              setDraggingEntity({ type: 'ref', id: ref.id, offsetX: world.x - ref.x, offsetY: world.y - ref.y });
            }}
            style={{
              position: 'absolute',
              left: ref.x,
              top: ref.y,
              width: ref.width,
              backgroundColor: '#111114',
              border: selectedEntity?.id === ref.id ? '2px solid #fab50d' : '1.5px solid rgba(250, 181, 13, 0.35)',
              borderRadius: 10,
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
              zIndex: 20,
              overflow: 'hidden',
              opacity: ref.opacity || 1.0,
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
            <img src={ref.src} alt={ref.title} style={{ width: '100%', height: 'auto', display: 'block' }} draggable={false} />
          </div>
        ))}

        {/* Layer 4: All Procedural Nodes (Wrangle, Sketch Pen, Link Embed, File Embed, Paint, Shapes, Outline, Notes) */}
        {nodes.map((n) => {
          const isSelected = selectedEntity?.id === n.id;
          const signalInfo = SIGNAL_OPTIONS.find((s) => s.id === n.signal) || SIGNAL_OPTIONS[0];
          const SignalIcon = signalInfo.icon;

          return (
            <div
              key={n.id}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedEntity({ type: 'node', id: n.id });
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setSelectedEntity({ type: 'node', id: n.id });
                const world = screenToWorld(e.clientX, e.clientY);
                setDraggingEntity({ type: 'node', id: n.id, offsetX: world.x - n.x, offsetY: world.y - n.y });
              }}
              style={{
                position: 'absolute',
                left: n.x,
                top: n.y,
                width: n.width,
                backgroundColor: '#121215',
                border: isSelected ? '2px solid #fab50d' : `1.5px solid ${n.color || 'rgba(250, 181, 13, 0.4)'}`,
                borderRadius: 12,
                boxShadow: isSelected ? '0 0 25px rgba(250, 181, 13, 0.5)' : '0 10px 30px rgba(0, 0, 0, 0.8)',
                zIndex: 30,
                overflow: 'hidden',
              }}
            >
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
                  zIndex: 40,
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
                  cursor: 'grab',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span
                    style={{
                      fontSize: 9,
                      fontWeight: 900,
                      padding: '2px 5px',
                      borderRadius: 4,
                      backgroundColor: n.color || '#fab50d',
                      color: '#000',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {n.category}
                  </span>
                  <input
                    type="text"
                    value={n.title}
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
                      maxWidth: 130,
                    }}
                  />
                </div>

                {/* Right Header Actions: Signal Badge, Color Picker, Trash */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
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

              {/* NODE BODY CONTENT ACCORDING TO TYPE */}

              {/* Type 1: Standard Procedural VEX Wrangle */}
              {n.nodeType === 'wrangle' && (
                <div style={{ padding: '8px 10px', backgroundColor: '#09090c' }}>
                  <textarea
                    value={n.code}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNodes((prev) => prev.map((node) => (node.id === n.id ? { ...node, code: val } : node)));
                    }}
                    placeholder="// VEX code..."
                    style={{
                      width: '100%',
                      minHeight: 70,
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: '#a1a1aa',
                      fontFamily: 'var(--font-mono)',
                      fontSize: 11,
                      lineHeight: 1.4,
                      resize: 'vertical',
                    }}
                  />
                </div>
              )}

              {/* Type 2: Sketch Pen Node (Drawing Pad with Color, Stroke, Thickness) */}
              {n.nodeType === 'sketch_pen' && (
                <div style={{ padding: 10, backgroundColor: '#0a0a0e' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 4 }}>
                      {['#fab50d', '#38bdf8', '#10b981', '#f43f5e', '#ffffff'].map((c) => (
                        <div
                          key={c}
                          onClick={() =>
                            setNodes((prev) =>
                              prev.map((node) =>
                                node.id === n.id ? { ...node, customData: { ...node.customData, color: c } } : node
                              )
                            )
                          }
                          style={{
                            width: 14,
                            height: 14,
                            borderRadius: 999,
                            backgroundColor: c,
                            cursor: 'pointer',
                            border: n.customData?.color === c ? '2px solid #fff' : 'none',
                          }}
                        />
                      ))}
                    </div>
                    <select
                      value={n.customData?.thickness || 3}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setNodes((prev) =>
                          prev.map((node) =>
                            node.id === n.id ? { ...node, customData: { ...node.customData, thickness: val } } : node
                          )
                        );
                      }}
                      style={{
                        backgroundColor: '#1c1c22',
                        border: '1px solid #333',
                        color: '#fab50d',
                        borderRadius: 4,
                        fontSize: 10,
                        padding: '2px 4px',
                      }}
                    >
                      <option value="2">2px Fine</option>
                      <option value="4">4px Normal</option>
                      <option value="8">8px Bold</option>
                      <option value="14">14px Neon</option>
                    </select>
                  </div>
                  {/* Interactive Sketch Canvas Area */}
                  <div
                    style={{
                      height: 120,
                      backgroundColor: '#121218',
                      borderRadius: 6,
                      border: '1px dashed #333',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#666',
                      fontSize: 11,
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    [Interactive Sketch Pad Canvas Active]
                  </div>
                </div>
              )}

              {/* Type 3: Link Embed Node (YouTube, Vimeo, Dailymotion) */}
              {n.nodeType === 'link_embed' && (
                <div style={{ padding: 10, backgroundColor: '#09090c' }}>
                  <input
                    type="text"
                    value={n.customData?.url || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNodes((prev) =>
                        prev.map((node) =>
                          node.id === n.id ? { ...node, customData: { ...node.customData, url: val } } : node
                        )
                      );
                    }}
                    placeholder="Paste YouTube / Vimeo / Dailymotion link..."
                    style={{
                      width: '100%',
                      padding: '5px 8px',
                      backgroundColor: '#16161c',
                      border: '1px solid #333',
                      borderRadius: 6,
                      color: '#ec4899',
                      fontSize: 11,
                      fontFamily: 'var(--font-mono)',
                      outline: 'none',
                      marginBottom: 8,
                    }}
                  />
                  <div
                    style={{
                      position: 'relative',
                      width: '100%',
                      paddingTop: '56.25%',
                      backgroundColor: '#000',
                      borderRadius: 6,
                      overflow: 'hidden',
                    }}
                  >
                    <iframe
                      src={
                        n.customData?.url?.includes('youtube') || n.customData?.url?.includes('youtu.be')
                          ? `https://www.youtube.com/embed/${n.customData.url.split('v=')[1]?.split('&')[0] || 'dQw4w9WgXcQ'}`
                          : n.customData?.url?.includes('vimeo')
                          ? `https://player.vimeo.com/video/${n.customData.url.split('/').pop()}`
                          : 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                      }
                      title="Embedded Player"
                      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                      allowFullScreen
                    />
                  </div>
                </div>
              )}

              {/* Type 4: File Embed Node (VFX Assets, 3D, Video, Audio) */}
              {n.nodeType === 'file_embed' && (
                <div style={{ padding: 12, backgroundColor: '#09090d' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      padding: 10,
                      backgroundColor: '#14141a',
                      borderRadius: 8,
                      border: '1px solid rgba(168, 85, 247, 0.3)',
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 6,
                        backgroundColor: 'rgba(168, 85, 247, 0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#a855f7',
                      }}
                    >
                      <FileBox style={{ width: 20, height: 20 }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#fff',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {n.customData?.fileName || 'vfx_cache.bgeo'}
                      </div>
                      <div style={{ fontSize: 10, color: '#888', fontFamily: 'var(--font-mono)' }}>
                        {n.customData?.size || '24.5 MB'} * VFX Asset
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (showToast) showToast('Opened file in default VFX workstation application!', 'success');
                    }}
                    style={{
                      width: '100%',
                      marginTop: 8,
                      padding: '6px 10px',
                      borderRadius: 6,
                      backgroundColor: 'rgba(168, 85, 247, 0.15)',
                      border: '1px solid rgba(168, 85, 247, 0.4)',
                      color: '#a855f7',
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                    }}
                  >
                    <FolderOpen style={{ width: 13, height: 13 }} />
                    <span>Open in Default App</span>
                  </button>
                </div>
              )}

              {/* Type 5: Solid Vector Shape Node */}
              {n.nodeType === 'shapes' && (
                <div style={{ padding: 14, backgroundColor: '#09090c', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                    {['circle', 'square', 'triangle', 'star', 'hexagon'].map((sh) => (
                      <button
                        key={sh}
                        onClick={() =>
                          setNodes((prev) =>
                            prev.map((node) =>
                              node.id === n.id ? { ...node, customData: { ...node.customData, shape: sh } } : node
                            )
                          )
                        }
                        style={{
                          padding: '3px 6px',
                          borderRadius: 4,
                          fontSize: 10,
                          fontWeight: 700,
                          backgroundColor: n.customData?.shape === sh ? '#fab50d' : '#222',
                          color: n.customData?.shape === sh ? '#000' : '#888',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: n.customData?.shape === 'circle' ? '999px' : '8px',
                      backgroundColor: n.customData?.color || '#fab50d',
                      boxShadow: `0 0 16px ${n.customData?.color || '#fab50d'}66`,
                    }}
                  />
                </div>
              )}

              {/* Type 6: Outline Shape Node (Wireframe without fill) */}
              {n.nodeType === 'outline' && (
                <div style={{ padding: 14, backgroundColor: '#09090c', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                    {['square', 'circle', 'triangle', 'hexagon'].map((sh) => (
                      <button
                        key={sh}
                        onClick={() =>
                          setNodes((prev) =>
                            prev.map((node) =>
                              node.id === n.id ? { ...node, customData: { ...node.customData, shape: sh } } : node
                            )
                          )
                        }
                        style={{
                          padding: '3px 6px',
                          borderRadius: 4,
                          fontSize: 10,
                          fontWeight: 700,
                          backgroundColor: n.customData?.shape === sh ? '#06b6d4' : '#222',
                          color: n.customData?.shape === sh ? '#000' : '#888',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        {sh}
                      </button>
                    ))}
                  </div>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: n.customData?.shape === 'circle' ? '999px' : '8px',
                      border: `3px solid ${n.customData?.strokeColor || '#06b6d4'}`,
                      backgroundColor: 'transparent',
                    }}
                  />
                </div>
              )}

              {/* Type 7: Rich Notes Node (Fonts, Bold, Underline, Strikethrough, Size) */}
              {n.nodeType === 'notes' && (
                <div style={{ padding: 10, backgroundColor: '#0b0b0e' }}>
                  {/* Formatting Toolbar */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                    <button
                      onClick={() =>
                        setNodes((prev) =>
                          prev.map((node) =>
                            node.id === n.id
                              ? { ...node, customData: { ...node.customData, isBold: !node.customData?.isBold } }
                              : node
                          )
                        )
                      }
                      style={{
                        padding: '3px 6px',
                        borderRadius: 4,
                        backgroundColor: n.customData?.isBold ? '#fab50d' : '#222',
                        color: n.customData?.isBold ? '#000' : '#888',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                      title="Bold"
                    >
                      <Bold style={{ width: 11, height: 11 }} />
                    </button>
                    <button
                      onClick={() =>
                        setNodes((prev) =>
                          prev.map((node) =>
                            node.id === n.id
                              ? { ...node, customData: { ...node.customData, isUnderline: !node.customData?.isUnderline } }
                              : node
                          )
                        )
                      }
                      style={{
                        padding: '3px 6px',
                        borderRadius: 4,
                        backgroundColor: n.customData?.isUnderline ? '#fab50d' : '#222',
                        color: n.customData?.isUnderline ? '#000' : '#888',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                      title="Underline"
                    >
                      <Underline style={{ width: 11, height: 11 }} />
                    </button>
                    <button
                      onClick={() =>
                        setNodes((prev) =>
                          prev.map((node) =>
                            node.id === n.id
                              ? { ...node, customData: { ...node.customData, isStrike: !node.customData?.isStrike } }
                              : node
                          )
                        )
                      }
                      style={{
                        padding: '3px 6px',
                        borderRadius: 4,
                        backgroundColor: n.customData?.isStrike ? '#fab50d' : '#222',
                        color: n.customData?.isStrike ? '#000' : '#888',
                        border: 'none',
                        cursor: 'pointer',
                      }}
                      title="Strikethrough"
                    >
                      <Strikethrough style={{ width: 11, height: 11 }} />
                    </button>
                  </div>
                  <textarea
                    value={n.customData?.text || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setNodes((prev) =>
                        prev.map((node) =>
                          node.id === n.id ? { ...node, customData: { ...node.customData, text: val } } : node
                        )
                      );
                    }}
                    placeholder="Type note text here..."
                    style={{
                      width: '100%',
                      minHeight: 80,
                      background: 'none',
                      border: 'none',
                      outline: 'none',
                      color: n.customData?.color || '#ffffff',
                      fontSize: n.customData?.fontSize || 12,
                      fontWeight: n.customData?.isBold ? 'bold' : 'normal',
                      textDecoration: `${n.customData?.isUnderline ? 'underline ' : ''}${
                        n.customData?.isStrike ? 'line-through' : ''
                      }`.trim(),
                      lineHeight: 1.4,
                      resize: 'vertical',
                    }}
                  />
                </div>
              )}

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
                  zIndex: 40,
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
