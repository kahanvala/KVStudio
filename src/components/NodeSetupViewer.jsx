import React, { useState } from 'react';
import {
  Layers,
  Sparkles,
  Sliders,
  Send,
  Copy,
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  Box as BoxIcon,
  CircleDot,
  Eye,
  Zap,
  Cpu,
  Flame,
  Droplets,
  Activity,
  Dna,
  GitBranch,
} from 'lucide-react';
import { extractChannelParams, detectSolverContext } from '../services/llmEngine';

export function NodeSetupViewer({ snippet, code = '', onOpenBridge }) {
  const [selectedNode, setSelectedNode] = useState('wrangle');
  const [copiedPython, setCopiedPython] = useState(false);

  const activeCode = code || snippet?.code || '';
  const title = (snippet?.title || '').toLowerCase();
  const purpose = (snippet?.purpose || '').toLowerCase();

  // Dynamically detect Solver Context from both snippet metadata and live editor code
  const solverInfo = detectSolverContext(`${title} ${purpose}`, activeCode);
  const solverType = solverInfo.solver; // 'POP' | 'RBD' | 'PYRO' | 'VELLUM' | 'FLIP' | 'SOPs'
  const isPop = solverType === 'POP';
  const isRbd = solverType === 'RBD';
  const isPyro = solverType === 'PYRO';
  const isVellum = solverType === 'VELLUM';
  const isFlip = solverType === 'FLIP';
  const isSop = solverType === 'SOPs';

  const isDna =
    solverInfo.label?.toLowerCase().includes('dna') ||
    activeCode.includes('prim_strand_a') ||
    title.includes('dna') ||
    title.includes('helix') ||
    (title.includes('tube') && (title.includes('2') || title.includes('two')));

  const runOver = solverInfo.runOver || snippet?.run_over || (isDna ? 'Detail' : 'Points');
  const isBlackHole =
    activeCode.includes('singularity') ||
    activeCode.includes('event_horizon') ||
    title.includes('black hole');

  // Extract detected channel parameters from live code
  const rawParams = extractChannelParams(activeCode);
  const detectedParms = rawParams.map((name) => {
    let type = 'Float Slider';
    let icon = 'FLOAT';
    let isColor = false;
    if (activeCode.includes(`chv("${name}")`) || activeCode.includes(`chv('${name}')`)) {
      isColor = ['cd', 'color', 'col', 'tint', 'rgb', 'glow'].some((k) =>
        name.toLowerCase().includes(k)
      );
      type = isColor ? 'Color (Vector3)' : 'Vector3';
      icon = isColor ? 'COLOR' : 'VEC3';
    } else if (activeCode.includes(`chi("${name}")`) || activeCode.includes(`chi('${name}')`)) {
      type = 'Integer';
      icon = 'INT';
    }
    return { name, type, icon, isColor };
  });

  const handleCopySetupScript = async () => {
    let pythonCode = '';
    const safeTitle = (snippet?.title || 'recipe').replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
    const escapedVex = activeCode.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

    const commonHelpers = `# Houdini Python Script - Procedural Network Setup (VEX Gen)
import hou

def safe_set(node, names, val):
    if not node: return
    for n in (names if isinstance(names, list) else [names]):
        p = node.parm(n)
        if p is not None:
            try: p.set(val); return
            except: pass

def safe_expr(node, names, expr):
    if not node: return
    for n in (names if isinstance(names, list) else [names]):
        p = node.parm(n)
        if p is not None:
            try: p.setExpression(expr); return
            except: pass

obj = hou.node('/obj')
geo = obj.createNode('geo', 'vex_${safeTitle}')
geo.moveToGoodPosition()
for c in geo.children(): c.destroy()
`;

    if (isDna) {
      pythonCode = `${commonHelpers}
# 1. Root Origin Anchor
src = geo.createNode('add', 'add1')
safe_set(src, ['usept0', 'pt0', 'enable1'], 1)
src.moveToGoodPosition()

# 2. Detail Wrangle (Double Helix 2 Tubes & Connecting Rungs Synthesizer)
wrangle = geo.createNode('attribwrangle', 'attribwrangle1')
wrangle.setInput(0, src)
safe_set(wrangle, ['snippet', 'vex_snippet'], """${escapedVex}""")
safe_set(wrangle, ['bindclass', 'class'], 0) # Detail (only once)
wrangle.moveToGoodPosition()
try:
    if wrangle.parm('create_spare_parms'): wrangle.parm('create_spare_parms').pressButton()
except: pass

# 3. PolyWire SOP (Meshes splines into continuous 3D polygonal tubes via @width)
polywire = geo.createNode('polywire', 'polywire1')
polywire.setInput(0, wrangle)
safe_expr(polywire, ['radius', 'rad', 'wireradius', 'wire_radius'], '@width')
polywire.moveToGoodPosition()

# 4. Terminal Output Null
null_out = geo.createNode('null', 'OUT_DNA_DOUBLE_HELIX')
null_out.setInput(0, polywire)
null_out.setDisplayFlag(True)
null_out.setRenderFlag(True)
null_out.moveToGoodPosition()
geo.layoutChildren()
`;
    } else if (isPop) {
      pythonCode = `${commonHelpers}
# 1. Base Geometry & Dense Particle Bunch
src = geo.createNode('${isBlackHole ? 'torus' : 'sphere'}', '${isBlackHole ? 'torus_source' : 'sphere_source'}')
src.moveToGoodPosition()

scatter = geo.createNode('scatter', 'scatter_points')
scatter.setInput(0, src)
safe_set(scatter, ['npts', 'count'], 35000)
scatter.moveToGoodPosition()

# 2. POP Network Dynamics Container
popnet = geo.createNode('popnet', 'popnet1')
popnet.setInput(0, scatter)
popnet.moveToGoodPosition()

for c in popnet.children(): c.destroy()
source = popnet.createNode('popsource', 'popsource1')
safe_set(source, ['emittype'], 1) # All Points
source.moveToGoodPosition()

wrangle = popnet.createNode('popwrangle', 'popwrangle1')
wrangle.setInput(0, source)
safe_set(wrangle, ['snippet', 'vex_snippet'], """${escapedVex}""")
wrangle.moveToGoodPosition()
try:
    if wrangle.parm('create_spare_parms'): wrangle.parm('create_spare_parms').pressButton()
except: pass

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

# 3. Terminal Output Null
null_out = geo.createNode('null', '${isBlackHole ? 'OUT_BLACKHOLE_SIM' : 'OUT_PARTICLES_SIM'}')
null_out.setInput(0, popnet)
null_out.setDisplayFlag(True)
null_out.setRenderFlag(True)
null_out.moveToGoodPosition()
geo.layoutChildren()
`;
    } else if (isRbd) {
      pythonCode = `${commonHelpers}
src = geo.createNode('box', 'box_source')
scatter = geo.createNode('scatter', 'scatter_seeds')
scatter.setInput(0, src)
safe_set(scatter, ['npts', 'count'], 250)

voronoi = geo.createNode('voronoifracture', 'voronoifracture1')
voronoi.setInput(0, src)
voronoi.setInput(1, scatter)

assemble = geo.createNode('assemble', 'assemble1')
assemble.setInput(0, voronoi)
safe_set(assemble, ['pack'], 1)

wrangle = geo.createNode('attribwrangle', 'attribwrangle1')
wrangle.setInput(0, assemble)
safe_set(wrangle, ['snippet', 'vex_snippet'], """${escapedVex}""")
try:
    if wrangle.parm('create_spare_parms'): wrangle.parm('create_spare_parms').pressButton()
except: pass

solver = geo.createNode('rbdbulletsolver', 'rbdbulletsolver1')
solver.setInput(0, wrangle)

null_out = geo.createNode('null', 'OUT_RBD_SIM')
null_out.setInput(0, solver)
null_out.setDisplayFlag(True)
null_out.setRenderFlag(True)
geo.layoutChildren()
`;
    } else if (isPyro) {
      pythonCode = `${commonHelpers}
src = geo.createNode('sphere', 'sphere_source')
pyrosrc = geo.createNode('pyrosource', 'pyrosource1')
pyrosrc.setInput(0, src)

raster = geo.createNode('volumerasterizepoints', 'volumerasterizepoints1')
raster.setInput(0, pyrosrc)

solver = geo.createNode('pyrosolver', 'pyrosolver1')
solver.setInput(0, raster)

wrangle = geo.createNode('volumewrangle', 'volumewrangle1')
wrangle.setInput(0, solver)
safe_set(wrangle, ['snippet', 'vex_snippet'], """${escapedVex}""")

null_out = geo.createNode('null', 'OUT_PYRO_VOLUMES')
null_out.setInput(0, wrangle)
null_out.setDisplayFlag(True)
null_out.setRenderFlag(True)
geo.layoutChildren()
`;
    } else {
      // General SOP
      const isCurve =
        activeCode.includes('prim = addprim(0, "polyline")') ||
        title.includes('lightning') ||
        title.includes('cable') ||
        title.includes('curve');

      pythonCode = `${commonHelpers}
src = geo.createNode('${isCurve ? 'add' : 'box'}', '${isCurve ? 'add_origin' : 'box_source'}')
${isCurve ? "safe_set(src, ['usept0', 'pt0', 'enable1'], 1)" : ''}

wrangle = geo.createNode('attribwrangle', 'attribwrangle1')
wrangle.setInput(0, src)
safe_set(wrangle, ['snippet', 'vex_snippet'], """${escapedVex}""")
safe_set(wrangle, ['bindclass', 'class'], 2) # Points
try:
    if wrangle.parm('create_spare_parms'): wrangle.parm('create_spare_parms').pressButton()
except: pass

post = geo.createNode('${isCurve ? 'polywire' : 'normal'}', '${isCurve ? 'polywire_thickness' : 'normal_recompute'}')
post.setInput(0, wrangle)
${isCurve ? "safe_expr(post, ['radius', 'rad', 'wireradius', 'wire_radius'], '@width')" : ''}

null_out = geo.createNode('null', 'OUT_FINAL')
null_out.setInput(0, post)
null_out.setDisplayFlag(True)
null_out.setRenderFlag(True)
geo.layoutChildren()
`;
    }

    if (window.electronAPI?.copyToClipboard) {
      await window.electronAPI.copyToClipboard(pythonCode);
    } else {
      await navigator.clipboard.writeText(pythonCode);
    }
    setCopiedPython(true);
    setTimeout(() => setCopiedPython(false), 2200);
  };

  const getSolverBadgeIcon = () => {
    if (isDna) return <Dna style={{ width: 13, height: 13, color: '#38bdf8' }} />;
    if (isPop) return <Zap style={{ width: 13, height: 13, color: '#fab50d' }} />;
    if (isRbd) return <BoxIcon style={{ width: 13, height: 13, color: '#f97316' }} />;
    if (isPyro) return <Flame style={{ width: 13, height: 13, color: '#ef4444' }} />;
    if (isVellum) return <Activity style={{ width: 13, height: 13, color: '#a855f7' }} />;
    if (isFlip) return <Droplets style={{ width: 13, height: 13, color: '#38bdf8' }} />;
    return <Cpu style={{ width: 13, height: 13, color: '#fab50d' }} />;
  };

  // Pipeline array from solver detection
  const pipeline = solverInfo.pipeline || [];

  return (
    <div
      style={{
        flex: 1,
        backgroundColor: '#070707',
        border: '1px solid rgba(250, 181, 13, 0.28)',
        borderRadius: 14,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.6)',
      }}
    >
      {/* 1. Header with Active Solver Badge */}
      <div
        style={{
          height: 46,
          backgroundColor: '#0c0c0c',
          borderBottom: '1px solid rgba(250, 181, 13, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Layers style={{ width: 15, height: 15, color: '#fab50d' }} />
          <span style={{ fontSize: 13, fontWeight: 800, color: '#f3f4f6', letterSpacing: 0.3 }}>
            Houdini Node Network Flow
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              fontSize: 10.5,
              padding: '3px 9px',
              borderRadius: 6,
              background: 'rgba(250, 181, 13, 0.12)',
              color: '#fab50d',
              border: '1px solid rgba(250, 181, 13, 0.35)',
              fontFamily: 'var(--font-mono)',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            {getSolverBadgeIcon()}
            <span>{solverInfo.label}</span>
          </span>
        </div>
      </div>

      {/* 2. Vertical Network Flow Canvas */}
      <div
        style={{
          flex: 1,
          padding: '14px 16px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          backgroundColor: '#020202',
          gap: 0,
        }}
      >
        {/* TOP LEVEL: OBJ Container */}
        <div
          onClick={() => setSelectedNode('container')}
          style={{
            width: '100%',
            backgroundColor: selectedNode === 'container' ? '#121212' : '#0a0a0a',
            border: selectedNode === 'container' ? '1.5px solid #fab50d' : '1px solid #222222',
            borderRadius: 10,
            padding: '10px 14px',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span
                style={{
                  fontSize: 9.5,
                  padding: '1px 6px',
                  borderRadius: 4,
                  background: '#1c1c1c',
                  color: '#888',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                }}
              >
                1. OBJ CONTAINER
              </span>
              <span style={{ fontSize: 12.5, fontWeight: 800, color: '#ffffff' }}>
                /obj/vex_{isDna ? 'dna_double_helix' : isBlackHole ? 'black_hole_sim' : solverType.toLowerCase()}
              </span>
            </div>
            <span style={{ fontSize: 10, color: '#4ade80', fontFamily: 'var(--font-mono)' }}>
              Geo Object
            </span>
          </div>
          <div style={{ fontSize: 11, color: '#777', marginTop: 4 }}>
            Top-level container holding the procedural simulation pipeline
          </div>
        </div>

        {/* Wire 1 */}
        <div style={{ width: 2, height: 16, backgroundColor: '#fab50d', position: 'relative' }}>
          <div
            style={{
              position: 'absolute',
              bottom: -3,
              left: -3,
              width: 8,
              height: 8,
              borderRadius: 9999,
              backgroundColor: '#fab50d',
            }}
          />
        </div>

        {/* DYNAMIC PIPELINE NODES */}
        {pipeline.map((node, idx) => {
          const stepNum = idx + 2;
          const isSelected = selectedNode === node.id;
          const isWrangleNode =
            node.id === 'wrangle' ||
            node.type.toLowerCase().includes('wrangle') ||
            node.name.toLowerCase().includes('wrangle');
          const isContainerNode = node.isContainer || node.id === 'popnet';
          const isNullNode =
            node.id === 'null' ||
            node.type.toLowerCase().includes('null') ||
            node.name.startsWith('OUT_');

          const isLastNode = idx === pipeline.length - 1;

          return (
            <React.Fragment key={node.id || idx}>
              {/* NODE CARD */}
              {isContainerNode ? (
                /* Rich POP Dynamics Container Card */
                <div
                  onClick={() => setSelectedNode(node.id)}
                  style={{
                    width: '100%',
                    backgroundColor: '#0f0c03',
                    border: '2px solid #fab50d',
                    borderRadius: 12,
                    padding: '12px 14px',
                    cursor: 'pointer',
                    boxShadow: '0 0 16px rgba(250, 181, 13, 0.22)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '2px 7px',
                          borderRadius: 4,
                          background: '#fab50d',
                          color: '#000000',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 900,
                        }}
                      >
                        {stepNum}. POP DYNAMICS NETWORK
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: '#ffffff' }}>
                        /{node.name}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        color: '#fab50d',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 800,
                      }}
                    >
                      Euler Dynamics Solver
                    </span>
                  </div>

                  <div style={{ fontSize: 11, color: '#bbb', marginTop: 6, lineHeight: 1.4 }}>
                    {node.desc ||
                      'Particle solver subnet containing active POP Source, custom POP Wrangle, POP Drag, and POP Solver.'}
                  </div>

                  {/* Sub-Network Internal Visual Flow */}
                  <div
                    style={{
                      marginTop: 10,
                      padding: '8px 10px',
                      backgroundColor: '#050505',
                      borderRadius: 8,
                      border: '1px solid rgba(250, 181, 13, 0.2)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                    }}
                  >
                    <div style={{ fontSize: 10, fontWeight: 800, color: '#fab50d', marginBottom: 2 }}>
                      Inside /{node.name} Dynamics Pipeline:
                    </div>
                    {solverInfo.popSubNodes?.map((sub, sIdx) => (
                      <div
                        key={sIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: 10.5,
                          padding: '3px 6px',
                          borderRadius: 4,
                          background: sub.name === 'popwrangle1' ? '#201602' : '#0c0c0c',
                          border:
                            sub.name === 'popwrangle1' ? '1px solid #fab50d' : '1px solid #1a1a1a',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span
                            style={{
                              color: sub.name === 'popwrangle1' ? '#fab50d' : '#888',
                              fontWeight: 700,
                            }}
                          >
                            {sIdx + 1}. {sub.name}
                          </span>
                          <span style={{ color: '#555', fontSize: 9.5 }}>({sub.type})</span>
                        </div>
                        <span
                          style={{
                            color: sub.name === 'popwrangle1' ? '#4ade80' : '#777',
                            fontSize: 9.5,
                          }}
                        >
                          {sub.name === 'popwrangle1' ? '★ Live VEX Attached' : 'Auto-Wired'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Spare Parameters List */}
                  {detectedParms.length > 0 && (
                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(250, 181, 13, 0.25)' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: '#fab50d',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <Sliders style={{ width: 12, height: 12 }} />
                          <span>Spare Parameters ({detectedParms.length} Auto-Created):</span>
                        </span>
                        <span
                          style={{
                            fontSize: 9.5,
                            color: '#4ade80',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 700,
                          }}
                        >
                          ✓ Synced on Push
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {detectedParms.map((p) => (
                          <span
                            key={p.name}
                            style={{
                              fontSize: 10,
                              padding: '2px 8px',
                              borderRadius: 4,
                              backgroundColor: p.isColor ? '#2d1904' : '#141414',
                              border: p.isColor ? '1px solid #fab50d' : '1px solid #282828',
                              color: p.isColor ? '#fab50d' : '#4ade80',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                            }}
                          >
                            {p.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : isWrangleNode ? (
                /* Attribute / Volume Wrangle Node Card */
                <div
                  onClick={() => setSelectedNode(node.id)}
                  style={{
                    width: '100%',
                    backgroundColor: '#0f0c03',
                    border: '2px solid #fab50d',
                    borderRadius: 12,
                    padding: '12px 14px',
                    cursor: 'pointer',
                    boxShadow: '0 0 16px rgba(250, 181, 13, 0.22)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '2px 7px',
                          borderRadius: 4,
                          background: '#fab50d',
                          color: '#000000',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 900,
                        }}
                      >
                        {stepNum}. {node.type.toUpperCase()}
                      </span>
                      <span style={{ fontSize: 13, fontWeight: 900, color: '#ffffff' }}>
                        {node.name}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 10.5,
                        color: '#fab50d',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 800,
                      }}
                    >
                      Run Over: {runOver}
                    </span>
                  </div>

                  <div style={{ fontSize: 11, color: '#bbb', marginTop: 6, lineHeight: 1.4 }}>
                    {node.desc ||
                      'Executes procedural VEX script iteratively across geometry topology. Automatically synchronizes spare parameters.'}
                  </div>

                  {/* Spare Parameters List */}
                  {detectedParms.length > 0 && (
                    <div style={{ marginTop: 10, paddingTop: 8, borderTop: '1px solid rgba(250, 181, 13, 0.25)' }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 800,
                            color: '#fab50d',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                          }}
                        >
                          <Sliders style={{ width: 12, height: 12 }} />
                          <span>Spare Parameters ({detectedParms.length} Auto-Created):</span>
                        </span>
                        <span
                          style={{
                            fontSize: 9.5,
                            color: '#4ade80',
                            fontFamily: 'var(--font-mono)',
                            fontWeight: 700,
                          }}
                        >
                          ✓ Synced on Push
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                        {detectedParms.map((p) => (
                          <span
                            key={p.name}
                            style={{
                              fontSize: 10,
                              padding: '2px 8px',
                              borderRadius: 4,
                              backgroundColor: p.isColor ? '#2d1904' : '#141414',
                              border: p.isColor ? '1px solid #fab50d' : '1px solid #282828',
                              color: p.isColor ? '#fab50d' : '#4ade80',
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                            }}
                          >
                            {p.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : isNullNode ? (
                /* Terminal Output Null Card */
                <div
                  onClick={() => setSelectedNode(node.id)}
                  style={{
                    width: '100%',
                    backgroundColor: '#07160c',
                    border: '1.5px solid #22c55e',
                    borderRadius: 10,
                    padding: '10px 14px',
                    cursor: 'pointer',
                    boxShadow: '0 0 12px rgba(34, 197, 94, 0.15)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '1px 6px',
                          borderRadius: 4,
                          background: '#0e2916',
                          color: '#4ade80',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 900,
                        }}
                      >
                        {stepNum}. TERMINAL OUTPUT
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 900, color: '#4ade80' }}>
                        {node.name}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '1px 6px',
                          borderRadius: 4,
                          background: '#1e3a8a',
                          color: '#93c5fd',
                          fontWeight: 800,
                        }}
                      >
                        Display (Blue)
                      </span>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '1px 6px',
                          borderRadius: 4,
                          background: '#831843',
                          color: '#f472b6',
                          fontWeight: 800,
                        }}
                      >
                        Render
                      </span>
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#86efac', marginTop: 4 }}>
                    {node.desc || 'Terminal output node with display & render flags active'}
                  </div>
                </div>
              ) : (
                /* Intermediate SOPs (add1, polywire1, scatter1, voronoi1, normal1, etc.) */
                <div
                  onClick={() => setSelectedNode(node.id)}
                  style={{
                    width: '100%',
                    backgroundColor: isSelected ? '#121212' : '#0a0a0a',
                    border: isSelected ? '1.5px solid #fab50d' : '1px solid #222222',
                    borderRadius: 10,
                    padding: '10px 14px',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: 9.5,
                          padding: '1px 6px',
                          borderRadius: 4,
                          background: '#1c1c1c',
                          color: '#fab50d',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                        }}
                      >
                        {stepNum}. {node.name}
                      </span>
                      <span style={{ fontSize: 12.5, fontWeight: 800, color: '#ffffff' }}>
                        {node.type}
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 10,
                        color: node.id === 'src' ? '#fab50d' : '#4ade80',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      [{node.id === 'src' ? 'Root Source' : 'Procedural Operator'}]
                    </span>
                  </div>
                  <div style={{ fontSize: 11, color: '#777', marginTop: 4 }}>
                    {node.desc}
                  </div>
                </div>
              )}

              {/* Wire to Next Node */}
              {!isLastNode && (
                <div
                  style={{
                    width: 2,
                    height: 16,
                    backgroundColor: isNullNode ? '#22c55e' : '#fab50d',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      bottom: -3,
                      left: -3,
                      width: 8,
                      height: 8,
                      borderRadius: 9999,
                      backgroundColor: isNullNode ? '#22c55e' : '#fab50d',
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* 3. Footer Action Bar */}
      <div
        style={{
          height: 48,
          backgroundColor: '#0c0c0c',
          borderTop: '1px solid rgba(250, 181, 13, 0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 14px',
          flexShrink: 0,
        }}
      >
        <button
          onClick={handleCopySetupScript}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 6,
            backgroundColor: '#141414',
            border: '1px solid #262626',
            color: '#d1d5db',
            fontSize: 11,
            cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {copiedPython ? (
            <>
              <Check style={{ width: 12, height: 12, color: '#4ade80' }} />
              <span style={{ color: '#4ade80', fontWeight: 700 }}>Copied Python</span>
            </>
          ) : (
            <>
              <Copy style={{ width: 12, height: 12, color: '#fab50d' }} />
              <span>Copy Setup Python</span>
            </>
          )}
        </button>

        <button
          onClick={onOpenBridge}
          className="btn-gold-gradient"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            borderRadius: 6,
            fontSize: 11,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          <Send style={{ width: 12, height: 12 }} />
          <span>HOUDINI PUSH SETUP</span>
        </button>
      </div>
    </div>
  );
}

export default NodeSetupViewer;
