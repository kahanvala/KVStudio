"""
=============================================================================
  VEX Gen <-> Houdini Live Bridge Server (Port 1881)
  Author: Kahan Vala
  Features:
    - Background TCP daemon thread running inside Houdini.
    - Intelligent Multi-Solver Network Builder:
      * Procedural DNA Double Helix (2 Tubes & Rungs, Detail Wrangle + PolyWire)
      * POP Network (Particle dynamics, Black Hole, Gravity, Accretion, Swarms)
      * RBD Bullet Solver (Rigid body fractures, Assemble, Active flags, Shards)
      * Pyro Solver (Sparse smoke, Fire, Combustion volumes, Divergence)
      * Vellum Solver (Cloth, Fabric, Soft Body, XPBD constraints)
      * FLIP Solver (Fluid liquids, Splash, Surface tension)
      * SOPs (Procedural modeling, Lightning, Curves, Cables, Deformers)
    - Automatic Spare Parameter generator with smart defaults.
    - Null-safe parameter setter (safe_set / safe_expr) preventing NoneType errors.
    - Recursive Live Update Push for iterative prompt changes.
=============================================================================
"""
import hou
import socket
import threading
import json
import re
import traceback

PORT = 1881
HOST = '127.0.0.1'

def safe_set(node, parm_names, value):
    """Safely sets a parameter by checking multiple candidate internal names without throwing NoneType exceptions."""
    if not node:
        return False
    if isinstance(parm_names, str):
        parm_names = [parm_names]
    for p_name in parm_names:
        p = node.parm(p_name)
        if p is not None:
            try:
                p.set(value)
                return True
            except Exception:
                pass
    return False

def safe_expr(node, parm_names, expr):
    """Safely sets a parameter expression without throwing NoneType exceptions."""
    if not node:
        return False
    if isinstance(parm_names, str):
        parm_names = [parm_names]
    for p_name in parm_names:
        p = node.parm(p_name)
        if p is not None:
            try:
                p.setExpression(expr)
                return True
            except Exception:
                pass
    return False

def create_spare_parameters_for_wrangle(wrangle, code):
    """
    Scans the VEX code for channel calls and automatically creates
    active spare parameters (Float, Vector/Color, Int) on the Wrangle node.
    """
    try:
        if wrangle.parm('create_spare_parms'):
            try:
                wrangle.parm('create_spare_parms').pressButton()
            except Exception:
                pass

        ptg = wrangle.parmTemplateGroup()
        modified = False

        # 1. Float parameters: chf("...") or ch("...")
        float_parms = re.findall(r'chf\s*\(\s*["\']([a-zA-Z0-9_]+)["\']\s*\)', code)
        float_parms += re.findall(r'ch\s*\(\s*["\']([a-zA-Z0-9_]+)["\']\s*\)', code)
        for name in set(float_parms):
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
                elif 'blast_force' in nlow or 'force' in nlow: def_val = 25.0
                elif 'shockwave_speed' in nlow or 'speed' in nlow: def_val = 2.0
                elif 'wave_amp' in nlow or 'wave_height' in nlow or 'tsunami' in nlow: def_val = 2.5
                elif 'shoaling' in nlow or 'steepness' in nlow: def_val = 0.65
                elif 'throat_radius' in nlow: def_val = 1.5
                elif 'tunnel_length' in nlow: def_val = 6.0
                elif 'b_field' in nlow or 'spike' in nlow: def_val = 1.2
                elif 'crater' in nlow: def_val = 3.0
                elif 'melt' in nlow or 'cavity' in nlow: def_val = 1.5
                elif 'voxel_size' in nlow or 'spacing' in nlow: def_val = 0.25
                elif 'link_radius' in nlow or 'reach' in nlow: def_val = 1.2
                elif 'beam_width' in nlow or 'cable_thick' in nlow: def_val = 0.03
                elif any(w in nlow for w in ['amp', 'intensity']): def_val = 0.5
                elif any(w in nlow for w in ['mass', 'force']): def_val = 30.0
                elif any(w in nlow for w in ['radius']): def_val = 1.0
                elif any(w in nlow for w in ['freq', 'scale']): def_val = 1.5
                elif any(w in nlow for w in ['rough', 'decay', 'drag']): def_val = 0.3
                ptg.append(hou.FloatParmTemplate(name, label, 1, default_value=(def_val,)))
                modified = True

        # 2. Vector parameters: chv("...")
        vec_parms = re.findall(r'chv\s*\(\s*["\']([a-zA-Z0-9_]+)["\']\s*\)', code)
        for name in set(vec_parms):
            if ptg.find(name) is None:
                label = name.replace('_', ' ').title()
                is_color = any(c in name.lower() for c in ['cd', 'color', 'col', 'rgb', 'tint', 'glow'])
                look = hou.parmLook.ColorSquare if is_color else hou.parmLook.Regular
                def_val = (0.98, 0.71, 0.05) if is_color else (0.0, 0.0, 0.0)
                if 'freq' in name.lower(): def_val = (1.0, 1.0, 1.0)
                elif 'axis' in name.lower() or 'dir' in name.lower(): def_val = (0.0, 1.0, 0.0)
                ptg.append(hou.FloatParmTemplate(name, label, 3, default_value=def_val, look=look))
                modified = True

        # 3. Integer parameters: chi("...")
        int_parms = re.findall(r'chi\s*\(\s*["\']([a-zA-Z0-9_]+)["\']\s*\)', code)
        for name in set(int_parms):
            if ptg.find(name) is None:
                label = name.replace('_', ' ').title()
                def_val = 1
                nlow = name.lower()
                if 'helix_resolution' in nlow or 'resolution' in nlow: def_val = 120
                elif 'ladder_step_spacing' in nlow or 'spacing' in nlow: def_val = 4
                elif any(w in nlow for w in ['gen', 'step', 'iter']): def_val = 4
                ptg.append(hou.IntParmTemplate(name, label, 1, default_value=(def_val,)))
                modified = True

        if modified:
            wrangle.setParmTemplateGroup(ptg)
            print(f"[VEX Gen] Generated spare parameters on {wrangle.path()}!")
    except Exception as e:
        print(f"[VEX Gen Spare Parms Warning] {e}")

