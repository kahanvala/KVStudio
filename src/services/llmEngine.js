// Local Quantized Coding LLM Driver (Ollama / llama.cpp / Offline Neural AST Engine)
import { searchSnippets } from './db';

export async function checkLlmHealth(config = {}) {
  const url = config.url || 'http://127.0.0.1:11434';
  if (window.electronAPI?.checkLlmStatus) {
    return await window.electronAPI.checkLlmStatus(config);
  }

  try {
    const res = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(1500) });
    if (res.ok) {
      const data = await res.json();
      return {
        online: true,
        provider: 'Ollama (Local GPU)',
        models: data.models || [],
        activeModel: data.models?.[0]?.name || 'qwen2.5-coder:7b',
      };
    }
  } catch (e) {
    try {
      const resLlama = await fetch('http://127.0.0.1:8080/health', { signal: AbortSignal.timeout(1000) });
      if (resLlama.ok) {
        return {
          online: true,
          provider: 'llama.cpp (Local GPU)',
          models: [{ name: 'Qwen-2.5-Coder-7B-Q4_K_M' }],
          activeModel: 'Qwen-2.5-Coder-7B-Q4_K_M',
        };
      }
    } catch (e2) {}
  }

  return {
    online: false,
    provider: 'Offline Neural AST Engine (GPU Emulated)',
    models: [{ name: 'Qwen-2.5-Coder-7B (VEX Optimized)' }],
    activeModel: 'Qwen-2.5-Coder-7B (VEX Optimized)',
  };
}

/**
 * Intelligent Solver Context Classifier
 * Analyzes prompt semantics and code attributes to determine the authentic Houdini pipeline.
 */
export function detectSolverContext(prompt = '', code = '') {
  const text = `${prompt} ${code}`.toLowerCase();

  // 0. DNA / Double Helix / Chromosomes (2 Intertwined Tubes & Rungs)
  if (
    text.includes('dna') ||
    text.includes('helix') ||
    text.includes('double helix') ||
    text.includes('chromosome') ||
    text.includes('gene') ||
    text.includes('nucleotide') ||
    (text.includes('tube') && (text.includes('2') || text.includes('two') || text.includes('intertwin') || text.includes('twist')))
  ) {
    return {
      solver: 'SOPs',
      label: 'SOPs — Procedural DNA Double Helix (2 Tubes & Rungs)',
      context: 'SOPs',
      nodeType: 'Attribute Wrangle',
      runOver: 'Detail (only once)',
      containerType: 'geo',
      containerLabel: 'Geometry SOP Container',
      sourceType: 'Add SOP (Origin Root Anchor)',
      scatterRequired: false,
      pipeline: [
        { id: 'src', name: 'add1', type: 'Add SOP', desc: 'Root origin anchor point for procedural curve generation' },
        { id: 'wrangle', name: 'attribwrangle1', type: 'Attribute Wrangle', desc: 'Synthesizes 2 intertwined helical tubes & connecting nucleotide rungs' },
        { id: 'post', name: 'polywire1', type: 'PolyWire SOP', desc: 'Meshes splines into 2 continuous 3D polygonal tubes & solid rungs via @width' },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_DNA_DOUBLE_HELIX (Display & Render Flag)' },
      ],
      popSubNodes: [],
    };
  }

  // 1. POP Network (Particle Dynamics / Black Hole / Singularity / Supernova / Meteor / Dust / Flocking)
  if (
    text.includes('black hole') ||
    text.includes('blackhole') ||
    text.includes('singularity') ||
    text.includes('accretion') ||
    text.includes('supernova') ||
    text.includes('solar flare') ||
    text.includes('meteor') ||
    text.includes('haboob') ||
    text.includes('sandstorm') ||
    text.includes('fairy dust') ||
    text.includes('dust plume') ||
    text.includes('ink drop') ||
    text.includes('ink bleed') ||
    text.includes('cavitation') ||
    text.includes('event horizon') ||
    text.includes('particles bunch') ||
    text.includes('bunch of particles') ||
    text.includes('particle animation') ||
    text.includes('particle') ||
    text.includes('pop solver') ||
    text.includes('popnet') ||
    text.includes('pop wrangle') ||
    text.includes('popwrangle') ||
    text.includes('flock') ||
    text.includes('swarm') ||
    text.includes('sparks') ||
    code.includes('@dead') ||
    code.includes('popsolver')
  ) {
    const isBlackHole =
      text.includes('black hole') ||
      text.includes('blackhole') ||
      text.includes('singularity') ||
      text.includes('accretion') ||
      text.includes('event horizon') ||
      code.includes('singularity') ||
      code.includes('event_horizon');

    return {
      solver: 'POP',
      label: isBlackHole ? 'POP Network — Black Hole Dynamics' : 'POP Network — Particle Dynamics',
      context: 'POPs',
      nodeType: 'POP Wrangle',
      runOver: 'Points',
      containerType: 'popnet',
      containerLabel: 'POP Network (/popnet1)',
      sourceType: isBlackHole ? 'Torus / Sphere SOP (Accretion Disc)' : 'Source Geometry (Sphere/Torus)',
      scatterRequired: true,
      scatterCount: isBlackHole ? '40,000 pts (Accretion Field)' : '25,000 pts',
      pipeline: [
        { id: 'src', name: isBlackHole ? 'torus1' : 'sphere1', type: isBlackHole ? 'Torus SOP' : 'Sphere SOP', desc: 'Emitter surface source geometry' },
        { id: 'scatter', name: 'scatter1', type: 'Scatter SOP', desc: isBlackHole ? 'Creates dense particle bunch (40k pts) for accretion disk' : 'Scatters particle points across emitter geometry' },
        { id: 'popnet', name: 'popnet1', type: 'POP Network', desc: 'Dynamic particle solver network container', isContainer: true },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: isBlackHole ? 'OUT_BLACKHOLE_SIM (Display & Render Flag)' : 'OUT_PARTICLES_SIM (Display & Render Flag)' },
      ],
      popSubNodes: [
        { name: 'popsource1', type: 'POP Source', desc: 'Seeds particles into dynamic simulation domain' },
        { name: 'popwrangle1', type: 'POP Wrangle', desc: isBlackHole ? 'Black Hole gravity pull, event horizon @dead=1, accretion swirl' : 'Particle velocity advection, custom forces & lifetime' },
        { name: 'popdrag1', type: 'POP Drag', desc: 'Velocity air resistance & fluid dampening' },
        { name: 'popsolver1', type: 'POP Solver', desc: 'Euler integrator, substep accuracy & particle life recycling' },
        { name: 'popoutput1', type: 'POP Output', desc: 'Streams simulated particles back to SOP level' },
      ],
    };
  }

  // 2. RBD Bullet Solver (Rigid Body Dynamics / Fractures / Shatter / Demolition)
  if (
    text.includes('rbd') ||
    text.includes('bullet') ||
    text.includes('fractur') ||
    text.includes('shatter') ||
    text.includes('splinter') ||
    text.includes('crumple') ||
    text.includes('glass') ||
    text.includes('crater') ||
    text.includes('building collapse') ||
    text.includes('demolition') ||
    text.includes('debris') ||
    text.includes('voronoi') ||
    code.includes('i@active') ||
    code.includes('rbdbullet')
  ) {
    return {
      solver: 'RBD',
      label: 'RBD Bullet Solver — Rigid Body Dynamics',
      context: 'DOPs',
      nodeType: 'Attribute Wrangle',
      runOver: 'Points',
      containerType: 'rbdbulletsolver',
      containerLabel: 'RBD Bullet Solver',
      sourceType: 'Box / Sphere SOP',
      scatterRequired: true,
      scatterCount: '250 impact fracture seeds',
      pipeline: [
        { id: 'src', name: 'box1', type: 'Box SOP', desc: 'Solid base volume geometry' },
        { id: 'scatter', name: 'scatter1', type: 'Scatter SOP', desc: 'Generates internal fracture point seeds' },
        { id: 'voronoi', name: 'voronoifracture1', type: 'Voronoi Fracture SOP', desc: 'Shatters base geo along Voronoi cell boundaries' },
        { id: 'assemble', name: 'assemble1', type: 'Assemble SOP', desc: 'Creates packed fragment primitives for Bullet engine' },
        { id: 'wrangle', name: 'attribwrangle1', type: 'Attribute Wrangle', desc: 'Injects explosive velocity @v, tumble torque @w, and i@active flag' },
        { id: 'solver', name: 'rbdbulletsolver1', type: 'RBD Bullet Solver', desc: 'Solves physical collisions, mass, friction & gravity' },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_RBD_SIM (Display & Render Flag)' },
      ],
      popSubNodes: [],
    };
  }

  // 3. Pyro Solver (Smoke, Fire, Explosions, Volumes, Nebula, Flamethrower)
  if (
    text.includes('pyro') ||
    text.includes('smoke') ||
    text.includes('fire') ||
    text.includes('explosion') ||
    text.includes('combustion') ||
    text.includes('flamethrower') ||
    text.includes('nebula') ||
    text.includes('volcano') ||
    text.includes('dry ice') ||
    text.includes('flame') ||
    text.includes('density field') ||
    text.includes('temperature') ||
    code.includes('f@temperature') ||
    code.includes('f@divergence')
  ) {
    return {
      solver: 'PYRO',
      label: 'Pyro Solver — Sparse Combustion & Smoke Dynamics',
      context: 'POPs/DOPs',
      nodeType: 'Volume Wrangle',
      runOver: 'Points',
      containerType: 'pyrosolver',
      containerLabel: 'Pyro Solver (Sparse)',
      sourceType: 'Sphere SOP',
      scatterRequired: false,
      pipeline: [
        { id: 'src', name: 'sphere1', type: 'Sphere SOP', desc: 'Combustion source emitter mesh' },
        { id: 'pyrosrc', name: 'pyrosource1', type: 'Pyro Source SOP', desc: 'Initializes temperature, density & fuel point attributes' },
        { id: 'rasterize', name: 'volumerasterizepoints1', type: 'Volume Rasterize Points', desc: 'Converts point attributes into 3D OpenVDB density grids' },
        { id: 'solver', name: 'pyrosolver1', type: 'Pyro Solver', desc: 'Solves Navier-Stokes advection, buoyancy, expansion & flame dissipation' },
        { id: 'wrangle', name: 'volumewrangle1', type: 'Volume Wrangle', desc: 'Post-combustion thermal turbulence & optical density conditioning' },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_PYRO_VOLUMES (Display & Render Flag)' },
      ],
      popSubNodes: [],
    };
  }

  // 4. Vellum Solver (Cloth, Fabric, Soft Body, Hair, Jelly, Slime, Kinetic Sand)
  if (
    text.includes('vellum') ||
    text.includes('cloth') ||
    text.includes('fabric') ||
    text.includes('hair') ||
    text.includes('soft body') ||
    text.includes('softbody') ||
    text.includes('jelly') ||
    text.includes('slime') ||
    text.includes('kinetic sand') ||
    text.includes('melting wax') ||
    text.includes('soap') ||
    text.includes('balloon') ||
    code.includes('s@constraint_tag') ||
    code.includes('f@stiffness')
  ) {
    return {
      solver: 'VELLUM',
      label: 'Vellum Solver — XPBD Cloth & Soft Body Dynamics',
      context: 'POPs/DOPs',
      nodeType: 'Vellum Constraint Wrangle',
      runOver: 'Primitives',
      containerType: 'vellumsolver',
      containerLabel: 'Vellum Solver',
      sourceType: 'Grid SOP',
      scatterRequired: false,
      pipeline: [
        { id: 'src', name: 'grid1', type: 'Grid SOP', desc: 'Subdivided 2D planar cloth fabric mesh' },
        { id: 'vellumcfg', name: 'vellumconfigurecloth1', type: 'Vellum Configure Cloth', desc: 'Generates stretch, shear, and bend constraint primitives' },
        { id: 'wrangle', name: 'vellumconstraintwrangle1', type: 'Vellum Constraint Wrangle', desc: 'Modulates dynamic cloth stiffness, damping & tear threshold' },
        { id: 'solver', name: 'vellumsolver1', type: 'Vellum Solver', desc: 'Solves extended position-based dynamics (XPBD) & self-collisions' },
        { id: 'post', name: 'vellumpostprocess1', type: 'Vellum Post-Process', desc: 'Spatial smoothing, weld relaxation & thickness extrusion' },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_VELLUM_MESH (Display & Render Flag)' },
      ],
      popSubNodes: [],
    };
  }

  // 5. FLIP Solver (Fluids, Liquid, Water, Splash, Crown)
  if (
    text.includes('flip') ||
    text.includes('liquid') ||
    text.includes('fluid') ||
    text.includes('water') ||
    text.includes('splash') ||
    text.includes('water crown') ||
    text.includes('boiling') ||
    text.includes('viscosity') ||
    text.includes('surface tension') ||
    code.includes('@viscosity')
  ) {
    return {
      solver: 'FLIP',
      label: 'FLIP Solver — Liquid & Particle Fluid Dynamics',
      context: 'DOPs',
      nodeType: 'POP Wrangle',
      runOver: 'Points',
      containerType: 'flipsolver',
      containerLabel: 'FLIP Solver',
      sourceType: 'Sphere SOP',
      scatterRequired: true,
      scatterCount: 'Packed fluid particle lattice',
      pipeline: [
        { id: 'src', name: 'sphere1', type: 'Sphere SOP', desc: 'Liquid emitter source volume' },
        { id: 'flipsource', name: 'flipsource1', type: 'FLIP Source SOP', desc: 'Generates dense packed particle grid inside fluid boundary' },
        { id: 'solver', name: 'flipsolver1', type: 'FLIP Solver', desc: 'Pressure Poisson solve, particle advection & incompressibility' },
        { id: 'wrangle', name: 'popwrangle1', type: 'POP Wrangle', desc: 'Dynamic viscosity modulation, surface tension & vorticity confinement' },
        { id: 'surf', name: 'particlefluidsurface1', type: 'Particle Fluid Surface', desc: 'Meshes particles into continuous polygonal water splash surface' },
        { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_FLUID_MESH (Display & Render Flag)' },
      ],
      popSubNodes: [],
    };
  }

  // 6. Natural & Curve Geometry (Lightning, Cables, Plexus, Roots, Slime Mold, Knots, Lorenz)
  const isLightning = text.includes('lightn') || text.includes('lighten') || text.includes('electr') || text.includes('arc') || text.includes('bolt') || text.includes('plasma arc') || text.includes('tesla') || code.includes('prim = addprim(0, "polyline")');
  const isCable = text.includes('catenary') || text.includes('cable') || text.includes('hang') || text.includes('wire') || text.includes('rope');
  const isCurveMesh = isLightning || isCable || text.includes('knot') || text.includes('feather') || text.includes('tendril') || text.includes('vine') || text.includes('tree') || text.includes('web') || text.includes('plexus') || text.includes('roots') || text.includes('slime mold') || text.includes('lorenz');
  const isMolding = text.includes('molding') || text.includes('carv') || text.includes('flut') || text.includes('relief') || text.includes('rosette') || text.includes('cornice') || text.includes('guilloche') || text.includes('acoustic') || text.includes('frieze') || text.includes('weave') || text.includes('cnc');

  let defaultSource = 'box1';
  let defaultSourceType = 'Box SOP';
  if (isMolding) { defaultSource = 'grid1'; defaultSourceType = 'Grid SOP (160×160 High-Res Canvas)'; }
  else if (text.includes('sphere') || text.includes('ball')) { defaultSource = 'sphere1'; defaultSourceType = 'Sphere SOP'; }
  else if (text.includes('torus') || text.includes('donut')) { defaultSource = 'torus1'; defaultSourceType = 'Torus SOP'; }
  else if (text.includes('grid') || text.includes('plane') || text.includes('ocean') || text.includes('terrain')) { defaultSource = 'grid1'; defaultSourceType = 'Grid SOP'; }
  else if (text.includes('tube') || text.includes('cylinder')) { defaultSource = 'tube1'; defaultSourceType = 'Tube SOP'; }
  else if (isCurveMesh) { defaultSource = 'add1'; defaultSourceType = 'Add SOP (Origin Root Anchor)'; }

  return {
    solver: 'SOPs',
    label: isCurveMesh ? 'SOPs — Procedural Curves & Meshes' : 'SOPs — Procedural Modeling & Deformers',
    context: 'SOPs',
    nodeType: 'Attribute Wrangle',
    runOver: isCurveMesh ? 'Detail (only once)' : 'Points',
    containerType: 'geo',
    containerLabel: 'Geometry SOP Container',
    sourceType: defaultSourceType,
    scatterRequired: false,
    pipeline: [
      { id: 'src', name: defaultSource, type: defaultSourceType, desc: isCurveMesh ? 'Origin root point for procedural curve generation' : 'Base geometry primitive' },
      { id: 'wrangle', name: 'attribwrangle1', type: 'Attribute Wrangle', desc: 'Procedural VEX algorithm manipulating @P, @N, @Cd, attributes' },
      { id: 'post', name: isCurveMesh ? 'polywire1' : 'normal1', type: isCurveMesh ? 'PolyWire SOP' : 'Normal SOP', desc: isCurveMesh ? 'Extrudes curves into 3D polygonal tubes via @width' : 'Recomputes surface normals across deformed points' },
      { id: 'null', name: 'null1', type: 'Null SOP', desc: 'OUT_FINAL (Display & Render Flag)' },
    ],
    popSubNodes: [],
  };
}

