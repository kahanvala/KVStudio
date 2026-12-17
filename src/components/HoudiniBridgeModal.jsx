import React, { useState, useEffect } from 'react';
import {
  X,
  Copy,
  Check,
  Send,
  Radio,
  Box,
  Layers,
  Sparkles,
  Info,
  CheckCircle2,
  Terminal,
} from 'lucide-react';
import { detectSolverContext } from '../services/llmEngine';

export function HoudiniBridgeModal({
  isOpen,
  onClose,
  snippet,
  editorCode,
  onPushSuccess,
}) {
  const [copiedScript, setCopiedScript] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isPushing, setIsPushing] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [pushStatus, setPushStatus] = useState(null); // 'success' | 'error' | null
  const [selectedSource, setSelectedSource] = useState('box');

  const title = snippet?.title || 'VEX Generation';
  const runOver = snippet?.run_over || 'Points';
  const nodeType = snippet?.node_type || 'Attribute Wrangle';

  // Detect likely source geometry from prompt/title/code
  useEffect(() => {
    const t = (title + ' ' + (snippet?.purpose || '') + ' ' + (editorCode || '')).toLowerCase();
    if (t.includes('dna') || t.includes('helix') || t.includes('chromosome') || t.includes('point') || t.includes('lightning') || t.includes('arc') || t.includes('cable')) {
      setSelectedSource('add');
    } else if (t.includes('black hole') || t.includes('singularity') || t.includes('accretion') || t.includes('torus') || t.includes('donut')) {
      setSelectedSource('torus');
    } else if (t.includes('sphere') || t.includes('ball') || t.includes('particle') || t.includes('pyro')) {
      setSelectedSource('sphere');
    } else if (t.includes('grid') || t.includes('plane') || t.includes('terrain') || t.includes('mountain') || t.includes('cloth') || t.includes('vellum')) {
      setSelectedSource('grid');
    } else {
      setSelectedSource('box');
    }
  }, [snippet, title, editorCode]);

  // Ping Houdini bridge on open & poll every 2 seconds
  useEffect(() => {
    if (!isOpen) return;

    let active = true;
    async function checkConn() {
      if (window.electronAPI?.pingHoudini) {
        try {
          const res = await window.electronAPI.pingHoudini(1881);
          if (active) setIsConnected(Boolean(res?.connected));
        } catch {
          if (active) setIsConnected(false);
        }
      }
    }

    checkConn();
    const timer = setInterval(checkConn, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const pythonListenerScript = `# ==========================================================
#  VEX Gen <-> Houdini Live Bridge Server (Port 1881)
#  Multi-Solver: DNA Helix | POP | Black Hole | Molding | RBD | Pyro | 4K HDRI Dome
# ==========================================================
import hou, socket, threading, json, re, traceback, os

def sanitize_node_name(name, fallback="node"):
    clean = re.sub(r'[^a-zA-Z0-9_]', '_', str(name)).strip('_')
    if not clean: clean = fallback
    if clean[0].isdigit(): clean = f"n_{clean}"
    return clean[:30]

def safe_create_node(parent, node_type, desired_name=None):
    if not parent: return None
    if desired_name:
        clean_name = sanitize_node_name(desired_name, node_type)
        try:
            return parent.createNode(node_type, clean_name)
        except Exception:
            pass
    try:
        return parent.createNode(node_type)
    except Exception as e:
        print(f"[VEX Gen] Failed to create node of type '{node_type}': {e}")
        return None

def safe_set(node, parm_names, val):
    if not node: return False
    if isinstance(parm_names, str): parm_names = [parm_names]
    for n in parm_names:
        p = node.parm(n)
        if p is not None:
            try:
                p.set(val)
                return True
            except Exception: pass
    return False

def safe_expr(node, parm_names, expr):
    if not node: return False
    if isinstance(parm_names, str): parm_names = [parm_names]
    for n in parm_names:
        p = node.parm(n)
        if p is not None:
            try:
                p.setExpression(expr)
                return True
            except Exception: pass
    return False

def create_spare_parameters_for_wrangle(wrangle, code):
    try:
        if wrangle.parm('create_spare_parms'):
            try: wrangle.parm('create_spare_parms').pressButton()
            except Exception: pass
        ptg = wrangle.parmTemplateGroup()
        modified = False
        float_parms = set(re.findall(r'''chf?\\s*\\(\\s*['"](\\w+)''', code))
        for name in float_parms:
            if ptg.find(name) is None:
                label = name.replace('_', ' ').title()
                def_val = 1.0
                nlow = name.lower()
                if 'tube_radius' in nlow: def_val = 0.08
                elif 'rung_radius' in nlow: def_val = 0.04
                elif 'helix_radius' in nlow: def_val = 1.2
                elif 'total_height' in nlow or 'height' in nlow: def_val = 8.0
                elif 'twist_frequency' in nlow or 'turns' in nlow: def_val = 3.0
                elif 'rotation_speed' in nlow: def_val = 1.5
                elif 'organic_breathing' in nlow or 'breathing' in nlow: def_val = 0.1
                elif 'singularity_mass' in nlow: def_val = 45.0
                elif 'event_horizon' in nlow or 'horizon' in nlow: def_val = 0.45
                elif 'accretion_swirl' in nlow: def_val = 3.5
                elif 'infall_pull' in nlow: def_val = 8.0
                elif any(w in nlow for w in ['speed', 'time']): def_val = 1.0
                elif any(w in nlow for w in ['amp', 'intensity']): def_val = 0.5
                elif any(w in nlow for w in ['mass', 'force']): def_val = 30.0
                ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(def_val,)))
                modified = True
        vec_parms = set(re.findall(r'''chv\\s*\\(\\s*['"](\\w+)''', code))
        for name in vec_parms:
            if ptg.find(name) is None:
                label = name.replace('_', ' ').title()
                is_color = any(c in name.lower() for c in ['cd', 'color', 'col', 'rgb', 'tint', 'glow'])
                look = hou.parmLook.ColorSquare if is_color else hou.parmLook.Regular
                def_val = (0.98, 0.71, 0.05) if is_color else (0.0, 0.0, 0.0)
                ptg.append(hou.FloatParmTemplate(name, label, 3, default_value=def_val, look=look))
                modified = True
        int_parms = set(re.findall(r'''chi\\s*\\(\\s*['"](\\w+)''', code))
        for name in int_parms:
            if ptg.find(name) is None:
                label = name.replace('_', ' ').title()
                def_val = 1
                nlow = name.lower()
                if 'helix_resolution' in nlow or 'resolution' in nlow: def_val = 120
                elif 'ladder_step_spacing' in nlow or 'spacing' in nlow: def_val = 4
                elif any(w in nlow for w in ['gen', 'step', 'iter']): def_val = 4
                ptg.append(hou.IntParmTemplate(name, label, 1, default_value=(def_val,)))
                modified = True
        if modified: wrangle.setParmTemplateGroup(ptg)
    except Exception as e:
        print("[VEX Gen Spare Parms Warning]", e)

def _create_dome_light(data):
    try:
        hdr_path = data.get('hdr_path', '').replace('\\\\', '/')
        intensity = float(data.get('intensity', 1.0))
        title = data.get('title', 'HDRI_Dome_Light')
        safe_name = sanitize_node_name(title, 'hdri_dome')

        obj = hou.node('/obj')
        if not obj: return False

        dome = safe_create_node(obj, 'envlight', f"dome_{safe_name}")
        if not dome: return False

        safe_set(dome, ['envmap', 'light_texture', 'map', 'file'], hdr_path)
        safe_set(dome, ['light_intensity', 'intensity', 'light_intensity1'], intensity)
        dome.setDisplayFlag(True)
        dome.moveToGoodPosition()
        dome.setSelected(True, clear_all_selected=True)

        if hou.isUIAvailable():
            hou.ui.setStatusMessage(f"[VEX Gen Bridge] Created 4K HDRI Dome Light at {dome.path()} with {os.path.basename(hdr_path)}!", hou.severityType.Message)
        return True
    except Exception as e:
        traceback.print_exc()
        return False

def _build_network(data):
    try:
        title = data.get('title', 'VEX_Gen')
        source_type = data.get('source_type', 'box').lower()
        code = data.get('code', '')
        run_over = data.get('run_over', 'Points')
        post_node = data.get('post_node', 'normal').lower()
        solver_hint = data.get('solver_type', '').upper()
        text_probe = (title + ' ' + code).lower()

        is_dna = 'prim_strand_a' in code or 'ladder_step_spacing' in code or 'helix' in text_probe or 'dna' in text_probe or 'chromosome' in text_probe or ('tube' in text_probe and ('2' in text_probe or 'two' in text_probe))
        is_pop = not is_dna and (solver_hint == 'POP' or '@dead' in code or 'popwrangle' in code or 'singularity' in text_probe or 'black hole' in text_probe or 'accretion' in text_probe or 'particle' in text_probe)
        is_molding = not is_dna and not is_pop and ('molding' in text_probe or 'carv' in text_probe or 'flut' in text_probe or 'relief' in text_probe or 'rosette' in text_probe or 'cornice' in text_probe or 'guilloche' in text_probe or 'acoustic' in text_probe or 'weave' in text_probe or 'cnc' in text_probe)
        is_rbd = not is_dna and not is_pop and not is_molding and (solver_hint == 'RBD' or 'i@active' in code or 'voronoi' in text_probe or 'fractur' in text_probe or 'shatter' in text_probe)
        is_pyro = not is_dna and not is_pop and not is_molding and not is_rbd and (solver_hint == 'PYRO' or 'f@temperature' in code or 'pyro' in text_probe or 'smoke' in text_probe or 'volcano' in text_probe)

        safe_name = sanitize_node_name(title, 'vex_gen')
        geo = safe_create_node(hou.node('/obj'), 'geo', f"vex_{safe_name}")
        geo.moveToGoodPosition()
        for c in geo.children(): c.destroy()

        active_wrangle = None

        if is_dna:
            src = safe_create_node(geo, 'add', 'add_origin_root')
            safe_set(src, ['usept0', 'pt0', 'enable1'], 1)
            src.moveToGoodPosition()
            wrangle = safe_create_node(geo, 'attribwrangle', 'attribwrangle_dna')
            wrangle.setInput(0, src)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            safe_set(wrangle, ['bindclass', 'class'], 0) # Detail
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle
            pw = safe_create_node(geo, 'polywire', 'polywire_dna_tubes')
            pw.setInput(0, wrangle)
            safe_set(pw, ['radius', 'rad', 'wireradius', 'wire_radius'], 0.05)
            null_out = safe_create_node(geo, 'null', 'OUT_DNA_DOUBLE_HELIX')
            null_out.setInput(0, pw)
            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        elif is_pop:
            is_bh = 'singularity' in text_probe or 'black hole' in text_probe or 'event horizon' in text_probe
            if is_bh:
                # 1. Singularity Event Horizon Core (pitch black sphere)
                core = safe_create_node(geo, 'sphere', 'event_horizon_core')
                safe_set(core, ['type'], 1) # Polygon
                safe_set(core, ['radx', 'rady', 'radz'], 0.45)
                safe_set(core, ['rows', 'cols'], 40)
                core_color = safe_create_node(geo, 'color', 'black_hole_color')
                core_color.setInput(0, core)
                safe_set(core_color, ['colorr', 'colorg', 'colorb'], 0.0)

                # 2. Accretion Disk Emitter
                emitter = safe_create_node(geo, 'torus', 'accretion_disk_source')
                safe_set(emitter, ['radx'], 3.2); safe_set(emitter, ['rady'], 0.12)
                scatter = safe_create_node(geo, 'scatter', 'scatter_accretion_points')
                scatter.setInput(0, emitter)
                safe_set(scatter, ['npts', 'count'], 40000)
            else:
                src_type = 'sphere' if any(k in source_type for k in ['sphere', 'ball']) else ('torus' if 'torus' in source_type else 'box')
                src = safe_create_node(geo, src_type, 'source_geo')
                scatter = safe_create_node(geo, 'scatter', 'scatter_points_bunch')
                scatter.setInput(0, src)
                safe_set(scatter, ['npts', 'count'], 25000)

            # 3. POP Network Simulation
            popnet = safe_create_node(geo, 'popnet', 'popnet_sim')
            popnet.setInput(0, scatter)

            # Wire wrangle into POP solver without destroying required DOP popobject
            source = None; solver = None; out_node = None; obj = None
            for c in popnet.children():
                t = c.type().name()
                if 'popsource' in t or 'source' in t: source = c
                elif 'popsolver' in t or 'solver' in t: solver = c
                elif t == 'output': out_node = c
                elif 'popobject' in t: obj = c

            if source and solver:
                wrangle = safe_create_node(popnet, 'popwrangle', 'popwrangle_forces')
                wrangle.setInput(0, source)
                try:
                    solver.setInput(0, wrangle)
                except Exception:
                    solver.setInput(1, wrangle)
            else:
                if not obj: obj = safe_create_node(popnet, 'popobject', 'popobject1')
                if not source: source = safe_create_node(popnet, 'popsource', 'popsource1')
                if source and obj: source.setInput(0, obj)
                wrangle = safe_create_node(popnet, 'popwrangle', 'popwrangle_forces')
                if wrangle and source: wrangle.setInput(0, source)
                if not solver: solver = safe_create_node(popnet, 'popsolver', 'popsolver1')
                if solver and wrangle: solver.setInput(0, wrangle)
                if not out_node: out_node = safe_create_node(popnet, 'output', 'output1') # Note: 'output', not 'popoutput'
                if out_node and solver: out_node.setInput(0, solver)

            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle
            popnet.layoutChildren()

            # 4. Final Output Setup
            if is_bh:
                merge = safe_create_node(geo, 'merge', 'merge_black_hole_system')
                merge.setInput(0, core_color)
                merge.setInput(1, popnet)
                null_out = safe_create_node(geo, 'null', 'OUT_BLACK_HOLE_SYSTEM')
                null_out.setInput(0, merge)
            else:
                null_out = safe_create_node(geo, 'null', 'OUT_PARTICLES_SIM')
                null_out.setInput(0, popnet)

            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        elif is_molding:
            grid = safe_create_node(geo, 'grid', 'grid_molding_canvas')
            safe_set(grid, ['rows'], 160); safe_set(grid, ['cols'], 160)
            safe_set(grid, ['sizex'], 10.0); safe_set(grid, ['sizey'], 10.0)

            wrangle = safe_create_node(geo, 'attribwrangle', 'attribwrangle_molding_deform')
            wrangle.setInput(0, grid)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            safe_set(wrangle, ['bindclass', 'class'], 2) # Points
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            normal = safe_create_node(geo, 'normal', 'normal_surface_shading')
            normal.setInput(0, wrangle)
            safe_set(normal, ['type'], 0) # Points

            null_out = safe_create_node(geo, 'null', 'OUT_MOLDING_SURFACE')
            null_out.setInput(0, normal)
            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        elif is_rbd:
            src = safe_create_node(geo, 'box', 'box_source')
            scatter = safe_create_node(geo, 'scatter', 'scatter_seeds')
            scatter.setInput(0, src)
            safe_set(scatter, ['npts', 'count'], 250)
            voronoi = safe_create_node(geo, 'voronoifracture', 'voronoifracture1')
            voronoi.setInput(0, src); voronoi.setInput(1, scatter)
            assemble = safe_create_node(geo, 'assemble', 'assemble1')
            assemble.setInput(0, voronoi)
            safe_set(assemble, ['pack'], 1)
            wrangle = safe_create_node(geo, 'attribwrangle', 'attribwrangle1')
            wrangle.setInput(0, assemble)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle
            solver = safe_create_node(geo, 'rbdbulletsolver', 'rbdbulletsolver1')
            solver.setInput(0, wrangle)
            null_out = safe_create_node(geo, 'null', 'OUT_RBD_SIM')
            null_out.setInput(0, solver)
            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        elif is_pyro:
            src = safe_create_node(geo, 'sphere', 'sphere_source')
            pyrosrc = safe_create_node(geo, 'pyrosource', 'pyrosource1')
            pyrosrc.setInput(0, src)
            raster = safe_create_node(geo, 'volumerasterizepoints', 'volumerasterizepoints1')
            raster.setInput(0, pyrosrc)
            solver = safe_create_node(geo, 'pyrosolver', 'pyrosolver1')
            solver.setInput(0, raster)
            wrangle = safe_create_node(geo, 'volumewrangle', 'volumewrangle1')
            wrangle.setInput(0, solver)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle
            null_out = safe_create_node(geo, 'null', 'OUT_PYRO_VOLUMES')
            null_out.setInput(0, wrangle)
            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        else:
            is_lightning = 'prim = addprim(0, "polyline")' in code or any(k in source_type for k in ['point', 'add']) or 'lightning' in text_probe or 'cable' in text_probe
            if is_lightning:
                src = safe_create_node(geo, 'add', 'add_origin_point')
                safe_set(src, ['usept0', 'pt0', 'enable1'], 1)
            elif any(k in source_type for k in ['sphere', 'ball']):
                src = safe_create_node(geo, 'sphere', 'sphere_source')
            elif any(k in source_type for k in ['torus', 'donut']):
                src = safe_create_node(geo, 'torus', 'torus_source')
            elif any(k in source_type for k in ['grid', 'plane', 'terrain']):
                src = safe_create_node(geo, 'grid', 'grid_source')
                safe_set(src, ['rows'], 60); safe_set(src, ['cols'], 60)
            else:
                src = safe_create_node(geo, 'box', 'box_source')

            wrangle = safe_create_node(geo, 'attribwrangle', 'attribwrangle_vex')
            wrangle.setInput(0, src)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            class_map = {'Detail': 0, 'Primitives': 1, 'Points': 2, 'Vertices': 3}
            safe_set(wrangle, ['bindclass', 'class'], class_map.get(run_over, 2))
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle
            last_node = wrangle
            if 'polywire' in post_node or is_lightning:
                pw = safe_create_node(geo, 'polywire', 'polywire_thickness')
                pw.setInput(0, wrangle)
                safe_set(pw, ['radius', 'rad', 'wireradius', 'wire_radius'], 0.04)
                last_node = pw
            elif 'normal' in post_node or run_over == 'Points':
                nrm = safe_create_node(geo, 'normal', 'normal_recompute')
                nrm.setInput(0, wrangle)
                last_node = nrm
            null_out = safe_create_node(geo, 'null', 'OUT_FINAL')
            null_out.setInput(0, last_node)
            null_out.setDisplayFlag(True); null_out.setRenderFlag(True)

        geo.layoutChildren()
        if active_wrangle: active_wrangle.setSelected(True, clear_all_selected=True)
        if hou.isUIAvailable():
            hou.ui.setStatusMessage(f"[VEX Gen] Successfully created network in {geo.path()}!", hou.severityType.Message)
    except Exception as e:
        traceback.print_exc()

def _update_network(data):
    try:
        code = data.get('code', '')
        wrangle = None
        sel = hou.selectedNodes()
        if sel:
            for n in sel:
                if n.type().name().endswith('wrangle') and (n.parm('snippet') or n.parm('vex_snippet')):
                    wrangle = n; break
        if not wrangle:
            for geo in hou.node('/obj').children():
                if geo.name().startswith('vex_'):
                    for child in geo.allSubChildren():
                        if child.type().name().endswith('wrangle') and (child.parm('snippet') or child.parm('vex_snippet')):
                            wrangle = child; break
                    if wrangle: break
        if not wrangle: return _build_network(data)
        safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
        create_spare_parameters_for_wrangle(wrangle, code)
        wrangle.setSelected(True, clear_all_selected=True)
        if hou.isUIAvailable():
            hou.ui.setStatusMessage(f"[VEX Gen Bridge] Updated {wrangle.path()} & synchronized spare parms!", hou.severityType.Message)
    except Exception as e:
        traceback.print_exc()

def _listen():
    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        s.bind(('127.0.0.1', 1881)); s.listen(5)
        print("[VEX Gen] Live Bridge active on 127.0.0.1:1881")
        while True:
            c, _ = s.accept()
            try:
                raw = c.recv(1024 * 128)
                if raw:
                    payload = json.loads(raw.decode('utf-8'))
                    action = payload.get('action', 'create_network')
                    if hou.isUIAvailable():
                        if action == 'create_dome_light':
                            hou.ui.postEventCallback(lambda d=payload: _create_dome_light(d))
                        elif action == 'update_wrangle':
                            hou.ui.postEventCallback(lambda d=payload: _update_network(d))
                        else:
                            hou.ui.postEventCallback(lambda d=payload: _build_network(d))
                    else:
                        if action == 'create_dome_light':
                            _create_dome_light(payload)
                        elif action == 'update_wrangle':
                            _update_network(payload)
                        else:
                            _build_network(payload)
                    c.sendall(b'{"status":"ok"}')
            finally: c.close()
    finally: s.close()

threading.Thread(target=_listen, daemon=True).start()
print("[VEX Gen Bridge] Ready! Listening on port 1881.")`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(pythonListenerScript);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2200);
  };

  const handleCopyVexCode = () => {
    navigator.clipboard.writeText(editorCode || snippet?.code || '');
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2200);
  };

  const handlePushNetwork = async () => {
    setIsPushing(true);
    setPushStatus(null);

    const activeCode = editorCode || snippet?.code || '';
    const solverInfo = detectSolverContext(title, activeCode);

    const postNode =
      title.toLowerCase().includes('lightning') || title.toLowerCase().includes('cable')
        ? 'polywire'
        : 'normal';

    try {
      if (window.electronAPI?.pushToHoudini) {
        const res = await window.electronAPI.pushToHoudini({
          code: activeCode,
          title,
          nodeType: solverInfo.nodeType || nodeType,
          runOver: solverInfo.runOver || runOver,
          sourceType: selectedSource,
          postNode,
          solverType: solverInfo.solver,
          targetPort: 1881,
        });

        if (res.success && res.method === 'socket') {
          setPushStatus('success');
          onPushSuccess?.(`Successfully built full network in Houdini!`);
        } else {
          setPushStatus('clipboard_fallback');
        }
      } else {
        navigator.clipboard.writeText(editorCode || snippet?.code || '');
        setPushStatus('clipboard_fallback');
      }
    } catch (e) {
      console.error('Push error:', e);
      setPushStatus('error');
    } finally {
      setIsPushing(false);
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        backdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '90vh',
          backgroundColor: '#0a0a0a',
          border: '1px solid rgba(250, 181, 13, 0.35)',
          borderRadius: 16,
          boxShadow: '0 8px 40px rgba(0, 0, 0, 0.9), 0 0 30px rgba(250, 181, 13, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            backgroundColor: '#0f0f0f',
            borderBottom: '1px solid rgba(250, 181, 13, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Terminal style={{ width: 20, height: 20, color: '#fab50d' }} />
            <div>
              <h2 style={{ fontSize: 16, fontWeight: 900, color: '#ffffff', letterSpacing: 0.3 }}>
                Houdini Live Bridge Setup (MCP / Python Server)
              </h2>
              <p style={{ fontSize: 11, color: '#888888', marginTop: 2 }}>
                1-Click automatic network generator directly inside Houdini.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {/* Live Connection Status Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 9999,
                fontSize: 10,
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                backgroundColor: isConnected ? 'rgba(34, 197, 94, 0.15)' : 'rgba(250, 181, 13, 0.12)',
                color: isConnected ? '#4ade80' : '#fab50d',
                border: isConnected ? '1px solid rgba(34, 197, 94, 0.4)' : '1px solid rgba(250, 181, 13, 0.3)',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  backgroundColor: isConnected ? '#22c55e' : '#fab50d',
                  boxShadow: isConnected ? '0 0 8px #22c55e' : '0 0 8px #fab50d',
                }}
              />
              <span>{isConnected ? 'LIVE BRIDGE CONNECTED (Port 1881)' : 'WAITING FOR HOUDINI (Port 1881)'}</span>
            </div>

            <button
              onClick={onClose}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#888',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <X style={{ width: 18, height: 18 }} />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div style={{ padding: '18px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Visual Network Flow to be Created */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 12,
              backgroundColor: '#050505',
              border: '1px solid rgba(250, 181, 13, 0.25)',
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, color: '#fab50d', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8, fontFamily: 'var(--font-mono)' }}>
              NETWORK TO BE GENERATED IN HOUDINI:
            </div>

            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8, fontSize: 11 }}>
              <span style={{ padding: '4px 10px', borderRadius: 6, background: '#121212', color: '#fff', border: '1px solid #333', fontFamily: 'var(--font-mono)' }}>
                /obj/geo1/
              </span>
              <span style={{ color: '#fab50d' }}>➔</span>

              {/* Source Node Selector */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ color: '#888', fontSize: 11 }}>Base Geo:</span>
                <select
                  value={selectedSource}
                  onChange={(e) => setSelectedSource(e.target.value)}
                  style={{
                    backgroundColor: '#161616',
                    border: '1px solid #fab50d',
                    borderRadius: 6,
                    color: '#fab50d',
                    padding: '3px 8px',
                    fontSize: 11,
                    fontWeight: 700,
                    outline: 'none',
                    cursor: 'pointer',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <option value="box">Box SOP (box_source)</option>
                  <option value="sphere">Sphere SOP (sphere_source)</option>
                  <option value="torus">Torus SOP (torus_source)</option>
                  <option value="grid">Grid SOP (grid_source)</option>
                  <option value="add">Add SOP (add_origin_point)</option>
                </select>
              </div>

              <span style={{ color: '#fab50d' }}>➔</span>
              <span style={{ padding: '4px 10px', borderRadius: 6, background: 'rgba(250, 181, 13, 0.15)', color: '#fab50d', border: '1px solid #fab50d', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                attribwrangle1 [VEX]
              </span>
              <span style={{ color: '#fab50d' }}>➔</span>
              <span style={{ padding: '4px 10px', borderRadius: 6, background: '#121212', color: '#9ca3af', border: '1px solid #333', fontFamily: 'var(--font-mono)' }}>
                {title.toLowerCase().includes('lightning') || title.toLowerCase().includes('cable') ? 'polywire1' : 'normal1'}
              </span>
              <span style={{ color: '#fab50d' }}>➔</span>
              <span style={{ padding: '4px 10px', borderRadius: 6, background: '#0e2316', color: '#4ade80', border: '1px solid #22c55e', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                OUT_FINAL (Render/Display)
              </span>
            </div>
          </div>

          {/* Step 1 Instructions */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ background: '#fab50d', color: '#000', width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900 }}>
                  1
                </span>
                <span>One-time Setup: Paste this Python listener in Houdini</span>
              </div>
              <button
                onClick={handleCopyScript}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '5px 12px',
                  borderRadius: 6,
                  backgroundColor: '#181818',
                  border: '1px solid rgba(250, 181, 13, 0.4)',
                  color: '#fab50d',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {copiedScript ? <Check style={{ width: 13, height: 13, color: '#4ade80' }} /> : <Copy style={{ width: 13, height: 13 }} />}
                <span>{copiedScript ? 'Script Copied!' : 'Copy Houdini Script'}</span>
              </button>
            </div>

            <p style={{ fontSize: 11, color: '#888', marginBottom: 8, lineHeight: 1.4 }}>
              In Houdini, go to top menu: <strong style={{ color: '#ccc' }}>Windows ➔ Python Shell</strong> (or <strong style={{ color: '#ccc' }}>Python Source Editor</strong>), paste this script and hit <strong>Enter / Apply</strong>.
            </p>

            <div
              style={{
                backgroundColor: '#000000',
                border: '1px solid #1a1a1a',
                borderRadius: 8,
                padding: 10,
                maxHeight: 130,
                overflowY: 'auto',
                fontFamily: 'var(--font-mono)',
                fontSize: 10.5,
                color: '#aaa',
                lineHeight: 1.4,
                whiteSpace: 'pre',
              }}
            >
              {pythonListenerScript}
            </div>
          </div>

          {/* Step 2: Push Network */}
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
              <span style={{ background: '#fab50d', color: '#000', width: 18, height: 18, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900 }}>
                2
              </span>
              <span>Push and Create Complete Network</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={handlePushNetwork}
                disabled={isPushing}
                className="btn-gold-gradient"
                style={{
                  flex: 1,
                  padding: '12px 20px',
                  borderRadius: 10,
                  fontSize: 13,
                  fontWeight: 900,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: isPushing ? 'wait' : 'pointer',
                  boxShadow: '0 0 20px rgba(250, 181, 13, 0.35)',
                }}
              >
                <Send style={{ width: 15, height: 15 }} />
                <span>{isPushing ? 'Creating Network in Houdini...' : 'PUSH & GENERATE NETWORK IN HOUDINI'}</span>
              </button>

              <button
                onClick={handleCopyVexCode}
                style={{
                  padding: '12px 18px',
                  borderRadius: 10,
                  backgroundColor: '#141414',
                  border: '1px solid rgba(250, 181, 13, 0.35)',
                  color: '#fab50d',
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  whiteSpace: 'nowrap',
                }}
              >
                {copiedCode ? <Check style={{ width: 14, height: 14, color: '#4ade80' }} /> : <Copy style={{ width: 14, height: 14 }} />}
                <span>{copiedCode ? 'VEX Copied!' : 'Copy Code Only'}</span>
              </button>
            </div>

            {/* Status alerts */}
            {pushStatus === 'success' && (
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 14px',
                  borderRadius: 8,
                  backgroundColor: '#0c2214',
                  border: '1px solid #22c55e',
                  color: '#4ade80',
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <CheckCircle2 style={{ width: 15, height: 15 }} />
                <span>SUCCESS! Full Houdini node network (/obj/geo1/...) successfully generated and displayed in Houdini!</span>
              </div>
            )}

            {pushStatus === 'clipboard_fallback' && (
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 14px',
                  borderRadius: 8,
                  backgroundColor: '#1c1507',
                  border: '1px solid #fab50d',
                  color: '#fab50d',
                  fontSize: 11,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <Info style={{ width: 15, height: 15, flexShrink: 0 }} />
                <span>
                  Houdini listener not detected on port 1881 yet. Code copied to Clipboard and written to <code>latest_wrangle.vex</code>. Follow Step 1 above to enable 1-click generation!
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