def create_houdini_network(data):
    try:
        title = data.get('title', 'VEX_Gen_Recipe')
        source_type = data.get('source_type', 'box').lower()
        code = data.get('code', '')
        run_over = data.get('run_over', 'Points')
        post_node = data.get('post_node', 'normal').lower()
        solver_hint = data.get('solver_type', '').upper()

        text_probe = (title + ' ' + code).lower()

        is_dna = 'prim_strand_a' in code or 'ladder_step_spacing' in code or 'helix' in text_probe or 'dna' in text_probe or 'chromosome' in text_probe or ('tube' in text_probe and ('2' in text_probe or 'two' in text_probe))
        is_pop = not is_dna and (solver_hint == 'POP' or '@dead' in code or 'popwrangle' in code or 'singularity' in text_probe or 'black hole' in text_probe or 'accretion' in text_probe or 'particle' in text_probe)
        is_rbd = not is_dna and not is_pop and (solver_hint == 'RBD' or 'i@active' in code or 'voronoi' in text_probe or 'fractur' in text_probe or 'shatter' in text_probe)
        is_pyro = not is_dna and not is_pop and not is_rbd and (solver_hint == 'PYRO' or 'f@temperature' in code or 'pyro' in text_probe or 'smoke' in text_probe)
        is_vellum = not is_dna and not is_pop and not is_rbd and not is_pyro and (solver_hint == 'VELLUM' or 'vellum' in text_probe or 'cloth' in text_probe)
        is_flip = not is_dna and not is_pop and not is_rbd and not is_pyro and not is_vellum and (solver_hint == 'FLIP' or '@viscosity' in code or 'flip' in text_probe or 'fluid' in text_probe)

        safe_name = ''.join(c if c.isalnum() else '_' for c in title).strip('_')[:22] or 'vex_gen'
        obj = hou.node('/obj')
        geo_node = obj.createNode('geo', f"vex_{safe_name}")
        geo_node.moveToGoodPosition()

        for child in geo_node.children():
            child.destroy()

        active_wrangle = None

        # -------------------------------------------------------------
        # 1. PROCEDURAL DNA DOUBLE HELIX (2 Intertwined Tubes & Rungs)
        # -------------------------------------------------------------
        if is_dna:
            src_node = geo_node.createNode('add', 'add_origin_root')
            safe_set(src_node, ['usept0', 'pt0', 'enable1'], 1)
            src_node.moveToGoodPosition()

            wrangle = geo_node.createNode('attribwrangle', 'attribwrangle_dna')
            wrangle.setInput(0, src_node)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            safe_set(wrangle, ['bindclass', 'class'], 0) # Detail run-over
            wrangle.moveToGoodPosition()
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            polywire = geo_node.createNode('polywire', 'polywire_dna_tubes')
            polywire.setInput(0, wrangle)
            safe_expr(polywire, ['radius', 'rad', 'wireradius', 'wire_radius'], '@width')
            polywire.moveToGoodPosition()

            null_out = geo_node.createNode('null', 'OUT_DNA_DOUBLE_HELIX')
            null_out.setInput(0, polywire)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)
            null_out.moveToGoodPosition()

        # -------------------------------------------------------------
        # 2. POP NETWORK (Particle Dynamics / Black Hole Singularity)
        # -------------------------------------------------------------
        elif is_pop:
            is_bh = 'singularity' in text_probe or 'black hole' in text_probe or 'accretion' in text_probe
            src_node = geo_node.createNode('torus' if is_bh else 'sphere', 'source_geo')
            src_node.moveToGoodPosition()

            scatter = geo_node.createNode('scatter', 'scatter_points_bunch')
            scatter.setInput(0, src_node)
            safe_set(scatter, ['npts', 'count'], 35000)
            scatter.moveToGoodPosition()

            popnet = geo_node.createNode('popnet', 'popnet1')
            popnet.setInput(0, scatter)
            popnet.moveToGoodPosition()

            for c in popnet.children(): c.destroy()
            source = popnet.createNode('popsource', 'popsource1')
            safe_set(source, ['emittype'], 1) # All Points
            source.moveToGoodPosition()

            wrangle = popnet.createNode('popwrangle', 'popwrangle1')
            wrangle.setInput(0, source)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            wrangle.moveToGoodPosition()
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            drag = popnet.createNode('popdrag', 'popdrag1')
            drag.setInput(0, wrangle)
            drag.moveToGoodPosition()

            solver = popnet.createNode('popsolver', 'popsolver1')
            solver.setInput(0, drag)
            solver.moveToGoodPosition()

            output = popnet.createNode('popoutput', 'popoutput1')
            output.setInput(0, solver)
            output.moveToGoodPosition()
            popnet.layoutChildren()

            null_out = geo_node.createNode('null', 'OUT_BLACKHOLE_SIM' if is_bh else 'OUT_PARTICLES_SIM')
            null_out.setInput(0, popnet)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)
            null_out.moveToGoodPosition()

        # -------------------------------------------------------------
        # 3. RBD BULLET SOLVER (Rigid Body Dynamics / Voronoi Fractures)
        # -------------------------------------------------------------
        elif is_rbd:
            src_node = geo_node.createNode('box', 'box_source')
            scatter = geo_node.createNode('scatter', 'scatter_seeds')
            scatter.setInput(0, src_node)
            safe_set(scatter, ['npts', 'count'], 250)

            voronoi = geo_node.createNode('voronoifracture', 'voronoifracture1')
            voronoi.setInput(0, src_node)
            voronoi.setInput(1, scatter)

            assemble = geo_node.createNode('assemble', 'assemble1')
            assemble.setInput(0, voronoi)
            safe_set(assemble, ['pack'], 1)

            wrangle = geo_node.createNode('attribwrangle', 'attribwrangle1')
            wrangle.setInput(0, assemble)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            solver = geo_node.createNode('rbdbulletsolver', 'rbdbulletsolver1')
            solver.setInput(0, wrangle)

            null_out = geo_node.createNode('null', 'OUT_RBD_SIM')
            null_out.setInput(0, solver)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)

        # -------------------------------------------------------------
        # 4. PYRO SOLVER (Smoke & Fire Dynamics)
        # -------------------------------------------------------------
        elif is_pyro:
            src_node = geo_node.createNode('sphere', 'sphere_source')
            pyrosrc = geo_node.createNode('pyrosource', 'pyrosource1')
            pyrosrc.setInput(0, src_node)

            raster = geo_node.createNode('volumerasterizepoints', 'volumerasterizepoints1')
            raster.setInput(0, pyrosrc)

            solver = geo_node.createNode('pyrosolver', 'pyrosolver1')
            solver.setInput(0, raster)

            wrangle = geo_node.createNode('volumewrangle', 'volumewrangle1')
            wrangle.setInput(0, solver)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            null_out = geo_node.createNode('null', 'OUT_PYRO_VOLUMES')
            null_out.setInput(0, wrangle)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)

        # -------------------------------------------------------------
        # 5. VELLUM SOLVER (Cloth, Soft Body, Fabric, Jelly)
        # -------------------------------------------------------------
        elif is_vellum:
            src_node = geo_node.createNode('grid', 'cloth_grid')
            safe_set(src_node, ['rows'], 40)
            safe_set(src_node, ['cols'], 40)

            vellum_cfg = geo_node.createNode('vellumconfigurecloth', 'vellumconfigurecloth1')
            vellum_cfg.setInput(0, src_node)

            wrangle = geo_node.createNode('attribwrangle', 'vellum_attribwrangle')
            wrangle.setInput(0, vellum_cfg)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            solver = geo_node.createNode('vellumsolver', 'vellumsolver1')
            solver.setInput(0, wrangle)
            solver.setInput(1, vellum_cfg, 1)
            solver.setInput(2, vellum_cfg, 2)

            post = geo_node.createNode('vellumpostprocess', 'vellumpostprocess1')
            post.setInput(0, solver)

            null_out = geo_node.createNode('null', 'OUT_VELLUM_SIM')
            null_out.setInput(0, post)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)

        # -------------------------------------------------------------
        # 6. FLIP SOLVER (Fluid Liquids & Splash)
        # -------------------------------------------------------------
        elif is_flip:
            src_node = geo_node.createNode('sphere', 'fluid_emitter')
            flipsource = geo_node.createNode('flipsource', 'flipsource1')
            flipsource.setInput(0, src_node)

            solver = geo_node.createNode('flipsolver', 'flipsolver1')
            solver.setInput(0, flipsource)

            wrangle = geo_node.createNode('attribwrangle', 'flip_popwrangle')
            wrangle.setInput(0, solver)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            surfacing = geo_node.createNode('particlefluidsurface', 'particlefluidsurface1')
            surfacing.setInput(0, wrangle)

            null_out = geo_node.createNode('null', 'OUT_FLUID_SURFACE')
            null_out.setInput(0, surfacing)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)

        # -------------------------------------------------------------
        # 7. DEFAULT: PROCEDURAL SOPS (Curves, Lightning, Deformers)
        # -------------------------------------------------------------
        else:
            is_curve_mesh = (
                'prim = addprim(0, "polyline")' in code or
                'addprim' in code or
                run_over.lower() == 'detail' or
                any(k in text_probe for k in ['lightning', 'cable', 'catenary', 'spiderweb', 'web', 'plasma', 'tesla', 'roots', 'vein', 'plexus', 'slime mold', 'lorenz', 'tendril', 'tree', 'curve'])
            )
            if is_curve_mesh:
                src_node = geo_node.createNode('add', 'add_origin_point')
                safe_set(src_node, ['usept0', 'pt0', 'enable1'], 1)
                run_over = 'Detail'
            elif any(k in source_type for k in ['sphere', 'ball']):
                src_node = geo_node.createNode('sphere', 'sphere_source')
            elif any(k in source_type for k in ['torus', 'donut']):
                src_node = geo_node.createNode('torus', 'torus_source')
            elif any(k in source_type for k in ['grid', 'plane', 'terrain']):
                src_node = geo_node.createNode('grid', 'grid_source')
                safe_set(src_node, ['rows'], 60)
                safe_set(src_node, ['cols'], 60)
            else:
                src_node = geo_node.createNode('box', 'box_source')

            src_node.moveToGoodPosition()

            wrangle = geo_node.createNode('attribwrangle', 'attribwrangle_vex')
            wrangle.setInput(0, src_node)
            safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)

            class_map = {'Detail': 0, 'Primitives': 1, 'Points': 2, 'Vertices': 3, 'Numbers': 4}
            safe_set(wrangle, ['bindclass', 'class'], class_map.get(run_over, 0 if is_curve_mesh else 2))
            wrangle.moveToGoodPosition()
            create_spare_parameters_for_wrangle(wrangle, code)
            active_wrangle = wrangle

            last_node = wrangle
            if 'polywire' in post_node or is_curve_mesh:
                pw = geo_node.createNode('polywire', 'polywire_thickness')
                pw.setInput(0, wrangle)
                safe_expr(pw, ['radius', 'rad', 'wireradius', 'wire_radius'], '@width')
                last_node = pw
            elif 'normal' in post_node or run_over == 'Points':
                nrm = geo_node.createNode('normal', 'normal_recompute')
                nrm.setInput(0, wrangle)
                last_node = nrm

            null_out = geo_node.createNode('null', 'OUT_FINAL')
            null_out.setInput(0, last_node)
            null_out.setDisplayFlag(True)
            null_out.setRenderFlag(True)

        geo_node.layoutChildren()
        if active_wrangle:
            active_wrangle.setSelected(True, clear_all_selected=True)

        msg = f"[VEX Gen Bridge] Created network in {geo_node.path()} with spare parameters!"
        print(msg)
        if hou.isUIAvailable():
            hou.ui.setStatusMessage(msg, hou.severityType.Message)
        return True
    except Exception as e:
        print(f"[VEX Gen Bridge Error] {e}")
        traceback.print_exc()
        return False