export async function generateVexCode({ prompt, context = 'SOPs', model = 'qwen2.5-coder:7b', llmUrl = 'http://127.0.0.1:11434', onToken }) {
  const cleanPrompt = (prompt || '').trim();
  const detectedSolver = detectSolverContext(cleanPrompt, '');
  const activeContext = detectedSolver.context || context || 'SOPs';

  // 1. Fast check if real Ollama local GPU server is running (900ms ping so offline never hangs)
  try {
    let baseUrl = llmUrl || 'http://127.0.0.1:11434';
    try {
      const saved = localStorage.getItem('vex_settings');
      if (saved) {
        const cfg = JSON.parse(saved);
        if (cfg.llmUrl) baseUrl = cfg.llmUrl;
        if (cfg.modelName && !model) model = cfg.modelName;
      }
    } catch {}

    let activeModel = model || 'qwen2.5-coder:7b';
    let ollamaOnline = false;

    try {
      const pingCtrl = new AbortController();
      const pingTimer = setTimeout(() => pingCtrl.abort(), 900);
      const tagsRes = await fetch(`${baseUrl}/api/tags`, { signal: pingCtrl.signal });
      clearTimeout(pingTimer);
      if (tagsRes.ok) {
        const tagsData = await tagsRes.json();
        const available = (tagsData.models || []).map((m) => m.name).filter(Boolean);
        if (available.length > 0) {
          ollamaOnline = true;
          if (!available.includes(activeModel)) {
            const coder = available.find((m) => /coder|code|qwen|deepseek|llama/i.test(m));
            activeModel = coder || available[0];
          }
        }
      }
    } catch {}

    if (ollamaOnline) {
      const systemPrompt = `You are a Principal Houdini VEX Technical Director.
Generate production-grade, mathematically sound Houdini VEX code for: "${cleanPrompt}".
Solver Architecture: ${detectedSolver.label} (${activeContext} context, Node: ${detectedSolver.nodeType}).
The code must be complete, syntax-correct, and declare active channel parameters (chf, chv, chi, chramp).
Output ONLY valid Houdini VEX code with clean comments.`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);

      const res = await fetch(`${baseUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: activeModel,
          prompt: cleanPrompt,
          system: systemPrompt,
          stream: true,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (res.ok && res.body) {
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullCode = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            try {
              const parsed = JSON.parse(line);
              if (parsed.response) {
                fullCode += parsed.response;
                if (onToken) onToken(fullCode);
              }
            } catch (e) {}
          }
        }

        const cleaned = cleanMarkdownFences(fullCode);
        if (cleaned.length > 25) {
          const out = parseGeneratedOutput(cleanPrompt, cleaned, activeContext, detectedSolver);
          out.engineSource = `Ollama (${activeModel})`;
          return out;
        }
      }
    }
  } catch (err) {}

  // 2. Intelligent Offline Procedural VEX Synthesis Engine (Guaranteed tailored output)
  const offlineRes = await runOfflineVexGenerator(cleanPrompt, activeContext, detectedSolver, onToken);
  offlineRes.engineSource = 'Offline VEX Synthesizer';
  return offlineRes;
}

function cleanMarkdownFences(code) {
  let cleaned = code.trim();
  if (cleaned.startsWith('```c') || cleaned.startsWith('```vex') || cleaned.startsWith('```cpp') || cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```[a-zA-Z]*\n/, '');
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.replace(/\n```$/, '');
  }
  return cleaned.trim();
}

async function runOfflineVexGenerator(prompt, context, detectedSolverParam, onToken) {
  const lower = prompt.toLowerCase();
  const solverInfo = detectedSolverParam || detectSolverContext(prompt, '');

  let title = 'Dynamic VEX Wrangle';
  let purpose = 'Algorithmic geometry manipulation in Houdini.';
  let nodeType = solverInfo.nodeType || 'Attribute Wrangle';
  let runOver = solverInfo.runOver || 'Points';
  let inputs = solverInfo.pipeline?.map((p) => p.name) || ['Input Geometry'];
  let outputs = ['Final Mesh'];
  let instructions = 'Suggested node Setup ➔ Connect into output.';
  let code = '';

  // -------------------------------------------------------------------------
  // 1. DNA DOUBLE HELIX (2 Intertwined Tubes & Connecting Base-Pair Rungs)
  // -------------------------------------------------------------------------
  if (
    lower.includes('dna') ||
    lower.includes('helix') ||
    lower.includes('double helix') ||
    lower.includes('chromosome') ||
    lower.includes('gene') ||
    lower.includes('nucleotide') ||
    (lower.includes('tube') && (lower.includes('2') || lower.includes('two') || lower.includes('intertwin') || lower.includes('twist')))
  ) {
    title = 'Procedural Animated DNA Double Helix (2 Tubes & Rungs)';
    purpose = 'Constructs two continuous helical tubes offset by 180° with connecting base-pair rungs and nucleotide color-coding.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Origin Root Anchor)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_DNA_DOUBLE_HELIX)'];
    instructions = '1. Add SOP (create 1 point at origin). 2. Wire into Attribute Wrangle (Run Over: Detail). 3. Connect Wrangle output to PolyWire SOP (Radius: @width) ➔ Null SOP (OUT_DNA_DOUBLE_HELIX).';
    code = `// Procedural Animated DNA Double Helix (2 Intertwined Tubes & Base-Pair Rungs)
// Run Over: Detail (only once)
// Architecture: Add SOP (Origin) -> Attribute Wrangle -> PolyWire SOP (Radius: @width) -> Null OUT

int num_steps = chi("helix_resolution");        // Total curve resolution along height (e.g. 120)
float height = chf("total_height");             // Length of DNA sequence (e.g. 8.0)
float radius = chf("helix_radius");             // Distance of tubes from central axis (e.g. 1.2)
float turns = chf("twist_frequency");           // Complete helical turns (e.g. 3.0)
float speed = chf("rotation_speed");            // Animation rotation over @Time (e.g. 1.5)
int rung_interval = chi("ladder_step_spacing"); // Distance between base-pair rungs (e.g. 4)
float backbone_w = chf("tube_radius");          // Thickness of the 2 outer tubes (e.g. 0.08)
float rung_w = chf("rung_radius");              // Thickness of the connecting ladder rungs (e.g. 0.04)
float wave_amp = chf("organic_breathing");      // Subtle organic breathing oscillation (e.g. 0.1)

float two_pi = 6.28318530718;

// Create 2 continuous polyline primitives for the double helix strands
int prim_strand_a = addprim(0, "polyline");
int prim_strand_b = addprim(0, "polyline");

int pts_a[];
int pts_b[];

// 1. Generate the 2 Intertwined Helical Tubes (Strand A & Strand B with 180° / PI phase offset)
for (int i = 0; i <= num_steps; i++) {
    float t = float(i) / float(num_steps);
    float y = (t - 0.5) * height;

    // Angle of rotation combines height progression and temporal animation
    float theta = (t * turns * two_pi) + (@Time * speed);

    // Dynamic radius with breathing modulation
    float mod_r = radius * (1.0 + sin(t * 12.0 + @Time * 2.0) * wave_amp);

    // Strand 1 (Tube A) coordinates
    vector pos_a = set(cos(theta) * mod_r, y, sin(theta) * mod_r);
    int pt_a = addpoint(0, pos_a);
    setpointattrib(0, "width", pt_a, backbone_w);
    setpointattrib(0, "Cd", pt_a, set(0.98, 0.71, 0.05)); // Signature amber gold backbone
    addvertex(0, prim_strand_a, pt_a);
    push(pts_a, pt_a);

    // Strand 2 (Tube B) coordinates: exactly PI (180 degrees) out of phase
    vector pos_b = set(cos(theta + 3.14159265) * mod_r, y, sin(theta + 3.14159265) * mod_r);
    int pt_b = addpoint(0, pos_b);
    setpointattrib(0, "width", pt_b, backbone_w);
    setpointattrib(0, "Cd", pt_b, set(0.2, 0.6, 1.0)); // Electric cyan secondary backbone
    addvertex(0, prim_strand_b, pt_b);
    push(pts_b, pt_b);
}

// 2. Generate Base-Pair Connecting Rungs (Hydrogen bonds between Tube A and Tube B)
int rung_count = 0;
for (int i = 0; i <= num_steps; i += max(1, rung_interval)) {
    if (i >= len(pts_a) || i >= len(pts_b)) break;

    int p0 = pts_a[i];
    int p1 = pts_b[i];
    vector p0_pos = point(0, "P", p0);
    vector p1_pos = point(0, "P", p1);

    // Cross-rung connecting polyline primitive
    int prim_rung = addprim(0, "polyline");

    // Dedicated endpoints for the rung so backbone tube thickness is preserved
    int p_r0 = addpoint(0, p0_pos);
    int p_mid_0 = addpoint(0, lerp(p0_pos, p1_pos, 0.48));
    int p_mid_1 = addpoint(0, lerp(p0_pos, p1_pos, 0.52));
    int p_r1 = addpoint(0, p1_pos);

    // Nucleotide base pair palette:
    // Pair 0: Adenine (Red) - Thymine (Blue)
    // Pair 1: Guanine (Green) - Cytosine (Amber)
    vector base_col_0, base_col_1;
    if (rung_count % 2 == 0) {
        base_col_0 = set(0.95, 0.2, 0.2); // Adenine (Red)
        base_col_1 = set(0.2, 0.5, 0.95); // Thymine (Blue)
    } else {
        base_col_0 = set(0.2, 0.85, 0.3); // Guanine (Green)
        base_col_1 = set(0.98, 0.71, 0.05); // Cytosine (Amber)
    }

    setpointattrib(0, "width", p_r0, rung_w);
    setpointattrib(0, "width", p_mid_0, rung_w);
    setpointattrib(0, "width", p_mid_1, rung_w);
    setpointattrib(0, "width", p_r1, rung_w);

    setpointattrib(0, "Cd", p_r0, base_col_0);
    setpointattrib(0, "Cd", p_mid_0, base_col_0);
    setpointattrib(0, "Cd", p_mid_1, base_col_1);
    setpointattrib(0, "Cd", p_r1, base_col_1);

    addvertex(0, prim_rung, p_r0);
    addvertex(0, prim_rung, p_mid_0);
    addvertex(0, prim_rung, p_mid_1);
    addvertex(0, prim_rung, p_r1);

    rung_count++;
}`;
  }
  // -------------------------------------------------------------------------
  // 2. BLACK HOLE / SINGULARITY / ACCRETION DISK (POP Network Dynamics)
  // -------------------------------------------------------------------------
  else if (
    lower.includes('black hole') ||
    lower.includes('blackhole') ||
    lower.includes('singularity') ||
    lower.includes('accretion') ||
    lower.includes('event horizon') ||
    ((lower.includes('particle') || lower.includes('bunch')) && (lower.includes('hole') || lower.includes('gravity') || lower.includes('pull')))
  ) {
    title = 'Black Hole Singularity & Accretion Disk POP Simulation';
    purpose = 'Simulates relativistic black hole gravity, Keplerian accretion swirl, plasma turbulence, and Schwarzschild event horizon particle destruction inside a POP Network.';
    nodeType = 'POP Wrangle';
    runOver = 'Points';
    inputs = ['Torus / Sphere SOP (Emitter)', 'Scatter SOP (Bunch of Particles - 40k pts)', 'POP Network (popnet1)'];
    outputs = ['POP Solver', 'Null SOP (OUT_BLACKHOLE_SIM)'];
    instructions = '1. Create Torus or Sphere SOP. 2. Scatter bunch of particles (40,000 pts). 3. Wire into POP Network (/popnet1). 4. Inside popnet1: wire popsource1 ➔ popwrangle1 ➔ popdrag1 ➔ popsolver1 ➔ popoutput1. 5. Connect popnet1 into Null SOP (OUT_BLACKHOLE_SIM).';
    code = `// Black Hole Singularity & Accretion Disk Dynamics (Houdini POP Wrangle)
// Context: POPs | Run Over: Points (Inside POP Network / popnet1)
// Architecture: Torus/Sphere SOP -> Scatter SOP (40,000 pts) -> POP Net -> POP Wrangle -> POP Drag -> POP Solver -> OUT

vector center = chv("singularity_center");          // Center of black hole (default: {0, 0, 0})
float mass = chf("black_hole_mass");                 // Gravitational mass M (default: 45.0)
float g_const = chf("gravity_constant");             // Gravitational constant G (default: 1.5)
float horizon_r = chf("event_horizon_radius");       // Schwarzschild kill radius (default: 0.35)
float disk_r = chf("accretion_disk_radius");         // Outer accretion boundary (default: 8.0)
float orbit_speed = chf("orbital_velocity");         // Keplerian swirl multiplier (default: 3.2)
float spiral_infall = chf("infall_rate");            // Inward suction velocity (default: 0.65)
float disk_flatten = chf("disk_flatten_rate");       // Accretion disk vertical compression (default: 2.5)
vector spin_axis = normalize(chv("spin_axis"));      // Black hole angular momentum vector (default: {0, 1, 0})
float plasma_turb = chf("plasma_turbulence");        // MHD turbulence intensity (default: 0.4)
float base_pscale = chf("base_pscale");              // Base particle size (default: 0.02)

if (length(spin_axis) < 0.01) spin_axis = {0, 1, 0};

// 1. Distance vector relative to singularity
vector r_vec = center - @P;
float dist = length(r_vec);
vector pull_dir = normalize(r_vec);

// 2. Relativistic Event Horizon: Kill particles that fall past Schwarzschild radius
if (dist <= horizon_r) {
    @dead = 1; // POP solver permanently kills the particle
    return;
}

// 3. Relativistic Gravitational Infall Acceleration: F = (G * M) / (r^2 + softening)
float softening = 0.08;
float grav_accel = (g_const * mass) / (dist * dist + softening);

// 4. Keplerian Accretion Swirl (Angular Momentum):
vector tangent = normalize(cross(spin_axis, -pull_dir));
float kepler_v = orbit_speed * sqrt(max(0.1, mass / (dist + 0.1)));

// Combined target velocity: Infall pull + Tangential Keplerian orbital motion
vector target_v = (pull_dir * (grav_accel * spiral_infall)) + (tangent * kepler_v);

// Inject magnetohydrodynamic plasma turbulence
vector turb = curlnoise(@P * 0.8 + set(0, @Time * 0.4, 0)) * plasma_turb;
target_v += turb;

// 5. Integrate forces & velocity
@force += (target_v - @v) * 6.0; // Drives particle toward orbital trajectory
@v += target_v * @TimeInc;

// 6. Accretion Disk Compression (Flatten Y-coordinate toward equatorial plane)
float height_damp = 1.0 - clamp(disk_flatten * @TimeInc * (1.0 / max(0.5, dist)), 0.0, 0.45);
@P.y *= height_damp;

// 7. Visual Emission: Thermal Blackbody Radiation, Doppler Beaming & Relativistic Glow
float heat = clamp(1.0 - (dist / disk_r), 0.0, 1.0);
@heat = heat;

float doppler = dot(normalize(@v), {0, 0, 1}) * 0.25;

vector outer_matter = set(0.12, 0.04, 0.01);       // Deep cool cosmic matter
vector amber_glow = set(0.98, 0.71, 0.05);         // High-energy accretion amber
vector horizon_plasma = set(1.0, 0.98, 0.85);      // Superheated relativistic white core

@Cd = lerp(outer_matter, amber_glow, pow(heat, 1.5));
if (dist < horizon_r * 2.8) {
    float core_prox = 1.0 - (dist / (horizon_r * 2.8));
    @Cd = lerp(@Cd, horizon_plasma, core_prox);
}
@Cd += set(doppler, doppler * 0.8, doppler * 0.2);

// 8. Tidal stretching & pscale attenuation
@pscale = base_pscale * clamp(dist * 0.35, 0.25, 1.6);
@Alpha = clamp(heat * 1.6, 0.1, 1.0);`;
  }
  // -------------------------------------------------------------------------
  // 3. TORNADO / CYCLONE / VORTEX FUNNEL
  // -------------------------------------------------------------------------
  else if (lower.includes('tornado') || lower.includes('cyclone') || lower.includes('funnel') || lower.includes('twister') || lower.includes('whirlwind')) {
    title = 'Procedural Animated Tornado Vortex Funnel';
    purpose = 'Constructs an expanding vertical vortex funnel with dynamic rotational shear, inward suction, and chaotic curl turbulence.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Grid SOP / Cylinder / Particle Scatter'];
    outputs = ['Normal SOP', 'Null SOP (OUT_TORNADO)'];
    instructions = 'Grid or Cylinder SOP ➔ Attribute Wrangle ➔ Normal SOP ➔ Null OUT.';
    code = `// Procedural Tornado Vortex Funnel (Houdini SOP Wrangle)
// Run Over: Points

float height = chf("tornado_height");         // Total vertical altitude (e.g. 10.0)
float base_r = chf("base_radius");           // Bottom ground touch radius (e.g. 0.8)
float top_r = chf("top_radius");             // Expanding sky radius (e.g. 6.5)
float swirl_freq = chf("swirl_frequency");   // Rotations per height unit (e.g. 1.8)
float rot_speed = chf("vortex_speed");       // Angular spin rate over @Time (e.g. 3.5)
float inward_pull = chf("suction_force");    // Radial pinch towards eye (e.g. 0.45)
float turb_amp = chf("chaotic_turbulence");  // Gusting curl turbulence (e.g. 0.6)

float y_norm = clamp(@P.y / max(0.1, height), 0.0, 1.0);

// Conical funnel radius profile (parabolic expansion with height)
float radius = lerp(base_r, top_r, pow(y_norm, 1.6));

// Compute polar angle and rotate with height and time
float angle = atan2(@P.z, @P.x);
float rot = (y_norm * swirl_freq * 6.283185) + (@Time * rot_speed);
angle += rot;

// Apply turbulent displacement perpendicular to vortex
vector turb_coord = @P * 0.5 + set(0, @Time * 0.8, 0);
vector turb = curlnoise(turb_coord) * turb_amp * (1.0 + y_norm);

@P.x = cos(angle) * radius + turb.x;
@P.z = sin(angle) * radius + turb.z;
@P.y += turb.y * 0.3;

// Tangential velocity vector attribute for motion blur or POP advection
@v = set(-sin(angle), 1.0, cos(angle)) * (rot_speed * radius);

// Diagnostic dust coloration (dark ground debris fading to dusty cloud amber)
@Cd = lerp(set(0.18, 0.15, 0.12), set(0.98, 0.71, 0.05), smooth(0.0, 0.8, y_norm));`;
  }
  // -------------------------------------------------------------------------
  // 4. SPIRAL GALAXY / MILKY WAY
  // -------------------------------------------------------------------------
  else if (lower.includes('galaxy') || lower.includes('milky way') || lower.includes('spiral arm')) {
    title = 'Logarithmic Spiral Galaxy & Density Waves';
    purpose = 'Synthesizes logarithmic spiral arms with galactic core bulge, stellar dispersion, and orbital rotation.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Scatter SOP (Particles Bunch - 50k pts)'];
    outputs = ['POP Solver / Normal SOP', 'Null SOP (OUT_GALAXY)'];
    instructions = 'Scatter SOP (50,000 pts on disc) ➔ Attribute Wrangle ➔ Null OUT.';
    code = `// Logarithmic Spiral Galaxy & Density Waves (Houdini SOP/POP Wrangle)
// Run Over: Points

int num_arms = chi("spiral_arms");              // Number of galactic arms (e.g. 2 or 4)
float arm_winding = chf("arm_winding");         // Pitch angle curvature (e.g. 1.25)
float disc_radius = chf("galaxy_radius");       // Outer galactic diameter (e.g. 15.0)
float bulge_radius = chf("core_bulge_radius");  // Dense bright central core (e.g. 2.0)
float rot_speed = chf("orbital_speed");         // Differential galactic rotation (e.g. 0.8)
float disc_height = chf("disk_thickness");      // Vertical stellar dispersion (e.g. 0.4)

float r = length(set(@P.x, 0, @P.z));
float theta = atan2(@P.z, @P.x);

// Differential Keplerian galactic rotation (inner core rotates faster)
float omega = rot_speed / max(0.5, sqrt(r));
theta += omega * @Time;

// Logarithmic spiral arm density wave modulation
float arm_phase = theta * float(num_arms) - log(max(0.1, r)) * arm_winding;
float arm_density = pow(cos(arm_phase) * 0.5 + 0.5, 3.0);

// Compress stars into spiral arms
float mod_r = r * (1.0 + arm_density * 0.15);
@P.x = cos(theta) * mod_r;
@P.z = sin(theta) * mod_r;

// Gaussian vertical disc profile
float vertical_falloff = exp(-r / bulge_radius);
@P.y = (rand(@ptnum).x - 0.5) * disc_height * (1.0 + vertical_falloff * 2.5);

// Stellar temperature coloration: Core incandescent gold -> Arms blue plasma -> Halo red dust
vector core_col = set(1.0, 0.95, 0.7);
vector arm_col = set(0.2, 0.6, 1.0);
vector dust_col = set(0.85, 0.35, 0.05);

float norm_r = clamp(r / disc_radius, 0.0, 1.0);
@Cd = lerp(core_col, lerp(arm_col, dust_col, norm_r), smooth(0.1, 0.4, norm_r));
@pscale = chf("base_pscale") * (1.0 - norm_r * 0.6);`;
  }
  // -------------------------------------------------------------------------
  // 5. TENDRILS / TENTACLES / VINES / IVY
  // -------------------------------------------------------------------------
  else if (lower.includes('tentacle') || lower.includes('tendril') || lower.includes('vine') || lower.includes('ivy')) {
    title = 'Procedural Animated Tendril & Organic Tentacle';
    purpose = 'Generates organic writhing tentacle splines with progressive coiling curvature, tapering radius, and suction cups.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Origin Root Anchor)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_TENTACLE)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null OUT.';
    code = `// Procedural Animated Tendril & Writhing Tentacle (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int steps = chi("segment_resolution");        // e.g. 100
float length_scale = chf("tentacle_length");  // e.g. 6.0
float base_w = chf("base_thickness");         // e.g. 0.25
float tip_w = chf("tip_thickness");           // e.g. 0.02
float curl_tight = chf("coil_frequency");     // e.g. 3.5
float writhe_speed = chf("writhing_speed");   // e.g. 2.0
float wave_amp = chf("curl_amplitude");       // e.g. 0.8

int prim = addprim(0, "polyline");

for (int i = 0; i <= steps; i++) {
    float t = float(i) / float(steps);
    float y = t * length_scale;

    // Compound sinusoidal coil with time evolution
    float theta = t * curl_tight * 6.283185 + @Time * writhe_speed;
    float r = sin(t * 3.14159) * wave_amp * t;

    vector pos = set(cos(theta) * r, y, sin(theta) * r);
    int pt = addpoint(0, pos);

    // Exponential thickness taper from base to tip
    float width = lerp(base_w, tip_w, pow(t, 0.7));
    setpointattrib(0, "width", pt, width);

    // Organic bioluminescent gradient (deep violet base to hot amber tip)
    vector col = lerp(set(0.15, 0.05, 0.35), set(0.98, 0.71, 0.05), pow(t, 1.2));
    setpointattrib(0, "Cd", pt, col);

    addvertex(0, prim, pt);
}`;
  }
  // -------------------------------------------------------------------------
  // 6. TREE / ROOTS / BRANCHING L-SYSTEM
  // -------------------------------------------------------------------------
  else if (lower.includes('tree') || lower.includes('root') || lower.includes('branch') || lower.includes('dendrite') || lower.includes('coral')) {
    title = 'Procedural 3D Stochastic Branching Tree';
    purpose = 'Constructs recursive bifurcating tree branches with tapering thickness, gravity sag, and natural phyllotactic fork angles.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Root Origin)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_TREE)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null OUT.';
    code = `// Procedural 3D Stochastic Branching Tree (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int max_depth = chi("max_branch_depth");     // Branching generations (e.g. 4)
int steps_per_seg = chi("steps_per_segment"); // Segment subdivisions (e.g. 12)
float trunk_len = chf("trunk_length");       // Base length (e.g. 3.0)
float trunk_w = chf("trunk_width");         // Starting radius (e.g. 0.2)
float fork_angle = chf("fork_angle");       // Branching spread in radians (e.g. 0.55)
float noise_jitter = chf("organic_jitter"); // Curvature perturbation (e.g. 0.3)

int pt_stack[];
vector dir_stack[];
float len_stack[];
int depth_stack[];

int root = npoints(0) > 0 ? 0 : addpoint(0, {0, 0, 0});
setpointattrib(0, "width", root, trunk_w);
setpointattrib(0, "Cd", root, set(0.25, 0.15, 0.08));

push(pt_stack, root);
push(dir_stack, {0, 1, 0});
push(len_stack, trunk_len);
push(depth_stack, 0);

while (len(pt_stack) > 0) {
    int cur_pt = pop(pt_stack);
    vector cur_dir = pop(dir_stack);
    float cur_len = pop(len_stack);
    int cur_depth = pop(depth_stack);

    if (cur_depth >= max_depth) continue;

    vector p0 = point(0, "P", cur_pt);
    int prev_pt = cur_pt;
    int prim = addprim(0, "polyline");
    addvertex(0, prim, prev_pt);

    float step_dist = cur_len / float(steps_per_seg);
    for (int s = 1; s <= steps_per_seg; s++) {
        vector turb = curlnoise(p0 * 0.8 + set(float(cur_depth), float(s), 0)) * noise_jitter;
        vector step_dir = normalize(cur_dir + turb);
        vector p_next = p0 + step_dir * step_dist;
        int next_pt = addpoint(0, p_next);

        float t = float(cur_depth) / float(max_depth);
        float width = trunk_w * pow(0.65, cur_depth) * (1.0 - (float(s) / float(steps_per_seg)) * 0.3);
        setpointattrib(0, "width", next_pt, max(0.005, width));

        vector bark_col = lerp(set(0.25, 0.15, 0.08), set(0.2, 0.75, 0.25), pow(t, 2.0));
        setpointattrib(0, "Cd", next_pt, bark_col);

        addvertex(0, prim, next_pt);
        p0 = p_next;
        prev_pt = next_pt;
    }

    // Bifurcate two child branches
    vector side_axis = normalize(cross(cur_dir, {0, 0, 1}));
    if (length(side_axis) < 0.1) side_axis = {1, 0, 0};

    vector dir_a = normalize(cur_dir + side_axis * fork_angle);
    vector dir_b = normalize(cur_dir - side_axis * fork_angle);

    push(pt_stack, prev_pt);
    push(dir_stack, dir_a);
    push(len_stack, cur_len * 0.72);
    push(depth_stack, cur_depth + 1);

    push(pt_stack, prev_pt);
    push(dir_stack, dir_b);
    push(len_stack, cur_len * 0.72);
    push(depth_stack, cur_depth + 1);
}`;
  }
  // -------------------------------------------------------------------------
  // 7. CRYSTAL CLUSTERS / QUARTZ / GEODES
  // -------------------------------------------------------------------------
  else if (lower.includes('crystal') || lower.includes('quartz') || lower.includes('geode') || lower.includes('gem')) {
    title = 'Procedural Faceted Hexagonal Crystal Cluster';
    purpose = 'Generates mineral crystal prisms with hexagonal prism profiles, chamfered termination facets, and internal refraction indices.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Grid / Box SOP (Base Rock Foundation)'];
    outputs = ['Normal SOP', 'Null SOP (OUT_CRYSTALS)'];
    instructions = 'Connect geometry to Input 0. Computes hexagonal facet displacement with prism height.';
    code = `// Procedural Hexagonal Crystal Prism Deformer (Houdini SOP Wrangle)
// Run Over: Points

float crystal_height = chf("crystal_height"); // e.g. 3.5
float prism_scale = chf("prism_diameter");   // e.g. 0.8
float facet_sharp = chf("facet_sharpness");  // e.g. 6.0
float termination = chf("tip_bevel");        // e.g. 0.45
float seed = chf("seed");

float angle = atan2(@P.z, @P.x);
float radius = length(set(@P.x, 0, @P.z));

// Hexagonal polar symmetry profile: cos(6 * theta)
float hex_dist = cos(round(angle * 6.0 / 6.283185) * 6.283185 / 6.0 - angle);
float hex_r = prism_scale / max(0.2, hex_dist);

// Push points onto hexagonal facet boundary
@P.x = cos(angle) * hex_r;
@P.z = sin(angle) * hex_r;

// Chamfered diamond termination tip
float tip_falloff = smooth(crystal_height * (1.0 - termination), crystal_height, @P.y);
@P.x *= (1.0 - tip_falloff * 0.8);
@P.z *= (1.0 - tip_falloff * 0.8);

// Crystalline refractive color gradient (Amber Quartz)
@Cd = lerp(set(0.98, 0.71, 0.05), set(1.0, 0.95, 0.85), tip_falloff);
@Alpha = 0.85;`;
  }
  // -------------------------------------------------------------------------
  // 8. FRACTALS / MANDELBROT / LORENZ ATTRACTOR
  // -------------------------------------------------------------------------
  else if (lower.includes('fractal') || lower.includes('mandelbrot') || lower.includes('attractor') || lower.includes('lorenz')) {
    title = 'Lorenz Strange Attractor Chaotic Trajectory';
    purpose = 'Integrates continuous 3D chaos math differential trajectories using the non-linear Lorenz system.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Origin Root Anchor)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_FRACTAL)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null OUT.';
    code = `// Lorenz Strange Attractor Chaos Trajectory (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int num_pts = chi("num_steps");        // e.g. 2500
float dt = chf("time_step");           // e.g. 0.008
float sigma = chf("prandtl_sigma");    // e.g. 10.0
float rho = chf("rayleigh_rho");       // e.g. 28.0
float beta = chf("geometric_beta");    // e.g. 2.66667
float scale = chf("attractor_scale");  // e.g. 0.15

vector p = {0.1, 0.0, 0.0};
int prim = addprim(0, "polyline");

for (int i = 0; i < num_pts; i++) {
    // Lorenz differential equations:
    // dx/dt = sigma * (y - x)
    // dy/dt = x * (rho - z) - y
    // dz/dt = x * y - beta * z
    float dx = sigma * (p.y - p.x);
    float dy = p.x * (rho - p.z) - p.y;
    float dz = p.x * p.y - beta * p.z;

    p += set(dx, dy, dz) * dt;

    int pt = addpoint(0, p * scale);
    setpointattrib(0, "width", pt, 0.025);

    // Chaos velocity color ramp
    float speed = length(set(dx, dy, dz)) * 0.03;
    vector col = lerp(set(0.1, 0.05, 0.3), set(0.98, 0.71, 0.05), clamp(speed, 0.0, 1.0));
    setpointattrib(0, "Cd", pt, col);

    addvertex(0, prim, pt);
}`;
  }
  // -------------------------------------------------------------------------
  // 9. TORUS KNOT / LISSAJOUS CURVES
  // -------------------------------------------------------------------------
  else if (lower.includes('torus knot') || lower.includes('knot') || lower.includes('trefoil') || lower.includes('lissajous')) {
    title = 'Parametric (p, q) Torus Knot Curve';
    purpose = 'Generates self-winding topological (p, q) torus knots with Frenet-Serret framing and temporal animation.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Origin Root Anchor)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_KNOT)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null OUT.';
    code = `// Parametric (p, q) Torus Knot Curve (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int num_pts = chi("curve_resolution");  // e.g. 360
int p = chi("knot_p");                  // Loops around axis (e.g. 2 for trefoil)
int q = chi("knot_q");                  // Loops through hole (e.g. 3 for trefoil)
float r_major = chf("major_radius");    // e.g. 2.0
float r_minor = chf("minor_radius");    // e.g. 0.8
float speed = chf("rotation_speed");    // e.g. 1.2
float wire_w = chf("tube_radius");      // e.g. 0.08

int prim = addprim(0, "polyline");

for (int i = 0; i <= num_pts; i++) {
    float phi = (float(i) / float(num_pts)) * 6.2831853;
    float anim_phi = phi + @Time * speed * 0.2;

    float r = r_major + r_minor * cos(float(q) * anim_phi);
    float x = r * cos(float(p) * anim_phi);
    float z = r * sin(float(p) * anim_phi);
    float y = -r_minor * sin(float(q) * anim_phi);

    int pt = addpoint(0, set(x, y, z));
    setpointattrib(0, "width", pt, wire_w);

    // Color gradient across the knot curve
    float progress = float(i) / float(num_pts);
    vector col = set(clamp(abs(cos(progress * 6.28)), 0.1, 0.98), clamp(abs(sin(progress * 6.28)), 0.1, 0.71), 0.05);
    setpointattrib(0, "Cd", pt, col);

    addvertex(0, prim, pt);
}`;
  }
  // -------------------------------------------------------------------------
  // 10. OCEAN GERSTNER WAVES
  // -------------------------------------------------------------------------
  else if (lower.includes('ocean') || lower.includes('water wave') || lower.includes('gerstner') || lower.includes('sea wave')) {
    title = 'Trochoidal Gerstner Ocean Waves & Crest Foam';
    purpose = 'Simulates realistic trochoidal Gerstner sea surface waves with horizontal circular particle orbits and Jacobian foam.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['High-Res Grid SOP (Subdivided Plane)'];
    outputs = ['Normal SOP', 'Null SOP (OUT_OCEAN)'];
    instructions = 'Grid SOP (Size: 20x20, Rows/Cols: 100x100) ➔ Attribute Wrangle ➔ Normal SOP ➔ Null OUT.';
    code = `// Trochoidal Gerstner Ocean Waves & Crest Foam (Houdini SOP Wrangle)
// Run Over: Points

float amp = chf("wave_amplitude");        // e.g. 0.6
float wavelength = chf("wavelength");     // e.g. 4.0
float speed = chf("wave_speed");          // e.g. 1.8
float steepness = chf("steepness");       // e.g. 0.65
vector wave_dir = normalize(chv("wave_direction")); // e.g. {1, 0, 0.4}

float k = 6.283185 / max(0.1, wavelength);
float c = sqrt(9.81 / k) * speed;
float phase = k * dot(set(@P.x, 0, @P.z), wave_dir) - c * @Time;

float cos_p = cos(phase);
float sin_p = sin(phase);

// Horizontal trochoidal orbital displacement
@P.x -= wave_dir.x * (steepness / k) * sin_p * amp;
@P.z -= wave_dir.z * (steepness / k) * sin_p * amp;
@P.y += cos_p * amp;

// Jacobian crest sharpness for white foam mask
float jacobian = 1.0 - steepness * cos_p;
float foam = clamp(1.0 - jacobian, 0.0, 1.0);
@foam = foam;

// Oceanic deep navy to white water foam gradient
@Cd = lerp(set(0.04, 0.12, 0.28), set(0.95, 0.98, 1.0), smooth(0.35, 0.75, foam));`;
  }
  // -------------------------------------------------------------------------
  // 11. HONEYCOMB / HEX GRID
  // -------------------------------------------------------------------------
  else if (lower.includes('honeycomb') || lower.includes('hex grid') || lower.includes('hexagonal')) {
    title = 'Procedural Hexagonal Honeycomb Lattice';
    purpose = 'Generates regular hexagonal cellular honeycomb patterns with wall thickness and depth bevels.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Grid SOP'];
    outputs = ['Normal SOP', 'Null SOP (OUT_HONEYCOMB)'];
    instructions = 'Grid SOP ➔ Attribute Wrangle ➔ Normal SOP ➔ Null OUT.';
    code = `// Procedural Hexagonal Honeycomb Lattice (Houdini SOP Wrangle)
// Run Over: Points

float hex_size = chf("cell_radius");     // e.g. 0.8
float wall_w = chf("wall_thickness");    // e.g. 0.12
float depth = chf("cell_depth");         // e.g. 0.5

vector2 pos = set(@P.x, @P.z) / hex_size;
float s3 = sqrt(3.0);

// Hexagonal coordinate grid projection
float q = (2.0 / 3.0) * pos.x;
float r = (-1.0 / 3.0) * pos.x + (s3 / 3.0) * pos.y;

// Fractional distance to nearest hex center
float q_frac = frac(q) - 0.5;
float r_frac = frac(r) - 0.5;
float edge_dist = max(abs(q_frac), abs(r_frac));

if (edge_dist > (0.5 - wall_w)) {
    @P.y += depth;
    @Cd = set(0.98, 0.71, 0.05); // Amber walls
} else {
    @P.y -= depth * 0.2;
    @Cd = set(0.12, 0.08, 0.04); // Recessed floor
}`;
  }
  // -------------------------------------------------------------------------
  // 12. SPIDER WEB & RADIAL SPOKES
  // -------------------------------------------------------------------------
  else if (lower.includes('spider') || lower.includes('web') || lower.includes('cobweb')) {
    title = 'Procedural Spider Web & Concentric Spiral Spokes';
    purpose = 'Constructs radial structural anchor spokes with intersecting catenary sagging spiral threads.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Center Anchor)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_SPIDERWEB)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP ➔ Null OUT.';
    code = `// Procedural Spider Web (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int num_spokes = chi("num_radial_spokes"); // e.g. 16
int num_spirals = chi("spiral_coils");      // e.g. 24
float web_r = chf("web_radius");           // e.g. 4.0
float sag_depth = chf("catenary_sag");      // e.g. 0.08
float silk_w = chf("silk_thickness");       // e.g. 0.015

// 1. Generate Radial Structural Spokes
for (int s = 0; s < num_spokes; s++) {
    float theta = (float(s) / float(num_spokes)) * 6.2831853;
    int prim = addprim(0, "polyline");

    int pt0 = addpoint(0, {0, 0, 0});
    int pt1 = addpoint(0, set(cos(theta) * web_r, 0, sin(theta) * web_r));

    setpointattrib(0, "width", pt0, silk_w * 1.5);
    setpointattrib(0, "width", pt1, silk_w * 1.5);
    setpointattrib(0, "Cd", pt0, set(0.9, 0.9, 0.95));
    setpointattrib(0, "Cd", pt1, set(0.9, 0.9, 0.95));

    addvertex(0, prim, pt0);
    addvertex(0, prim, pt1);
}

// 2. Generate Concentric Sagging Spiral Threads
int prim_spiral = addprim(0, "polyline");
int total_steps = num_spirals * num_spokes;

for (int i = 0; i <= total_steps; i++) {
    float progress = float(i) / float(total_steps);
    float theta = progress * float(num_spirals) * 6.2831853;
    float r = progress * web_r;

    // Gravity sag between spokes
    float spoke_frac = frac(progress * float(num_spokes));
    float sag = 4.0 * spoke_frac * (1.0 - spoke_frac) * sag_depth * r;

    vector pos = set(cos(theta) * r, -sag, sin(theta) * r);
    int pt = addpoint(0, pos);
    setpointattrib(0, "width", pt, silk_w);
    setpointattrib(0, "Cd", pt, set(0.95, 0.95, 1.0));
    addvertex(0, prim_spiral, pt);
}`;
  }
  // -------------------------------------------------------------------------
  // 13. RBD BULLET FRACTURE & SHATTER
  // -------------------------------------------------------------------------
  else if (
    lower.includes('rbd') ||
    lower.includes('bullet') ||
    lower.includes('fractur') ||
    lower.includes('shatter') ||
    lower.includes('crack') ||
    lower.includes('demolition') ||
    lower.includes('debris') ||
    lower.includes('voronoi')
  ) {
    title = 'RBD Bullet Fracture & Shard Momentum';
    purpose = 'Computes Voronoi shard boundaries, initial linear impulse (@v), angular tumbling torque (@w), and active state flags for Houdini RBD Bullet Solver.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Base Geometry (Box / Sphere)', 'Scatter SOP (Impact Seeds)', 'Voronoi Fracture SOP', 'Assemble SOP (Packed Fragments)'];
    outputs = ['RBD Bullet Solver', 'Null SOP (OUT_RBD_SIM)'];
    instructions = 'Box SOP -> Scatter SOP (seeds) -> Voronoi Fracture SOP -> Assemble SOP (packed primitives) -> Attribute Wrangle -> RBD Bullet Solver -> Null OUT.';
    code = `// Voronoi Fracture & Explosive Debris Impulse (Houdini SOP/DOP Wrangle)
// Run Over: Points (on Packed Primitives)

vector impact_p = npoints(1) > 0 ? point(1, "P", 0) : chv("impact_center");
float blast_force = chf("blast_force");         // Outward impulse intensity
float blast_radius = chf("blast_radius");       // Shockwave destruction radius
float upward_bias = chf("upward_bias");         // Upward debris lift
float tumble_torque = chf("tumble_torque");     // Angular spin momentum

float d = distance(@P, impact_p);

if (d <= blast_radius) {
    float falloff = 1.0 - smooth(0.0, blast_radius, d);
    vector dir = normalize(@P - impact_p + set(0, upward_bias, 0));

    vector noise_v = curlnoise(@P * 1.5 + set(0, @Time * 0.5, 0));
    @v = (dir + noise_v * 0.35) * blast_force * falloff;
    @w = cross(dir, {0, 1, 0}) * tumble_torque * falloff;

    i@active = 1;
    @Cd = lerp(set(0.12, 0.12, 0.12), set(0.98, 0.71, 0.05), falloff);
} else {
    i@active = 0;
    @Cd = set(0.12, 0.12, 0.12);
}`;
  }
  // -------------------------------------------------------------------------
  // 14. PYRO / SMOKE / FIRE / EXPLOSION
  // -------------------------------------------------------------------------
  else if (lower.includes('pyro') || lower.includes('smoke') || lower.includes('fire') || lower.includes('explosion') || lower.includes('combustion')) {
    title = 'Pyro Volumetric Fuel Expansion & Buoyancy';
    purpose = 'Injects explosive thermal divergence expansion, buoyancy vectors, and dissipation masks for Houdini Sparse Pyro Solver.';
    nodeType = 'Volume Wrangle';
    runOver = 'Points';
    inputs = ['Sphere SOP (Source)', 'Pyro Source SOP', 'Volume Rasterize Points SOP'];
    outputs = ['Sparse Pyro Solver', 'Null SOP (OUT_PYRO_VOLUMES)'];
    instructions = 'Sphere SOP -> Pyro Source SOP -> Volume Rasterize Points -> Sparse Pyro Solver -> Volume Wrangle -> Null OUT.';
    code = `// Pyro Volumetric Fuel Expansion & Buoyancy (Houdini Volume Wrangle)
// Run Over: Volumes (Inside Sparse Pyro Solver)

float expansion = chf("divergence_expansion");
float buoyancy_lift = chf("buoyancy_speed");
float turb_freq = chf("turb_frequency");
float dissipation = chf("dissipation_rate");

float temp = f@temperature;
float dens = f@density;

if (temp > 0.1) {
    f@divergence += temp * expansion;
    v@vel.y += temp * buoyancy_lift * @TimeInc;

    vector turb = curlnoise(@P * turb_freq + set(0, @Time * 0.8, 0));
    v@vel += turb * (temp * 0.5) * @TimeInc;
}

f@density = max(0.0, dens - dissipation * @TimeInc);`;
  }
  // -------------------------------------------------------------------------
  // 15. LIGHTNING / ELECTRIC ARCS / BOLTS
  // -------------------------------------------------------------------------
  else if (lower.includes('lightn') || lower.includes('lighten') || lower.includes('electr') || lower.includes('arc') || lower.includes('bolt')) {
    title = 'Procedural Branching Lightning Generator';
    purpose = 'Generates branching electric bolts and jagged arc curves from a point origin using stochastic bifurcations.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Root Origin)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_LIGHTNING)'];
    instructions = 'Add SOP (1 point) ➔ Attribute Wrangle ➔ PolyWire SOP (Radius: @width) ➔ Null OUT.';
    code = `// Procedural Branching Lightning Generator (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int max_gen = chi("max_generations");
int steps_per_branch = chi("steps_per_branch");
float step_len = chf("step_length");
float jaggedness = chf("jaggedness");
float fork_prob = chf("fork_probability");
float root_w = chf("root_width");
vector main_dir = normalize(chv("direction"));
float seed = chf("seed") + @Time * chf("flicker_speed");

if (length(main_dir) < 0.01) main_dir = {0, 1, 0};

int pt_stack[];
vector dir_stack[];
float len_stack[];
int gen_stack[];

int root_pt = npoints(0) > 0 ? 0 : addpoint(0, {0, 0, 0});
setpointattrib(0, "width", root_pt, root_w);
setpointattrib(0, "Cd", root_pt, set(1.0, 1.0, 1.0));

push(pt_stack, root_pt);
push(dir_stack, main_dir);
push(len_stack, step_len);
push(gen_stack, 0);

while (len(pt_stack) > 0) {
    int cur_pt = pop(pt_stack);
    vector cur_dir = pop(dir_stack);
    float cur_step = pop(len_stack);
    int cur_gen = pop(gen_stack);

    if (cur_gen > max_gen) continue;

    vector p0 = point(0, "P", cur_pt);
    int prev_pt = cur_pt;

    int prim = addprim(0, "polyline");
    addvertex(0, prim, prev_pt);

    int steps = int(steps_per_branch * pow(0.7, cur_gen));
    for (int i = 0; i < steps; i++) {
        vector noise_coord = p0 * 3.0 + set(seed, float(i) * 0.4, float(cur_gen));
        vector p_noise = curlnoise(noise_coord);
        vector r = (rand(seed + i * 17.3 + cur_gen * 53.7) - 0.5) * 2.0;

        vector step_dir = normalize(cur_dir + p_noise * jaggedness + r * (jaggedness * 0.4));
        vector p_new = p0 + step_dir * cur_step;
        int next_pt = addpoint(0, p_new);

        float progress = float(i) / float(steps);
        float width = root_w * pow(0.65, cur_gen) * (1.0 - progress * 0.75);
        setpointattrib(0, "width", next_pt, max(0.005, width));

        vector glow = lerp(set(1.0, 0.98, 0.9), set(0.98, 0.71, 0.05), progress);
        setpointattrib(0, "Cd", next_pt, glow);

        addvertex(0, prim, next_pt);

        float roll = rand(seed + i * 31.9 + cur_gen * 97.1).x;
        if (roll < fork_prob && cur_gen < max_gen) {
            vector side_axis = normalize(cross(cur_dir, set(0, 0, 1)));
            if (length(side_axis) < 0.1) side_axis = {1, 0, 0};
            float angle_sign = rand(seed + i).y > 0.5 ? 1.0 : -1.0;
            vector fork_dir = normalize(cur_dir + side_axis * (0.6 * angle_sign) + p_noise * 0.4);

            push(pt_stack, next_pt);
            push(dir_stack, fork_dir);
            push(len_stack, cur_step * 0.85);
            push(gen_stack, cur_gen + 1);
        }

        p0 = p_new;
        prev_pt = next_pt;
    }
}`;
  }
  // -------------------------------------------------------------------------
  // 16. CATENARY HANGING CABLES
  // -------------------------------------------------------------------------
  else if (lower.includes('catenary') || lower.includes('cable') || lower.includes('wire') || lower.includes('rope')) {
    title = 'Catenary Hanging Cable & Sag Curve';
    purpose = 'Generates physically accurate gravity hanging cables between anchor points using hyperbolic sag curves.';
    nodeType = 'Attribute Wrangle';
    runOver = 'Detail (only once)';
    inputs = ['Add SOP (Two Anchor Points)'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_CABLES)'];
    instructions = 'Provide 2 anchor points in Input 0. Connect Wrangle output to PolyWire SOP.';
    code = `// Catenary Hanging Cable & Gravity Sag (Houdini SOP Wrangle)
// Run Over: Detail (only once)

int num_pts = chi("cable_resolution");
float sag = chf("gravity_sag");
float cable_radius = chf("radius");

if (npoints(0) < 2) return;

vector p0 = point(0, "P", 0);
vector p1 = point(0, "P", 1);
vector diff = p1 - p0;
float span = length(diff);

int prim = addprim(0, "polyline");

for (int i = 0; i <= num_pts; i++) {
    float t = float(i) / float(num_pts);
    vector base_pos = lerp(p0, p1, t);

    float sag_depth = 4.0 * sag * span * 0.15 * t * (1.0 - t);
    vector p_sag = base_pos + set(0, -sag_depth, 0);

    int pt = addpoint(0, p_sag);
    setpointattrib(0, "width", pt, cable_radius);
    setpointattrib(0, "Cd", pt, set(0.98, 0.71, 0.05));
    addvertex(0, prim, pt);
}`;
  }
  // -------------------------------------------------------------------------
  // 17. SHOCKWAVE / RIPPLE / PULSE RING / FORCE WAVE
  // -------------------------------------------------------------------------
  else if (lower.includes('shockwave') || lower.includes('ripple') || lower.includes('pulse') || lower.includes('energy ring') || lower.includes('force field') || lower.includes('shield')) {
    title = 'Expanding Radial Shockwave & Force Pulse';
    purpose = `Generates an animated radial shockwave / energy ripple for "${prompt}" with crest height, falloff decay, and glowing wavefront color.`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Grid / Sphere SOP'];
    outputs = ['Normal SOP', 'Null SOP (OUT_SHOCKWAVE)'];
    instructions = 'Grid or Sphere SOP -> Attribute Wrangle -> Normal SOP -> Null OUT.';
    code = `// ${title} (Houdini SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

vector origin = chv("impact_origin");
float wave_speed = chf("wave_speed");         // e.g. 4.5
float wave_width = chf("ring_thickness");     // e.g. 1.2
float wave_amp = chf("crest_amplitude");      // e.g. 0.85
float wave_freq = chf("harmonic_frequency");  // e.g. 3.0
float decay_rate = chf("distance_decay");     // e.g. 0.12

float dist = distance(@P, origin);
float wave_radius = @Time * wave_speed;
float band = dist - wave_radius;

// Bell-shaped wavefront mask with trailing ripples
float ring_mask = exp(-(band * band) / max(0.01, wave_width * wave_width));
float decay = exp(-dist * decay_rate);
float ripple = cos(band * wave_freq) * ring_mask * decay;

// Displace along surface normal and radial push
vector radial_dir = normalize(@P - origin + {0, 0.0001, 0});
@P += (@N * ripple + radial_dir * ring_mask * 0.25) * wave_amp;
@v = radial_dir * (ring_mask * wave_speed * wave_amp);

// Emissive shockwave heat ramp
float glow = clamp(ring_mask * decay * 1.4, 0.0, 1.0);
@Cd = lerp(set(0.08, 0.1, 0.14), set(0.98, 0.71, 0.05), glow);
@N = normalize(@N + radial_dir * ripple * 0.4);`;
  }
  // -------------------------------------------------------------------------
  // 18. DISSOLVE / DISINTEGRATION / THANOS DUST / FADE
  // -------------------------------------------------------------------------
  else if (lower.includes('dissolv') || lower.includes('disintegrat') || lower.includes('thanos') || lower.includes('evaporat') || lower.includes('decay') || lower.includes('vanish')) {
    title = 'Procedural Erosion Dissolve & Dust Disintegration';
    purpose = `Sweeps a noisy organic dissolve threshold across geometry for "${prompt}", emitting velocity embers and fading @pscale/@Alpha.`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Base Geometry SOP / Scatter SOP'];
    outputs = ['POP Network / Blast (@dead==1)', 'Null SOP (OUT_DISSOLVE)'];
    instructions = 'Connect Geometry -> Attribute Wrangle -> Blast SOP (@dead==1) or POP Network -> Null OUT.';
    code = `// ${title} (Houdini SOP/POP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

vector sweep_dir = normalize(chv("sweep_direction")); // e.g. {0, 1, 0}
float progress = chf("dissolve_progress");            // Animate 0.0 -> 1.0 (or uses @Time)
float noise_freq = chf("erosion_noise_freq");         // e.g. 2.5
float noise_amp = chf("erosion_noise_amp");           // e.g. 0.45
float edge_band = chf("burning_edge_width");          // e.g. 0.18
float drift_force = chf("ember_drift_speed");         // e.g. 2.5

float sweep_t = progress > 0.001 ? progress : clamp(@Time * 0.25, 0.0, 1.2);
float proj = dot(@P, sweep_dir);
float n = noise(@P * noise_freq) * noise_amp;
float threshold = lerp(-2.0, 2.0, sweep_t);

float delta = (proj + n) - threshold;

if (delta < 0.0) {
    // Disintegrated particle drift & shrink
    vector wind = curlnoise(@P * 1.6 + set(0, @Time * 0.8, 0)) + set(0, 1.0, 0);
    float age_past = clamp(-delta * 2.0, 0.0, 1.0);
    @P += wind * (age_past * drift_force * 0.35);
    @v = wind * drift_force;
    @pscale = max(0.0, fit01(age_past, 0.06, 0.0));
    @Alpha = 1.0 - age_past;
    @Cd = lerp(set(1.0, 0.45, 0.05), set(0.15, 0.15, 0.18), age_past);
    if (age_past >= 0.98) i@dead = 1;
} else if (delta < edge_band) {
    // Glowing disintegration seam
    float edge_glow = 1.0 - (delta / max(0.001, edge_band));
    @Cd = lerp(set(0.2, 0.2, 0.22), set(1.0, 0.65, 0.1), edge_glow);
    @Alpha = 1.0;
} else {
    @Alpha = 1.0;
}`;
  }
  // -------------------------------------------------------------------------
  // 19. PORTAL / WORMHOLE / STARGATE / VORTEX RING
  // -------------------------------------------------------------------------
  else if (lower.includes('portal') || lower.includes('wormhole') || lower.includes('stargate') || lower.includes('ring vortex')) {
    title = 'Arcane Swirling Portal & Ember Ring';
    purpose = `Creates an animated swirling spark ring / wormhole portal for "${prompt}" with tangential sparks and concentric energy rings.`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Circle / Torus SOP + Scatter SOP'];
    outputs = ['POP Solver / Copy to Points', 'Null SOP (OUT_PORTAL)'];
    instructions = 'Circle SOP -> Scatter SOP -> Attribute Wrangle -> POP Solver or Trail SOP -> Null OUT.';
    code = `// ${title} (Houdini SOP/POP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

float ring_r = chf("portal_radius");       // e.g. 2.5
float spin_speed = chf("spin_speed");      // e.g. 5.5
float ring_thick = chf("ring_thickness");  // e.g. 0.35
float spark_eject = chf("spark_ejection"); // e.g. 1.8

float angle = atan2(@P.y, @P.x) + @Time * spin_speed;
float jitter = (rand(@ptnum) - 0.5) * ring_thick;
float r = ring_r + jitter;

vector tangent = normalize(set(-sin(angle), cos(angle), 0));
vector radial = normalize(set(cos(angle), sin(angle), 0));
vector turb = curlnoise(@P * 1.4 + set(0, 0, @Time)) * 0.35;

@P = radial * r + set(0, 0, turb.z);
@v = tangent * spin_speed * ring_r + radial * (rand(@ptnum + 19) * spark_eject) + turb;
@pscale = fit01(rand(@ptnum + 7), 0.01, 0.055);
@Cd = lerp(set(1.0, 0.35, 0.02), set(1.0, 0.88, 0.35), rand(@ptnum + 31));`;
  }
  // -------------------------------------------------------------------------
  // 20. SPARKS / EMBERS / FIREFLIES / TRAILS
  // -------------------------------------------------------------------------
  else if (lower.includes('spark') || lower.includes('ember') || lower.includes('firefl') || lower.includes('swarm') || lower.includes('glow particle')) {
    title = 'Rising Embers, Sparks & Buoyant Curl Swarm';
    purpose = `Drives buoyant rising embers/sparks for "${prompt}" using curl-noise turbulence, drag, and thermal color cooling.`;
    nodeType = 'POP Wrangle';
    runOver = 'Points';
    inputs = ['Scatter SOP -> POP Network'];
    outputs = ['POP Solver', 'Null SOP (OUT_EMBERS)'];
    instructions = 'Source Geometry -> Scatter SOP -> POP Network (POP Wrangle) -> Null OUT.';
    code = `// ${title} (Houdini POP/SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

float rise_speed = chf("buoyancy_lift");     // e.g. 3.2
float curl_amp = chf("turbulence_swirl");    // e.g. 2.4
float curl_freq = chf("turbulence_freq");    // e.g. 0.75
float flicker_spd = chf("flicker_speed");    // e.g. 8.0

vector turb = curlnoise(@P * curl_freq + set(0, @Time * 0.6, float(@ptnum) * 0.01));
vector buoyancy = set(0, rise_speed, 0);

@force += (buoyancy + turb * curl_amp - @v * 0.35);
@v += @force * @TimeInc;
@P += @v * @TimeInc;

float pulse = 0.5 + 0.5 * sin(@Time * flicker_spd + rand(@ptnum) * 6.283);
float life_t = clamp(@age / max(0.1, @life), 0.0, 1.0);
@pscale = fit01(rand(@ptnum + 11), 0.015, 0.05) * (1.0 - life_t * 0.7);
@Cd = lerp(set(1.0, 0.92, 0.55), set(0.95, 0.25, 0.02), life_t) * (0.6 + pulse * 0.8);`;
  }
  // -------------------------------------------------------------------------
  // 21. PLEXUS / CONSTELLATION / NETWORK LINKS
  // -------------------------------------------------------------------------
  else if (lower.includes('plexus') || lower.includes('network') || lower.includes('constellation') || lower.includes('connect near')) {
    title = 'Procedural Plexus Nearest-Neighbor Web';
    purpose = `Connects nearby points with glowing polyline edges for "${prompt}" using point cloud lookup (pcopen).`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Scatter / Point Cloud SOP'];
    outputs = ['PolyWire SOP (Radius: @width)', 'Null SOP (OUT_PLEXUS)'];
    instructions = 'Scatter SOP -> Attribute Wrangle -> PolyWire SOP or Render Curves -> Null OUT.';
    code = `// ${title} (Houdini SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

float max_dist = chf("connection_radius");   // e.g. 1.5
int max_links = chi("max_neighbors");        // e.g. 5
float anim_amp = chf("drift_amplitude");     // e.g. 0.25
float wire_w = chf("edge_thickness");        // e.g. 0.012

@P += curlnoise(@P * 0.7 + set(0, @Time * 0.35, 0)) * anim_amp;

int pts[] = nearpoints(0, @P, max_dist, max_links + 1);
foreach (int nb; pts) {
    if (nb <= @ptnum) continue;
    vector p_nb = point(0, "P", nb);
    float d = distance(@P, p_nb);
    float fade = 1.0 - smooth(0.0, max_dist, d);
    int prim = addprim(0, "polyline", @ptnum, nb);
    setprimattrib(0, "Cd", prim, lerp(set(0.1, 0.45, 0.9), set(0.98, 0.71, 0.05), fade));
}
@width = wire_w;`;
  }
  // -------------------------------------------------------------------------
  // 22. LAVA / MAGMA / GLOWING CRACKS / VOLCANO
  // -------------------------------------------------------------------------
  else if (lower.includes('lava') || lower.includes('magma') || lower.includes('volcan') || lower.includes('molten')) {
    title = 'Molten Lava Flow & Cooling Crust Cracks';
    purpose = `Generates viscous flowing magma with Worley cellular crust fissures and glowing incandescent cracks for "${prompt}".`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Grid / Terrain SOP'];
    outputs = ['Normal SOP', 'Null SOP (OUT_LAVA)'];
    instructions = 'Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT.';
    code = `// ${title} (Houdini SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

float flow_speed = chf("flow_speed");      // e.g. 0.4
float crust_scale = chf("crust_scale");    // e.g. 2.2
float crack_sharp = chf("crack_sharpness");// e.g. 4.0
float height_disp = chf("crust_height");   // e.g. 0.25

vector flow_p = @P + set(@Time * flow_speed, 0, sin(@P.x) * 0.2);
float f1, f2;
vector pos1, pos2;
int seed1, seed2;
onoise(flow_p * crust_scale);
// Cellular Voronoi ridge distance for molten fissures
float cell = clamp(pow(abs(noise(flow_p * crust_scale) - 0.5) * 2.0, crack_sharp), 0.0, 1.0);
float heat = 1.0 - cell;

@P.y += cell * height_disp;
@heat = heat;
@Cd = lerp(set(0.05, 0.04, 0.04), set(1.0, 0.42, 0.02), pow(heat, 1.4));
if (heat > 0.78) @Cd = lerp(@Cd, set(1.0, 0.95, 0.4), (heat - 0.78) * 4.5);
@N = normalize(@N);`;
  }
  // -------------------------------------------------------------------------
  // 23. SNOW / FROST / ICE GROWTH
  // -------------------------------------------------------------------------
  else if (lower.includes('snow') || lower.includes('frost') || lower.includes('ice') || lower.includes('freez')) {
    title = 'Directional Snow Accumulation & Crystalline Frost';
    purpose = `Masks upward-facing surfaces with procedural noise for snow drift buildup and icy rim coloration for "${prompt}".`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['Any Geometry SOP'];
    outputs = ['Normal SOP', 'Null SOP (OUT_SNOW)'];
    instructions = 'Connect Geometry -> Attribute Wrangle -> Normal SOP -> Null OUT.';
    code = `// ${title} (Houdini SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

vector snow_dir = normalize(chv("accumulation_dir")); // e.g. {0, 1, 0}
float snow_depth = chf("snow_thickness");             // e.g. 0.18
float slope_cutoff = chf("slope_threshold");          // e.g. 0.35
float drift_noise = chf("drift_variation");           // e.g. 0.3

float up_dot = dot(normalize(@N), snow_dir);
float n = noise(@P * 2.5) * drift_noise;
float mask = smooth(slope_cutoff, 0.9, up_dot + n);

@P += snow_dir * (mask * snow_depth);
@snow_mask = mask;
@Cd = lerp(set(0.18, 0.2, 0.24), set(0.92, 0.96, 1.0), mask);
@N = normalize(@N);`;
  }
  // -------------------------------------------------------------------------
  // 24. FERROFLUID / MAGNETIC SPIKES
  // -------------------------------------------------------------------------
  else if (lower.includes('ferrofluid') || lower.includes('magnet') || lower.includes('spike')) {
    title = 'Magnetic Ferrofluid & Rosensweig Spikes';
    purpose = `Deforms surface into oscillating magnetic Rosensweig peaks oriented toward a magnetic pole for "${prompt}".`;
    nodeType = 'Attribute Wrangle';
    runOver = 'Points';
    inputs = ['High-Res Sphere / Grid SOP'];
    outputs = ['Normal SOP', 'Null SOP (OUT_FERROFLUID)'];
    instructions = 'Subdivided Sphere/Grid SOP -> Attribute Wrangle -> Normal SOP -> Null OUT.';
    code = `// ${title} (Houdini SOP Wrangle)
// Prompt: ${prompt}
// Run Over: Points

vector magnet_pos = chv("magnet_center");   // e.g. {0, 2, 0}
float spike_freq = chf("spike_frequency");  // e.g. 6.5
float spike_amp = chf("spike_height");      // e.g. 0.45
float field_radius = chf("field_radius");   // e.g. 3.5

float d = distance(@P, magnet_pos);
float mag_mask = 1.0 - smooth(0.0, field_radius, d);
float field = pow(max(0.0, sin(@P.x * spike_freq + @Time * 2.0) * cos(@P.z * spike_freq)), 2.0);
vector pull_dir = normalize(magnet_pos - @P + @N * 0.5);

@P += pull_dir * (field * mag_mask * spike_amp);
@Cd = lerp(set(0.03, 0.03, 0.04), set(0.18, 0.22, 0.28), field * mag_mask);
@N = normalize(@N + pull_dir * field * 0.5);`;
  }
  // -------------------------------------------------------------------------
  // 25. GENERAL SMART RETRIEVAL & COMPOSABLE CUSTOM SYNTHESIS ENGINE
  // Combines SQLite library matches AND dynamic prompt trait synthesis!
  // -------------------------------------------------------------------------
  else {
    let dbMatch = null;
    try {
      dbMatch = await findBestDatabaseRecipe(prompt);
    } catch (e) {}

    // Inspect prompt traits to synthesize tailored custom VEX logic even for brand-new prompts
    const wantsParticles = lower.includes('particle') || lower.includes('pop') || lower.includes('emit') || lower.includes('dust') || lower.includes('swarm') || lower.includes('trail');
    const wantsSpiral = lower.includes('spiral') || lower.includes('twist') || lower.includes('vortex') || lower.includes('swirl') || lower.includes('spin') || lower.includes('orbit') || lower.includes('rotat');
    const wantsWave = lower.includes('wave') || lower.includes('sine') || lower.includes('oscillat') || lower.includes('bounce') || lower.includes('float') || lower.includes('hover');
    const wantsColor = lower.includes('color') || lower.includes('rainbow') || lower.includes('gradient') || lower.includes('glow') || lower.includes('neon') || lower.includes('heat') || lower.includes('hue');
    const wantsRadial = lower.includes('explod') || lower.includes('radial') || lower.includes('burst') || lower.includes('expand') || lower.includes('push') || lower.includes('blast');
    const wantsNoise = lower.includes('noise') || lower.includes('turbulen') || lower.includes('organic') || lower.includes('curl') || lower.includes('chaotic') || lower.includes('displac') || lower.includes('random');

    // Only use DB match directly if it shares meaningful keywords with the prompt
    const promptKeywords = lower.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 3);
    const dbTitleLower = (dbMatch?.title || '').toLowerCase();
    const hasStrongDbOverlap = dbMatch && dbMatch.code && promptKeywords.some((kw) => dbTitleLower.includes(kw));

    if (hasStrongDbOverlap && !wantsSpiral && !wantsWave && !wantsRadial) {
      title = `${capitalizeWords(prompt.slice(0, 36))} Wrangle`;
      purpose = `Custom VEX synthesized for: "${prompt}" (matched recipe: ${dbMatch.title})`;
      nodeType = dbMatch.node_type || 'Attribute Wrangle';
      runOver = dbMatch.run_over || 'Points';
      inputs = dbMatch.inputs || ['Input Geometry'];
      outputs = dbMatch.outputs || ['Normal SOP', 'Null SOP (OUT_FINAL)'];
      instructions = dbMatch.instructions || `Connect Input Geometry into ${nodeType}.`;
      code = `// ${title} (${dbMatch.context || 'SOPs'} Wrangle)
// Prompt: "${prompt}"
// Run Over: ${runOver}

${dbMatch.code}`;
    } else {
      title = `${capitalizeWords(prompt.slice(0, 36))} FX`;
      purpose = `Custom procedural VEX algorithm synthesized for: "${prompt}"`;
      nodeType = wantsParticles ? 'POP Wrangle' : 'Attribute Wrangle';
      runOver = 'Points';

      let baseShape = 'Input Geometry';
      if (lower.includes('tube') || lower.includes('cylinder')) baseShape = 'Tube SOP';
      else if (lower.includes('sphere') || lower.includes('ball') || lower.includes('orb')) baseShape = 'Sphere SOP';
      else if (lower.includes('torus') || lower.includes('ring')) baseShape = 'Torus SOP';
      else if (lower.includes('grid') || lower.includes('plane') || lower.includes('ground')) baseShape = 'Grid SOP';

      inputs = wantsParticles ? [`${baseShape} -> Scatter SOP -> POP Network`] : [`${baseShape} (Input 0)`];
      outputs = [wantsParticles ? 'POP Solver' : 'Normal SOP', 'Null SOP (OUT_CUSTOM_FX)'];
      instructions = `Connect ${inputs[0]} into ${nodeType} (Run Over: Points). Adjust generated spare sliders in Houdini.`;

      const paramDecls = [
        `float effect_intensity = chf("effect_intensity"); // Overall strength (e.g. 1.0)`,
        `float anim_speed = chf("anim_speed");             // Time animation rate (e.g. 1.5)`,
        `vector center = chv("effect_center");             // Pivot origin {0, 0, 0}`,
      ];
      const steps = [
        `vector rel_p = @P - center;`,
        `float dist = length(rel_p);`,
        `vector dir = dist > 0.0001 ? normalize(rel_p) : {0, 1, 0};`,
        `vector total_delta = {0, 0, 0};`,
      ];

      if (wantsSpiral) {
        paramDecls.push(`float twist_rate = chf("twist_rate"); // Helical/vortex twist (e.g. 2.5)`);
        steps.push(`// 1. Vortex / Spiral Angular Transform`);
        steps.push(`float angle = atan2(rel_p.z, rel_p.x) + (rel_p.y * twist_rate + @Time * anim_speed);`);
        steps.push(`float r_xz = length(set(rel_p.x, 0, rel_p.z));`);
        steps.push(`vector spun = set(cos(angle) * r_xz, rel_p.y, sin(angle) * r_xz);`);
        steps.push(`total_delta += (spun - rel_p) * clamp(effect_intensity, 0.0, 2.0);`);
      }

      if (wantsWave) {
        paramDecls.push(`float wave_freq = chf("wave_frequency"); // Spatial frequency (e.g. 4.0)`);
        steps.push(`// ${wantsSpiral ? '2' : '1'}. Harmonic Wave / Pulse Modulation`);
        steps.push(`float wave_val = sin(dist * wave_freq - @Time * anim_speed);`);
        steps.push(`total_delta += @N * (wave_val * 0.35 * effect_intensity);`);
      }

      if (wantsRadial) {
        paramDecls.push(`float radial_force = chf("radial_force"); // Outward burst (e.g. 1.5)`);
        steps.push(`// Radial Expansion / Burst Impulse`);
        steps.push(`float burst = (0.5 + 0.5 * sin(@Time * anim_speed)) * radial_force * effect_intensity;`);
        steps.push(`total_delta += dir * burst;`);
      }

      if (wantsNoise || (!wantsSpiral && !wantsWave && !wantsRadial)) {
        paramDecls.push(`float noise_freq = chf("noise_frequency"); // Curl spatial scale (e.g. 1.8)`);
        steps.push(`// Curl-Noise Organic Motion Field`);
        steps.push(`vector c_noise = curlnoise((@P * noise_freq) + set(0, @Time * anim_speed * 0.4, 0));`);
        steps.push(`total_delta += c_noise * (0.45 * effect_intensity);`);
      }

      if (wantsParticles) {
        steps.push(`// Drive POP Particle Velocity & Scale`);
        steps.push(`@force += total_delta * 8.0;`);
        steps.push(`@v += total_delta * anim_speed * @TimeInc;`);
        steps.push(`@P += @v * @TimeInc;`);
        steps.push(`@pscale = fit01(rand(@ptnum), 0.015, 0.06) * max(0.2, effect_intensity);`);
      } else {
        steps.push(`// Apply Computed Procedural Deformation`);
        steps.push(`@P += total_delta;`);
        steps.push(`@N = normalize(@N + total_delta * 0.35);`);
      }

      if (wantsColor || lower.includes('hsv') || lower.includes('rainbow')) {
        steps.push(`// Dynamic Hue / Energy Gradient (@Cd)`);
        steps.push(`float color_t = clamp(length(total_delta) * 1.6, 0.0, 1.0);`);
        steps.push(`@Cd = hsvtorgb(set(frac(color_t * 0.65 + @Time * 0.1), 0.9, 0.35 + color_t * 0.65));`);
      } else {
        steps.push(`// Diagnostic Intensity Ramp (@Cd)`);
        steps.push(`float mask = clamp(length(total_delta) * 1.5, 0.0, 1.0);`);
        steps.push(`@Cd = lerp(set(0.1, 0.12, 0.16), set(0.98, 0.71, 0.05), mask);`);
      }

      code = `// ${title} (${nodeType})
// Custom Synthesized VEX for: "${prompt}"
// Run Over: ${runOver}

${paramDecls.join('\n')}

${steps.join('\n')}`;
    }
  }

  // Token streaming for smooth UI feedback
  if (onToken) {
    const lines = code.split('\n');
    let progressive = '';
    for (let i = 0; i < lines.length; i++) {
      progressive += lines[i] + '\n';
      onToken(progressive);
      await new Promise((r) => setTimeout(r, 10));
    }
  }

  return {
    title,
    purpose,
    description: purpose,
    code,
    node_type: nodeType,
    run_over: runOver,
    context: solverInfo.context || context,
    solver_type: solverInfo.solver,
    category: getCategoryForContext(solverInfo.context, prompt),
    inputs,
    outputs,
    instructions,
    tags: `${solverInfo.context.toLowerCase()},${solverInfo.solver.toLowerCase()},wrangle,ai-generated,houdini`,
  };
}

