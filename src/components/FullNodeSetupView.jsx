import React, { useState } from 'react';
import { Box, Cpu, CheckCircle2, Info, ArrowRight, Zap, Flame, Droplets, Activity } from 'lucide-react';
import { highlightVex } from '../services/vexHighlighter';
import { detectSolverContext } from '../services/llmEngine';

export function FullNodeSetupView({ currentSnippet }) {
  const [selectedNodeId, setSelectedNodeId] = useState('wrangle');

  const snippet = currentSnippet || {
    title: 'Procedural Branching Lightning Generator',
    node_type: 'Attribute Wrangle',
    run_over: 'Detail',
    context: 'SOPs',
    inputs: ['Add SOP (Root Point)'],
    outputs: ['PolyWire SOP (Thickness)', 'Null SOP (OUT_LIGHTNING)'],
    instructions: 'Add SOP (1 point at origin) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null SOP (OUT_LIGHTNING).',
    code: `// Procedural Branching Lightning Generator\nint prim = addprim(0, "polyline");\nint root = addpoint(0, @P);\nsetpointattrib(0, "width", root, 0.08);\nsetpointattrib(0, "Cd", root, set(1.0, 0.95, 0.8));`,
  };

  // Cleanly parse inputs & outputs
  let rawInputs = snippet?.inputs || [];
  if (typeof rawInputs === 'string') {
    try { rawInputs = JSON.parse(rawInputs); } catch { rawInputs = [rawInputs]; }
  }
  let rawOutputs = snippet?.outputs || [];
  if (typeof rawOutputs === 'string') {
    try { rawOutputs = JSON.parse(rawOutputs); } catch { rawOutputs = [rawOutputs]; }
  }

  let inputs = Array.isArray(rawInputs) && rawInputs.length > 0 ? rawInputs : ['Input Geometry (Input 0)'];
  let outputs = Array.isArray(rawOutputs) && rawOutputs.length > 0 ? rawOutputs : ['Normal SOP', 'Null SOP (OUT_GEO)'];

  inputs = [...new Set(inputs)];
  outputs = [...new Set(outputs)];

  const hasTwoInputs = inputs.length >= 2;
  const hasTwoOutputs = outputs.length >= 2;

  const nodeType = snippet.node_type || 'Attribute Wrangle';
  const runOver = snippet.run_over || 'Points';

  return (
    <div
      className="select-none"
      style={{
        flex: 1,
        padding: '24px 28px',
        overflow: 'hidden',
        backgroundColor: '#000000',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 16,
          borderBottom: '1px solid rgba(250, 181, 13, 0.22)',
          marginBottom: 18,
        }}
      >
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#ffffff', display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#fab50d' }}>Houdini</span>
            <span>Interactive Node Network Flow</span>
          </h2>
          <p style={{ fontSize: 12, color: '#888888', marginTop: 4 }}>
            Visual connection pipeline, upstream input bindings, and execution context for Houdini Attribute Wrangles.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 9999, background: 'rgba(250, 181, 13, 0.15)', color: '#fab50d', border: '1px solid rgba(250, 181, 13, 0.35)', fontWeight: 800 }}>
            {detectSolverContext(snippet.title, snippet.code).label}
          </span>
          <span style={{ padding: '4px 14px', borderRadius: 9999, fontSize: 12, fontWeight: 700, background: '#121212', color: '#f3f4f6', border: '1px solid #282828' }}>
            {snippet.title}
          </span>
        </div>
      </div>

      {/* Main Canvas & Details Split */}
      <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, overflow: 'hidden' }}>
        {/* Node Graph Canvas */}
        <div
          style={{
            backgroundColor: '#070707',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            borderRadius: 14,
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle Grid */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: 0.15,
              pointerEvents: 'none',
              backgroundImage: 'radial-gradient(circle, #fab50d 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12, color: '#888' }}>
            <div>
              Network Path: <span style={{ color: '#fab50d', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>/obj/geo1/</span>
            </div>
            <div>
              Click any node to inspect port bindings & VEX parameters
            </div>
          </div>

          {/* SVG Diagram */}
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
            <svg viewBox="0 0 640 200" style={{ width: '100%', maxHeight: 220, display: 'block' }}>
              <defs>
                <filter id="fullWireGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="glow" />
                  <feMerge>
                    <feMergeNode in="glow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Input Wires */}
              {hasTwoInputs ? (
                <>
                  <path
                    d="M 175 60 C 220 60, 220 85, 260 85"
                    fill="none"
                    stroke="#fab50d"
                    strokeWidth="2.5"
                    filter="url(#fullWireGlow)"
                    className="flow-wire-animated"
                  />
                  <path
                    d="M 175 145 C 220 145, 220 115, 260 115"
                    fill="none"
                    stroke="#fab50d"
                    strokeWidth="2"
                    filter="url(#fullWireGlow)"
                    opacity="0.85"
                  />
                </>
              ) : (
                <path
                  d="M 175 100 C 220 100, 220 100, 260 100"
                  fill="none"
                  stroke="#fab50d"
                  strokeWidth="2.5"
                  filter="url(#fullWireGlow)"
                  className="flow-wire-animated"
                />
              )}

              {/* Output Wires */}
              {hasTwoOutputs ? (
                <>
                  <path
                    d="M 405 85 C 445 85, 445 60, 485 60"
                    fill="none"
                    stroke="#fab50d"
                    strokeWidth="2.5"
                    filter="url(#fullWireGlow)"
                    className="flow-wire-animated"
                  />
                  <path
                    d="M 405 115 C 445 115, 445 145, 485 145"
                    fill="none"
                    stroke="#fab50d"
                    strokeWidth="2"
                    filter="url(#fullWireGlow)"
                    opacity="0.85"
                  />
                </>
              ) : (
                <path
                  d="M 405 100 C 445 100, 445 100, 485 100"
                  fill="none"
                  stroke="#fab50d"
                  strokeWidth="2.5"
                  filter="url(#fullWireGlow)"
                  className="flow-wire-animated"
                />
              )}

              {/* INPUT NODES */}
              {hasTwoInputs ? (
                <>
                  <g onClick={() => setSelectedNodeId('input0')} style={{ cursor: 'pointer' }}>
                    <rect x="25" y="40" width="150" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'input0' ? '#fab50d' : '#374151'} strokeWidth={selectedNodeId === 'input0' ? '2' : '1'} />
                    <rect x="25" y="40" width="150" height="10" rx="4" fill="#181818" />
                    <circle cx="175" cy="60" r="4" fill="#fab50d" />
                    <text x="100" y="65" fill="#e5e7eb" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                      {inputs[0]}
                    </text>
                  </g>
                  <g onClick={() => setSelectedNodeId('input1')} style={{ cursor: 'pointer' }}>
                    <rect x="25" y="125" width="150" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'input1' ? '#fab50d' : '#374151'} strokeWidth={selectedNodeId === 'input1' ? '2' : '1'} />
                    <rect x="25" y="125" width="150" height="10" rx="4" fill="#181818" />
                    <circle cx="175" cy="145" r="4" fill="#fab50d" opacity="0.85" />
                    <text x="100" y="150" fill="#9ca3af" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                      {inputs[1]}
                    </text>
                  </g>
                </>
              ) : (
                <g onClick={() => setSelectedNodeId('input0')} style={{ cursor: 'pointer' }}>
                  <rect x="25" y="80" width="150" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'input0' ? '#fab50d' : '#374151'} strokeWidth={selectedNodeId === 'input0' ? '2' : '1'} />
                  <rect x="25" y="80" width="150" height="10" rx="4" fill="#181818" />
                  <circle cx="175" cy="100" r="4" fill="#fab50d" />
                  <text x="100" y="105" fill="#e5e7eb" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                    {inputs[0]}
                  </text>
                </g>
              )}

              {/* CENTRAL WRANGLE NODE */}
              <g onClick={() => setSelectedNodeId('wrangle')} style={{ cursor: 'pointer' }}>
                <rect
                  x="260"
                  y="62"
                  width="145"
                  height="76"
                  rx="10"
                  fill="#111111"
                  stroke={selectedNodeId === 'wrangle' ? '#fab50d' : '#fab50d'}
                  strokeWidth="2"
                  filter="url(#fullWireGlow)"
                />
                <rect x="260" y="62" width="145" height="16" rx="5" fill="#1f1807" />
                <text x="332" y="74" fill="#fab50d" fontSize="9.5" fontWeight="800" textAnchor="middle" letterSpacing="0.4" fontFamily="var(--font-mono)">
                  SOP // ATTRIBUTE WRANGLE
                </text>
                <circle cx="260" cy={hasTwoInputs ? 85 : 100} r="4" fill="#fab50d" />
                {hasTwoInputs && <circle cx="260" cy="115" r="4" fill="#fab50d" opacity="0.8" />}

                <text x="332" y="98" fill="#ffffff" fontSize="12" fontWeight="800" textAnchor="middle" fontFamily="var(--font-sans)">
                  {nodeType}
                </text>
                <text x="332" y="118" fill="#888888" fontSize="10" textAnchor="middle" fontFamily="var(--font-mono)">
                  Run Over: {runOver}
                </text>
                <circle cx="405" cy={hasTwoOutputs ? 85 : 100} r="4" fill="#fab50d" />
                {hasTwoOutputs && <circle cx="405" cy="115" r="4" fill="#fab50d" opacity="0.8" />}
              </g>

              {/* OUTPUT NODES */}
              {hasTwoOutputs ? (
                <>
                  <g onClick={() => setSelectedNodeId('output0')} style={{ cursor: 'pointer' }}>
                    <rect x="485" y="40" width="140" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'output0' ? '#fab50d' : '#374151'} strokeWidth={selectedNodeId === 'output0' ? '2' : '1'} />
                    <rect x="485" y="40" width="140" height="10" rx="4" fill="#181818" />
                    <circle cx="485" cy="60" r="4" fill="#fab50d" />
                    <text x="555" y="65" fill="#e5e7eb" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                      {outputs[0]}
                    </text>
                  </g>
                  <g onClick={() => setSelectedNodeId('output1')} style={{ cursor: 'pointer' }}>
                    <rect x="485" y="125" width="140" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'output1' ? '#22c55e' : '#1e3a24'} strokeWidth={selectedNodeId === 'output1' ? '2' : '1.2'} />
                    <rect x="485" y="125" width="140" height="10" rx="4" fill="#0e2316" />
                    <circle cx="485" cy="145" r="4" fill="#22c55e" />
                    <text x="555" y="150" fill="#4ade80" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                      {outputs[1]}
                    </text>
                    <circle cx="616" cy="133" r="3.5" fill="#3b82f6" />
                  </g>
                </>
              ) : (
                <g onClick={() => setSelectedNodeId('output0')} style={{ cursor: 'pointer' }}>
                  <rect x="485" y="80" width="140" height="40" rx="8" fill="#0d0d0d" stroke={selectedNodeId === 'output0' ? '#22c55e' : '#1e3a24'} strokeWidth={selectedNodeId === 'output0' ? '2' : '1.2'} />
                  <rect x="485" y="80" width="140" height="10" rx="4" fill="#0e2316" />
                  <circle cx="485" cy="100" r="4" fill="#22c55e" />
                  <text x="555" y="105" fill="#4ade80" fontSize="11" fontWeight="700" textAnchor="middle" fontFamily="var(--font-sans)">
                    {outputs[0]}
                  </text>
                  <circle cx="616" cy="88" r="3.5" fill="#3b82f6" />
                </g>
              )}
            </svg>
          </div>

          {/* Footnote banner */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 10,
              backgroundColor: '#0c0c0c',
              border: '1px solid rgba(250, 181, 13, 0.2)',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 11,
              color: '#d1d5db',
              position: 'relative',
              zIndex: 10,
            }}
          >
            <Info style={{ width: 16, height: 16, color: '#fab50d', flexShrink: 0 }} />
            <span>{snippet.instructions || 'Wire upstream nodes into Wrangle input ports. Terminal node flagged for display/render.'}</span>
          </div>
        </div>

        {/* Right Inspector Sidebar */}
        <div
          style={{
            backgroundColor: '#070707',
            border: '1px solid rgba(250, 181, 13, 0.22)',
            borderRadius: 14,
            padding: 18,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            overflow: 'hidden',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingBottom: 12, borderBottom: '1px solid #1a1a1a', marginBottom: 14 }}>
              <Cpu style={{ width: 16, height: 16, color: '#fab50d' }} />
              <span style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>Node Inspector</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <span style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Selected Node</span>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#fab50d', marginTop: 2 }}>
                  {selectedNodeId.startsWith('input') ? (inputs[selectedNodeId === 'input1' ? 1 : 0] || 'Upstream Source') : selectedNodeId.startsWith('output') ? (outputs[selectedNodeId === 'output1' ? 1 : 0] || 'Downstream') : nodeType}
                </p>
              </div>

              <div>
                <span style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Execution Context</span>
                <p style={{ fontSize: 12, color: '#eee', marginTop: 2 }}>
                  {snippet.context || 'SOPs'} / {runOver}
                </p>
              </div>

              <div>
                <span style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Inputs Connected</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                  {inputs.map((inp, idx) => (
                    <div key={idx} style={{ fontSize: 11, color: '#fab50d', fontFamily: 'var(--font-mono)', background: '#111', padding: '3px 8px', borderRadius: 4 }}>
                      Input {idx}: {inp}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>Outputs Connected</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
                  {outputs.map((out, idx) => (
                    <div key={idx} style={{ fontSize: 11, color: '#4ade80', fontFamily: 'var(--font-mono)', background: '#111', padding: '3px 8px', borderRadius: 4 }}>
                      Output: {out}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div style={{ paddingTop: 14, borderTop: '1px solid #181818' }}>
            <span style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', fontFamily: 'var(--font-mono)' }}>VEX Snippet Core</span>
            <div
              style={{
                marginTop: 6,
                maxHeight: 120,
                overflowY: 'auto',
                backgroundColor: '#000',
                padding: 10,
                borderRadius: 8,
                fontSize: 11,
                fontFamily: 'var(--font-mono)',
                lineHeight: 1.5,
                border: '1px solid #1a1a1a',
              }}
              dangerouslySetInnerHTML={{ __html: highlightVex(snippet.code.slice(0, 220) + (snippet.code.length > 220 ? '\n// ...' : '')) }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