def update_houdini_wrangle(data):
    """
    Updates the active/selected wrangle node in Houdini with new VEX code
    and regenerates spare parameters! Recursively searches subnets.
    """
    try:
        code = data.get('code', '')
        title = data.get('title', 'VEX_Gen_Recipe')

        wrangle = None
        # 1. Check selected node
        sel = hou.selectedNodes()
        if sel:
            for n in sel:
                if n.type().name().endswith('wrangle') and (n.parm('snippet') or n.parm('vex_snippet')):
                    wrangle = n
                    break

        # 2. Check /obj/vex_* containers recursively
        if not wrangle:
            for geo in hou.node('/obj').children():
                if geo.name().startswith('vex_'):
                    for child in geo.allSubChildren():
                        if child.type().name().endswith('wrangle') and (child.parm('snippet') or child.parm('vex_snippet')):
                            wrangle = child
                            break
                    if wrangle: break

        # 3. Fallback: create fresh network if not found
        if not wrangle:
            return create_houdini_network(data)

        # Update snippet
        safe_set(wrangle, ['snippet', 'vex_snippet', 'code'], code)

        # Automatically create/update spare parameters
        create_spare_parameters_for_wrangle(wrangle, code)

        wrangle.setSelected(True, clear_all_selected=True)
        msg = f"[VEX Gen Bridge] LIVE UPDATED {wrangle.path()} & synchronized spare parameters!"
        print(msg)
        if hou.isUIAvailable():
            hou.ui.setStatusMessage(msg, hou.severityType.Message)
        return True
    except Exception as e:
        print(f"[VEX Gen Update Error] {e}")
        traceback.print_exc()
        return False