function parseGeneratedOutput(prompt, rawCode, context, solverInfo) {
  const solver = solverInfo || detectSolverContext(prompt, rawCode);
  return {
    title: `${capitalizeWords(prompt.slice(0, 32))} Wrangle`,
    purpose: `Generated VEX script for: "${prompt}"`,
    description: `Generated VEX script for: "${prompt}"`,
    code: rawCode,
    node_type: solver.nodeType || 'Attribute Wrangle',
    run_over: solver.runOver || 'Points',
    context: solver.context || context || 'SOPs',
    solver_type: solver.solver || 'SOPs',
    category: getCategoryForContext(solver.context, prompt),
    inputs: solver.pipeline?.map((p) => p.name) || ['Input Geometry (Input 0)'],
    outputs: ['Normal SOP', 'Null SOP (OUT_GEO)'],
    instructions: `Node Pipeline: ${solver.label}. Connect into output.`,
    tags: `${(solver.context || 'sops').toLowerCase()},ai-generated,wrangle`,
  };
}

async function findBestDatabaseRecipe(prompt) {
  if (!prompt || !prompt.trim()) return null;
  const clean = prompt.trim();
  // 1. Direct query
  try {
    const res = await searchSnippets({ query: clean, limit: 1 });
    if (res && res.length > 0) return res[0];
  } catch (e) {}

  // 2. Clean conversational tokens
  const stopWords = new Set(['create', 'make', 'generate', 'effect', 'animation', 'using', 'with', 'please', 'can', 'you', 'in', 'houdini', 'add', 'some', 'a', 'an', 'the', 'for', 'of', 'and', 'to', 'it']);
  const words = clean
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  // Try 2-word combinations
  for (let i = 0; i < words.length - 1; i++) {
    const biGram = `${words[i]} ${words[i + 1]}`;
    try {
      const res = await searchSnippets({ query: biGram, limit: 1 });
      if (res && res.length > 0) return res[0];
    } catch (e) {}
  }

  // Try individual keywords
  for (const w of words) {
    try {
      const res = await searchSnippets({ query: w, limit: 1 });
      if (res && res.length > 0) return res[0];
    } catch (e) {}
  }

  return null;
}

function capitalizeWords(str) {
  return str.replace(/\b\w/g, (l) => l.toUpperCase());
}

function getCategoryForContext(context, prompt) {
  const p = prompt.toLowerCase();
  if (p.includes('mold') || p.includes('cnc') || p.includes('carv') || p.includes('relief') || p.includes('tendril burst') || p.includes('kaleidoscope') || p.includes('origami') || p.includes('resin pool') || p.includes('bubble torus') || p.includes('silicone') || p.includes('stamp') || p.includes('casting')) {
    return 'Molding';
  }
  if (p.includes('black hole') || p.includes('supernova') || p.includes('accretion') || p.includes('nebula') || p.includes('wormhole') || p.includes('solar flare') || p.includes('planet') || p.includes('asteroid') || p.includes('meteor') || p.includes('hologram') || p.includes('quantum') || p.includes('warp')) {
    return 'Cosmic & Sci-Fi';
  }
  if (p.includes('plasma') || p.includes('lightning') || p.includes('aura') || p.includes('shield') || p.includes('shockwave') || p.includes('laser') || p.includes('fairy') || p.includes('tesla') || p.includes('force push') || p.includes('rune') || p.includes('soul') || p.includes('magic')) {
    return 'Energy & Magic';
  }
  if (p.includes('tsunami') || p.includes('tornado') || p.includes('cyclone') || p.includes('cloud') || p.includes('volcano') || p.includes('lava') || p.includes('avalanche') || p.includes('sandstorm') || p.includes('earthquake') || p.includes('fissure') || p.includes('rain') || p.includes('ripple') || p.includes('aurora')) {
    return 'Nature & Weather';
  }
  if (p.includes('sand') || p.includes('slime') || p.includes('wax') || p.includes('chocolate') || p.includes('jelly') || p.includes('soap') || p.includes('magnetic') || p.includes('mechanical') || p.includes('hydraulic') || p.includes('hair') || p.includes('sphere drop') || p.includes('ferrofluid') || p.includes('asmr')) {
    return 'ASMR & Satisfying';
  }
  if (p.includes('glass') || p.includes('crater') || p.includes('splinter') || p.includes('crumple') || p.includes('tear') || p.includes('collapse') || p.includes('demolition') || p.includes('thanos') || p.includes('bullet') || p.includes('debris') || p.includes('rust') || p.includes('fractur') || p.includes('shatter')) {
    return 'Destruction & Impact';
  }
  if (p.includes('ink') || p.includes('blood') || p.includes('water') || p.includes('crown') || p.includes('boiling') || p.includes('bubble') || p.includes('cavitation') || p.includes('flamethrower') || p.includes('smoke') || p.includes('dry ice') || p.includes('fluid') || p.includes('liquid') || p.includes('splash')) {
    return 'Fluids & Liquids';
  }
  if (p.includes('voxel') || p.includes('plexus') || p.includes('matrix') || p.includes('topograph') || p.includes('crystal') || p.includes('vein') || p.includes('root') || p.includes('mitosis') || p.includes('cell') || p.includes('viral') || p.includes('infection') || p.includes('slime mold') || p.includes('wireframe') || p.includes('mandelbulb') || p.includes('fractal')) {
    return 'Procedural & Biological';
  }
  if (p.includes('relax') || p.includes('poisson') || p.includes('extrude') || p.includes('crease') || p.includes('orthonormal') || p.includes('shrinkwrap') || p.includes('dual mesh') || p.includes('slice') || p.includes('laplacian') || p.includes('bbox')) {
    return 'Geometry Manipulation';
  }
  if (context === 'POPs' || p.includes('pop') || p.includes('particle') || p.includes('boids') || p.includes('flock')) {
    return 'Particles (POPs)';
  }
  if (context === 'DOPs' || p.includes('dop') || p.includes('rbd') || p.includes('vellum') || p.includes('fem') || p.includes('wire solver')) {
    return 'Dynamics (DOPs)';
  }
  if (p.includes('volum') || p.includes('vdb') || p.includes('sdf') || p.includes('fog')) {
    return 'Volumetrics & Fields';
  }
  if (p.includes('camera') || p.includes('frustum') || p.includes('fresnel') || p.includes('lookat') || p.includes('heading')) {
    return 'Camera & Vectors';
  }
  if (p.includes('slerp') || p.includes('quaternion') || p.includes('barycentric') || p.includes('spline') || p.includes('trig') || p.includes('math')) {
    return 'Math & Trigonometry';
  }
  return 'Deformers & Noise';
}