def exec_canvas_script(code):
    """Executes a full KV Studio Canvas Python network builder script safely inside Houdini."""
    try:
        if not code or not code.strip():
            return False
        ns = {'hou': hou, '__builtins__': __builtins__}
        exec(code, ns)
        msg = "[KV Studio Bridge] Built full Canvas network in Houdini!"
        print(msg)
        if hou.isUIAvailable():
            hou.ui.setStatusMessage(msg, hou.severityType.Message)
        return True
    except Exception as e:
        print(f"[KV Studio Canvas Bridge Error] {e}")
        traceback.print_exc()
        return False

def _run_server():
    server = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    server.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    try:
        server.bind((HOST, PORT))
        server.listen(5)
        print("="*60)
        print(f" [VEX Gen <-> Houdini Bridge] ACTIVE on {HOST}:{PORT}")
        print(" Ready! Push POP/RBD/Pyro/DNA/SOP/Canvas networks & live update VEX.")
        print("="*60)
        while True:
            client, addr = server.accept()
            try:
                client.settimeout(3.0)
                chunks = []
                while True:
                    chunk = client.recv(65536)
                    if not chunk:
                        break
                    chunks.append(chunk)
                    if b'\n' in chunk:
                        break
                raw = b''.join(chunks).strip()
                if raw:
                    data = json.loads(raw.decode('utf-8'))
                    action = data.get('action', 'create_network')
                    if hou.isUIAvailable():
                        if action == 'update_wrangle':
                            hou.ui.postEventCallback(lambda d=data: update_houdini_wrangle(d))
                        elif action == 'exec_python':
                            hou.ui.postEventCallback(lambda c=data.get('code', ''): exec_canvas_script(c))
                        else:
                            hou.ui.postEventCallback(lambda d=data: create_houdini_network(d))
                    else:
                        if action == 'update_wrangle':
                            update_houdini_wrangle(data)
                        elif action == 'exec_python':
                            exec_canvas_script(data.get('code', ''))
                        else:
                            create_houdini_network(data)
                    client.sendall(json.dumps({"status": "ok"}).encode('utf-8'))
            except Exception as ex:
                pass
            finally:
                client.close()
    except Exception as e:
        print(f"[VEX Gen Bridge Socket Warning] {e}")
    finally:
        server.close()

# Start background daemon thread
t = threading.Thread(target=_run_server, daemon=True)
t.start()