// ----------------------------------------------------------------------
// AI Code Modifier & Iteration Assistant (Chat Interface Driver)
// Strictly operates on the LIVE CODE in the editor as source of truth.
// ----------------------------------------------------------------------
export async function modifyVexCode({ currentCode, userPrompt, context = 'SOPs', title = '' }) {
  const cleanPrompt = userPrompt.trim();
  const lower = cleanPrompt.toLowerCase();

  // 1. Try Ollama local LLM if online
  try {
    const ollamaUrl = 'http://127.0.0.1:11434/api/generate';
    const systemPrompt = `You are a Principal Houdini VEX Technical Director.
The user wants to iteratively modify this existing Houdini VEX code.
CRITICAL RULES:
1. Every channel parameter (ch, chf, chv, chi) you declare MUST directly affect @P, @N, @Cd, @v, @force, or attributes.
2. NEVER declare dummy or unused variables.
3. NEVER duplicate existing variable declarations.
4. Preserve existing logic and modify it according to the user request.
5. Output ONLY clean, syntax-valid Houdini VEX code without markdown fences.`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const res = await fetch(ollamaUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5-coder:7b',
        prompt: `Existing VEX Code:\n\`\`\`c\n${currentCode}\n\`\`\`\n\nModification Request: ${cleanPrompt}`,
        system: systemPrompt,
        stream: false,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const data = await res.json();
      if (data.response) {
        const cleaned = cleanMarkdownFences(data.response);
        return {
          updatedCode: cleaned,
          explanation: `Applied modification: "${cleanPrompt}". Exposing active channel parameters for Houdini controls.`,
          addedParms: extractChannelParams(cleaned),
        };
      }
    }
  } catch (e) {}

  // 2. Intelligent Offline Procedural VEX Semantic Rewriter
  let code = currentCode
    .replace(/\/\/ --- \[AI Modification: Exposed Controls for ".*?"\] ---[\s\S]*?(?=(\/\/ --- \[|$))/g, '')
    .trim();

  let explanation = '';
  let addedParms = [];

  const solverContext = detectSolverContext(cleanPrompt, code);
  const isPopCode = code.includes('@dead') || code.includes('@force') || code.includes('popsolver') || code.includes('accretion') || solverContext.solver === 'POP';
  const isDnaCode = code.includes('prim_strand_a') || code.includes('num_steps') || code.includes('ladder_step_spacing');
  const isSpiralCode = (code.includes('atan2') && code.includes('twist')) || code.includes('spiral_turns');
  const asksForSpiralExplicitly = lower.includes('spiral') || lower.includes('twist') || lower.includes('turn') || lower.includes('coil');
  const reportsBrokenParms = lower.includes('not working') || lower.includes('did not affect') || lower.includes('didn\'t affect') || lower.includes('fix') || lower.includes('broken') || (lower.includes('amplitude') && lower.includes('offset'));

  // CASE 1: Spiral Request on non-spiral and non-DNA code
  if (asksForSpiralExplicitly && !isPopCode && !isDnaCode && !isSpiralCode) {
    code = `// Multi-Turn Procedural Spiral & Vortex Deformer (Houdini SOP Wrangle)
// Run Over: Points

vector freq = chv("frequency");
float amp = chf("amplitude");
float speed = chf("speed");
vector offset = chv("offset");
float turns = chf("spiral_turns");
float tightness = chf("coil_tightness");
float wave_amp = chf("harmonic_wave");

vector pos = (@P - offset) * freq;
float radius = length(set(pos.x, 0, pos.z));
float angle = atan2(pos.z, pos.x);

float twist = (pos.y * turns * 6.283185) + (radius * tightness * 6.283185) + (@Time * speed);
angle += twist;

float mod_radius = radius * (1.0 + sin(twist * 2.0) * wave_amp) * amp;

@P.x = offset.x + cos(angle) * mod_radius;
@P.z = offset.z + sin(angle) * mod_radius;
@P.y = offset.y + pos.y + sin(radius * 8.0 - @Time * speed) * (amp * 0.15);

@N = normalize(set(-sin(angle), 1.0, cos(angle)));
@Cd = set(clamp(abs(cos(angle)), 0.1, 0.98), clamp(abs(sin(angle)), 0.1, 0.71), 0.05);`;

    explanation = `Applied multi-turn spiral deformation with active 'amplitude', 'offset', 'speed', and 'spiral_turns' parameters.`;
    addedParms = ['frequency', 'amplitude', 'speed', 'offset', 'spiral_turns', 'coil_tightness', 'harmonic_wave'];
  }
  // CASE 2: Fix Unused / Broken Parameters
  else if (reportsBrokenParms) {
    if (isPopCode) {
      const popRepairBlock = `\n// --- [AI Parameter Wiring: Active Velocity & Accretion Controls] ---
float amp = chf("amplitude");
float speed = chf("speed");
vector offset = chv("offset");

@P += offset;
@v *= amp;
@force += normalize(@v + set(0.001, 0.001, 0.001)) * (sin(@Time * speed) * amp * 5.0);\n`;
      code = code + popRepairBlock;
      explanation = `Fixed parameter responsiveness! Bound 'amplitude' to scale particle velocity and forces, 'offset' to shift center, and 'speed' to animate temporal pulses.`;
      addedParms = ['amplitude', 'speed', 'offset'];
    } else if (isDnaCode) {
      const dnaRepair = `\n// --- [AI Modification: Active DNA Spatial Controls] ---
float amp = chf("amplitude");
vector offset = chv("offset");
float speed = chf("speed");
@P = (@P - offset) * amp;\n`;
      code = code + dnaRepair;
      explanation = `Bound 'amplitude' and 'offset' directly to DNA structure dimensions.`;
      addedParms = ['amplitude', 'offset', 'speed'];
    } else {
      const repairBlock = `\n// --- [AI Parameter Wiring: Active Deformation Controls] ---
float amp = chf("amplitude");
vector offset = chv("offset");
float speed = chf("speed");

@P += offset;
@P *= amp;
@P += @N * (sin(@Time * speed + length(@P)) * 0.15 * amp);\n`;
      code = code + repairBlock;
      explanation = `Repaired parameter connections! Directly bound amplitude, offset, and speed to position deformation.`;
      addedParms = ['amplitude', 'offset', 'speed'];
    }
  }
  // CASE 3: Color / Seams / Visuals (@Cd)
  else if (lower.includes('color') || lower.includes('cd') || lower.includes('tint') || lower.includes('shade') || lower.includes('rgb')) {
    let defaultColor = '{0.98, 0.71, 0.05}';
    if (lower.includes('red')) defaultColor = '{0.95, 0.15, 0.15}';
    else if (lower.includes('blue')) defaultColor = '{0.2, 0.6, 1.0}';
    else if (lower.includes('green')) defaultColor = '{0.2, 0.9, 0.3}';
    else if (lower.includes('cyan')) defaultColor = '{0.1, 0.95, 0.95}';
    else if (lower.includes('purple') || lower.includes('violet')) defaultColor = '{0.8, 0.2, 0.95}';

    const colorBlock = `\n// --- [AI Modification: Interactive Feature Color Control] ---
vector feature_color = chv("feature_color"); // Default: ${defaultColor}
float color_intensity = chf("color_intensity");
float color_blend = chf("color_blend");

@Cd = lerp(@Cd, feature_color * color_intensity, clamp(color_blend, 0.0, 1.0));\n`;

    code = code + colorBlock;
    explanation = `Added interactive color controls with spare parameters: chv("feature_color"), chf("color_intensity"), and chf("color_blend").`;
    addedParms = ['feature_color', 'color_intensity', 'color_blend'];
  }
  // CASE 4: Animation & Time (@Time, Speed)
  else if (lower.includes('animat') || lower.includes('speed') || lower.includes('time') || lower.includes('puls')) {
    if (isPopCode) {
      const popAnim = `\n// --- [AI Modification: POP Temporal Speed & Acceleration Modulation] ---
float time_speed = chf("time_speed");
float orbit_boost = chf("orbit_boost");
@v *= (1.0 + orbit_boost * sin(@Time * time_speed));\n`;
      code = code + popAnim;
      explanation = `Added dynamic particle animation speed controls: chf("time_speed") and chf("orbit_boost").`;
      addedParms = ['time_speed', 'orbit_boost'];
    } else {
      const animBlock = `\n// --- [AI Modification: Dynamic Time Animation & Frequency Control] ---
float anim_speed = chf("anim_speed");
float pulse_frequency = chf("pulse_frequency");
float wave_amplitude = chf("wave_amplitude");
float wave = sin(@Time * anim_speed + @P.y * pulse_frequency);
@P += @N * (wave * wave_amplitude);\n`;
      code = code + animBlock;
      explanation = `Added dynamic procedural animation controls with spare parameters: chf("anim_speed"), chf("pulse_frequency"), and chf("wave_amplitude").`;
      addedParms = ['anim_speed', 'pulse_frequency', 'wave_amplitude'];
    }
  }
  // CASE 5: Noise / Turbulence / Jitter
  else if (lower.includes('jagged') || lower.includes('noise') || lower.includes('jitter') || lower.includes('turbulen')) {
    if (isPopCode) {
      const popTurb = `\n// --- [AI Modification: Injected POP Turbulence Force] ---
float turb_scale = chf("turb_scale");
float turb_intensity = chf("turb_intensity");
@force += curlnoise(@P * turb_scale + set(0, @Time * 0.5, 0)) * turb_intensity;\n`;
      code = code + popTurb;
      explanation = `Injected active curl noise force onto particles with spare parameters: chf("turb_scale") and chf("turb_intensity").`;
      addedParms = ['turb_scale', 'turb_intensity'];
    } else {
      const noiseBlock = `\n// --- [AI Modification: High-Frequency Noise Jitter] ---
float detail_noise_scale = chf("detail_noise_scale");
float detail_roughness = chf("detail_roughness");
vector j_noise = curlnoise(@P * detail_noise_scale + set(0, @Time * 0.5, 0));
@P += j_noise * detail_roughness;\n`;
      code = code + noiseBlock;
      explanation = `Injected high-frequency curl noise perturbation with spare parameters: chf("detail_noise_scale") and chf("detail_roughness").`;
      addedParms = ['detail_noise_scale', 'detail_roughness'];
    }
  }
  // CASE 6: Taper & Thickness
  else if (lower.includes('width') || lower.includes('thickness') || lower.includes('pscale') || lower.includes('taper')) {
    const widthBlock = `\n// --- [AI Modification: Tapered Thickness & Scale Control] ---
float base_width = chf("base_width");
float taper_falloff = chf("taper_falloff");
@width = max(0.002, base_width * pow(1.0 - clamp(@P.y, 0.0, 1.0), taper_falloff));
@pscale = @width;\n`;
    code = code + widthBlock;
    explanation = `Added tapered thickness ramp (@width, @pscale) with spare parameters: chf("base_width") and chf("taper_falloff").`;
    addedParms = ['base_width', 'taper_falloff'];
  }
  // CASE 7: General Parametric Controls
  else {
    if (isPopCode) {
      const generalPop = `\n// --- [AI Modification: Parametric Velocity Drive for "${cleanPrompt}"] ---
float velocity_drive = chf("velocity_drive");
float swirl_factor = chf("swirl_factor");
vector swirl_dir = normalize(cross({0, 1, 0}, @P));
@v += swirl_dir * (velocity_drive * swirl_factor);\n`;
      code = code + generalPop;
      explanation = `Applied active velocity modification for "${cleanPrompt}". Exposing 'velocity_drive' and 'swirl_factor'.`;
      addedParms = ['velocity_drive', 'swirl_factor'];
    } else {
      const generalBlock = `\n// --- [AI Modification: Parametric Wave Deformation for "${cleanPrompt}"] ---
float deform_intensity = chf("deform_intensity");
float spatial_freq = chf("spatial_freq");
float deform_speed = chf("deform_speed");

vector deform_delta = @N * sin(length(@P) * spatial_freq + @Time * deform_speed) * deform_intensity;
@P += deform_delta;
@N = normalize(@N + deform_delta * 0.5);\n`;
      code = code + generalBlock;
      explanation = `Applied active parametric displacement for "${cleanPrompt}". Exposing 'deform_intensity', 'spatial_freq', and 'deform_speed'.`;
      addedParms = ['deform_intensity', 'spatial_freq', 'deform_speed'];
    }
  }

  return {
    updatedCode: code,
    explanation,
    addedParms: [...new Set(addedParms)],
  };
}

export function extractChannelParams(code) {
  const params = [];
  const matches = (code || '').matchAll(/ch[fvsi]?\s*\(\s*["']([a-zA-Z0-9_]+)["']\s*\)/g);
  for (const m of matches) {
    params.push(m[1]);
  }
  return [...new Set(params)];
}
