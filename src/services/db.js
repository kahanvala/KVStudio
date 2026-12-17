import initSqlJs from 'sql.js';

let dbInstance = null;
let isInitializing = false;
let initPromise = null;

// User codes cached in memory & synced with Electron / localStorage
let cachedMyCodes = [];

export async function initDatabase() {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      let SQL;
      if (window.electronAPI?.getWasmBuffer) {
        const wasmBuf = await window.electronAPI.getWasmBuffer();
        if (wasmBuf) {
          SQL = await initSqlJs({
            wasmBinary: wasmBuf,
          });
        }
      }

      if (!SQL) {
        SQL = await initSqlJs({
          locateFile: (file) => `./${file}`,
        });
      }

      let uint8Array;
      if (window.electronAPI?.getDatabaseBuffer) {
        const directBuf = await window.electronAPI.getDatabaseBuffer();
        if (directBuf) {
          uint8Array = new Uint8Array(directBuf);
        }
      }

      if (!uint8Array) {
        // Fetch the binary SQLite database file
        const response = await fetch('./vex_library.db');
        if (!response.ok) {
          throw new Error(`Failed to load vex_library.db: ${response.statusText}`);
        }
        const buffer = await response.arrayBuffer();
        uint8Array = new Uint8Array(buffer);
      }

      dbInstance = new SQL.Database(uint8Array);
      console.log('VEX SQLite Database loaded successfully!');

      // Load user saved codes
      await loadUserCodesFromStorage();

      return dbInstance;
    } catch (err) {
      console.error('Error initializing SQLite DB:', err);
      // Fallback empty database if file fails to fetch
      const SQL = await initSqlJs({ locateFile: (file) => `./${file}` });
      dbInstance = new SQL.Database();
      createFallbackSchema(dbInstance);
      return dbInstance;
    }
  })();

  return initPromise;
}

function createFallbackSchema(db) {
  db.run(`
    CREATE TABLE IF NOT EXISTS vex_snippets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      context TEXT NOT NULL,
      node_type TEXT NOT NULL,
      run_over TEXT NOT NULL,
      purpose TEXT NOT NULL,
      description TEXT NOT NULL,
      code TEXT NOT NULL,
      inputs TEXT,
      outputs TEXT,
      instructions TEXT,
      tags TEXT,
      is_favorite INTEGER DEFAULT 0,
      is_curated INTEGER DEFAULT 1
    );
    CREATE TABLE IF NOT EXISTS my_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      prompt TEXT,
      category TEXT,
      context TEXT,
      node_type TEXT,
      run_over TEXT,
      purpose TEXT,
      description TEXT,
      code TEXT NOT NULL,
      inputs TEXT,
      outputs TEXT,
      instructions TEXT,
      tags TEXT,
      is_favorite INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
}

async function loadUserCodesFromStorage() {
  try {
    if (window.electronAPI?.loadUserSnippets) {
      const userSnippets = await window.electronAPI.loadUserSnippets();
      if (Array.isArray(userSnippets) && userSnippets.length > 0) {
        cachedMyCodes = userSnippets;
        return;
      }
    }
    const local = localStorage.getItem('vex_my_codes');
    if (local) {
      cachedMyCodes = JSON.parse(local);
    }
  } catch (e) {
    console.warn('Could not load user snippets:', e);
  }
}

async function persistUserCodes() {
  try {
    localStorage.setItem('vex_my_codes', JSON.stringify(cachedMyCodes));
    if (window.electronAPI?.saveUserSnippets) {
      await window.electronAPI.saveUserSnippets(cachedMyCodes);
    }
  } catch (e) {
    console.warn('Could not persist user snippets:', e);
  }
}

export async function getTotalSnippetCount() {
  const db = await initDatabase();
  try {
    const res = db.exec('SELECT count(*) FROM vex_snippets');
    if (res.length > 0 && res[0].values.length > 0) {
      return res[0].values[0][0];
    }
  } catch (e) {
    console.error('Error fetching total count:', e);
  }
  return 10000;
}

export const CATEGORY_TOTALS = {
  'ALL': 10000,
  'Cosmic & Sci-Fi': 800,
  'Nature & Weather': 800,
  'Particles (POPs)': 800,
  'Procedural & Biological': 800,
  'Molding': 750,
  'Energy & Magic': 750,
  'ASMR & Satisfying': 750,
  'Geometry Manipulation': 750,
  'Dynamics (DOPs)': 750,
  'Destruction & Impact': 700,
  'Deformers & Noise': 650,
  'Fluids & Liquids': 600,
  'Volumetrics & Fields': 550,
  'Camera & Vectors': 275,
  'Math & Trigonometry': 275,
};

export const INDEXED_TOTALS = {
  'ALL': 10000,
  'Cosmic & Sci-Fi': 800,
  'Nature & Weather': 800,
  'Particles (POPs)': 800,
  'Procedural & Biological': 800,
  'Molding': 750,
  'Energy & Magic': 750,
  'ASMR & Satisfying': 750,
  'Geometry Manipulation': 750,
  'Dynamics (DOPs)': 750,
  'Destruction & Impact': 700,
  'Deformers & Noise': 650,
  'Fluids & Liquids': 600,
  'Volumetrics & Fields': 550,
  'Camera & Vectors': 275,
  'Math & Trigonometry': 275,
};

export const CONTEXT_COUNTS = {
  'ALL': { 'ALL': 10000, 'SOPs': 8450, 'POPs': 800, 'DOPs': 750, 'CHOPs': 0 },
  'Molding': { 'ALL': 750, 'SOPs': 750, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Cosmic & Sci-Fi': { 'ALL': 800, 'SOPs': 800, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Energy & Magic': { 'ALL': 750, 'SOPs': 750, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Nature & Weather': { 'ALL': 800, 'SOPs': 800, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'ASMR & Satisfying': { 'ALL': 750, 'SOPs': 750, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Procedural & Biological': { 'ALL': 800, 'SOPs': 800, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Geometry Manipulation': { 'ALL': 750, 'SOPs': 750, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Particles (POPs)': { 'ALL': 800, 'SOPs': 0, 'POPs': 800, 'DOPs': 0, 'CHOPs': 0 },
  'Dynamics (DOPs)': { 'ALL': 750, 'SOPs': 0, 'POPs': 0, 'DOPs': 750, 'CHOPs': 0 },
  'Destruction & Impact': { 'ALL': 700, 'SOPs': 700, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Fluids & Liquids': { 'ALL': 600, 'SOPs': 600, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Deformers & Noise': { 'ALL': 650, 'SOPs': 650, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Volumetrics & Fields': { 'ALL': 550, 'SOPs': 550, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Camera & Vectors': { 'ALL': 275, 'SOPs': 275, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
  'Math & Trigonometry': { 'ALL': 275, 'SOPs': 275, 'POPs': 0, 'DOPs': 0, 'CHOPs': 0 },
};

export function getFolderCount(category = 'ALL', context = 'ALL') {
  const catKey = category && category !== '' ? category : 'ALL';
  const ctxKey = context && context !== '' ? context : 'ALL';
  if (CONTEXT_COUNTS[catKey] && CONTEXT_COUNTS[catKey][ctxKey] !== undefined) {
    return CONTEXT_COUNTS[catKey][ctxKey];
  }
  return CATEGORY_TOTALS[catKey] || 10000;
}

export async function getSearchCount({ query = '', context = '', category = '' }) {
  const cleanQ = query ? query.trim() : '';
  const idMatch = cleanQ.replace(/^#/, '').match(/^(\d+)$/);
  if (idMatch) {
    const id = parseInt(idMatch[1], 10);
    return id >= 1 && id <= 10000 ? 1 : 0;
  }

  const db = await initDatabase();
  let sql = 'SELECT count(*) FROM vex_snippets WHERE 1=1';
  const params = [];

  if (context && context !== 'ALL') {
    sql += ' AND context = ?';
    params.push(context);
  }

  if (category && category !== 'ALL') {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (cleanQ) {
    const term = `%${cleanQ}%`;
    sql += ' AND (title LIKE ? OR tags LIKE ? OR purpose LIKE ? OR code LIKE ?)';
    params.push(term, term, term, term);
  }

  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    let count = 0;
    if (stmt.step()) {
      count = stmt.get()[0];
    }
    stmt.free();
    return count;
  } catch (e) {
    console.error('Count query error:', e);
    return getFolderCount(category, context);
  }
}

export async function getCategories() {
  const db = await initDatabase();
  try {
    const res = db.exec('SELECT name, description, icon, sort_order, count FROM categories ORDER BY sort_order ASC');
    if (res.length > 0) {
      return res[0].values.map((v) => ({
        name: v[0],
        description: v[1],
        icon: v[2],
        sort_order: v[3],
        count: v[4] || CATEGORY_TOTALS[v[0]] || 700,
        indexedCount: v[4] || CATEGORY_TOTALS[v[0]] || 700,
      }));
    }
  } catch (e) {
    console.error('Error fetching categories:', e);
  }
  return [
    { name: 'Molding', description: 'CNC contours, fibrous tendrils, origami and resin pooling.', icon: 'Layers', count: 750 },
    { name: 'Cosmic & Sci-Fi', description: 'Black holes, supernovas, portals and wormholes.', icon: 'Sparkles', count: 800 },
    { name: 'Energy & Magic', description: 'Lightning strikes, plasma arcs, energy shields and runes.', icon: 'Zap', count: 750 },
    { name: 'Nature & Weather', description: 'Tornadoes, tsunamis, volcanic eruptions and auroras.', icon: 'Cloud', count: 800 },
    { name: 'ASMR & Satisfying', description: 'Kinetic sand slicing, viscous slime and ferrofluid.', icon: 'Layers', count: 750 },
    { name: 'Procedural & Biological', description: 'Voxelization, plexus networks, veins and Mandelbulbs.', icon: 'Box', count: 800 },
    { name: 'Geometry Manipulation', description: 'Point relaxation, polyextrude insets and shrinkwraps.', icon: 'Box', count: 750 },
    { name: 'Particles (POPs)', description: 'Black hole swarms, boids flocking and particle drag.', icon: 'Sparkles', count: 800 },
    { name: 'Dynamics (DOPs)', description: 'RBD glue breakage, vellum tear and fluid tension.', icon: 'Cpu', count: 750 },
    { name: 'Destruction & Impact', description: 'Glass shattering, craters, wood splinters and metal tearing.', icon: 'Cpu', count: 700 },
    { name: 'Fluids & Liquids', description: 'Water crowns, ink bleed, boiling bubbles and smoke.', icon: 'Droplets', count: 600 },
    { name: 'Deformers & Noise', description: 'Geometry displacement, curl noise, spirals and morphs.', icon: 'Activity', count: 650 },
    { name: 'Volumetrics & Fields', description: 'Volume gradients, VDB morphology and smoke fields.', icon: 'Cloud', count: 550 },
    { name: 'Camera & Vectors', description: 'Frustum culling, screen UVs and look-at heading matrices.', icon: 'Camera', count: 275 },
    { name: 'Math & Trigonometry', description: 'Quaternion slerp, barycentrics and Catmull-Rom splines.', icon: 'Binary', count: 275 },
  ];
}

export async function searchSnippets({ query = '', context = '', category = '', limit = 50, offset = 0 }) {
  const db = await initDatabase();

  // 1. Direct ID match -> Jump directly into 10,000 indexed recipes
  if (query && query.trim()) {
    const idMatch = query.trim().replace(/^#/, '').match(/^(\d+)$/);
    if (idMatch) {
      const numericId = parseInt(idMatch[1], 10);
      if (numericId >= 1 && numericId <= 10000) {
        try {
          const stmt = db.prepare('SELECT id, title, category, context, node_type, run_over, purpose, description, code, inputs, outputs, instructions, tags, is_favorite, is_curated FROM vex_snippets WHERE id = ?');
          stmt.bind([numericId]);
          const results = [];
          if (stmt.step()) {
            const row = stmt.get();
            results.push({
              id: row[0],
              title: row[1],
              category: row[2],
              context: row[3],
              node_type: row[4],
              run_over: row[5],
              purpose: row[6],
              description: row[7],
              code: row[8],
              inputs: tryParseJson(row[9], ['Input Geometry']),
              outputs: tryParseJson(row[10], ['Final Mesh']),
              instructions: row[11],
              tags: row[12],
              is_favorite: Boolean(row[13]),
              is_curated: Boolean(row[14]),
            });
          }
          stmt.free();
          return results;
        } catch (e) {
          console.error('ID search error:', e);
        }
      }
    }
  }

  // 2. Browsing and Search -> 10,000 Curated Production Recipes
  let sql = `
    SELECT
      id,
      title,
      category,
      context,
      node_type,
      run_over,
      purpose,
      description,
      code,
      inputs,
      outputs,
      instructions,
      tags,
      is_favorite,
      is_curated
    FROM vex_snippets
    WHERE 1=1
  `;
  const params = [];

  if (context && context !== 'ALL') {
    sql += ' AND context = ?';
    params.push(context);
  }

  if (category && category !== 'ALL') {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (query && query.trim()) {
    const term = `%${query.trim()}%`;
    sql += ' AND (title LIKE ? OR tags LIKE ? OR purpose LIKE ? OR code LIKE ?)';
    params.push(term, term, term, term);
  }

  sql += ' ORDER BY id ASC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  try {
    const stmt = db.prepare(sql);
    stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      const row = stmt.get();
      results.push({
        id: row[0],
        title: row[1],
        category: row[2],
        context: row[3],
        node_type: row[4],
        run_over: row[5],
        purpose: row[6],
        description: row[7],
        code: row[8],
        inputs: tryParseJson(row[9], ['Input Geometry']),
        outputs: tryParseJson(row[10], ['Final Mesh']),
        instructions: row[11],
        tags: row[12],
        is_favorite: Boolean(row[13]),
        is_curated: Boolean(row[14]),
      });
    }
    stmt.free();
    return results;
  } catch (err) {
    console.error('SQL query error:', err);
    return [];
  }
}

export async function getSnippetsByFolder(category, context = '', limit = 100) {
  return searchSnippets({ category, context, limit });
}

export async function getSnippetById(id) {
  const db = await initDatabase();
  try {
    const stmt = db.prepare('SELECT id, title, category, context, node_type, run_over, purpose, description, code, inputs, outputs, instructions, tags, is_favorite, is_curated FROM vex_snippets WHERE id = ?');
    stmt.bind([id]);
    if (stmt.step()) {
      const row = stmt.get();
      stmt.free();
      return {
        id: row[0],
        title: row[1],
        category: row[2],
        context: row[3],
        node_type: row[4],
        run_over: row[5],
        purpose: row[6],
        description: row[7],
        code: row[8],
        inputs: tryParseJson(row[9], ['Input Geometry']),
        outputs: tryParseJson(row[10], ['Final Mesh']),
        instructions: row[11],
        tags: row[12],
        is_favorite: Boolean(row[13]),
        is_curated: Boolean(row[14]),
      };
    }
    stmt.free();
  } catch (e) {
    console.error('getSnippetById error:', e);
  }
  return null;
}

// My Codes (User Saved & AI-generated Snippets)
export async function getMyCodes() {
  if (cachedMyCodes.length === 0) {
    await loadUserCodesFromStorage();
  }
  return [...cachedMyCodes];
}

export async function saveToMyCodes(snippet) {
  const newSnippet = {
    id: 'user_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    title: snippet.title || 'Untitled VEX Generation',
    prompt: snippet.prompt || '',
    category: snippet.category || 'Deformers & Noise',
    context: snippet.context || 'SOPs',
    node_type: snippet.node_type || 'Attribute Wrangle',
    run_over: snippet.run_over || 'Points',
    purpose: snippet.purpose || 'Custom AI-generated Houdini VEX script.',
    description: snippet.description || snippet.purpose || '',
    code: snippet.code,
    inputs: Array.isArray(snippet.inputs) ? snippet.inputs : ['Input Geometry'],
    outputs: Array.isArray(snippet.outputs) ? snippet.outputs : ['Final Mesh'],
    instructions: snippet.instructions || 'Suggested node Setup ➔ Attribute Wrangle connects the Final Mesh.',
    tags: snippet.tags || 'custom,ai-generated',
    is_favorite: Boolean(snippet.is_favorite),
    created_at: new Date().toISOString(),
    is_user_saved: true,
  };

  cachedMyCodes.unshift(newSnippet);
  await persistUserCodes();
  return newSnippet;
}

export async function toggleFavorite(id, isMyCode = false) {
  if (isMyCode || String(id).startsWith('user_')) {
    const idx = cachedMyCodes.findIndex((c) => String(c.id) === String(id));
    if (idx !== -1) {
      cachedMyCodes[idx].is_favorite = !cachedMyCodes[idx].is_favorite;
      await persistUserCodes();
      return cachedMyCodes[idx].is_favorite;
    }
  } else {
    const db = await initDatabase();
    try {
      db.run('UPDATE vex_snippets SET is_favorite = NOT is_favorite WHERE id = ?', [id]);
      const res = db.exec('SELECT is_favorite FROM vex_snippets WHERE id = ?', [id]);
      if (res.length > 0 && res[0].values.length > 0) {
        return Boolean(res[0].values[0][0]);
      }
    } catch (e) {
      console.error('toggleFavorite error:', e);
    }
  }
  return false;
}

export async function updateMyCode(id, data) {
  const idx = cachedMyCodes.findIndex((c) => String(c.id) === String(id));
  if (idx !== -1) {
    cachedMyCodes[idx] = { ...cachedMyCodes[idx], ...data, updated_at: new Date().toISOString() };
    await persistUserCodes();
    return cachedMyCodes[idx];
  }
  return null;
}

export async function deleteMyCode(id) {
  cachedMyCodes = cachedMyCodes.filter((c) => String(c.id) !== String(id));
  await persistUserCodes();
  return true;
}

function tryParseJson(str, defaultVal) {
  if (!str) return defaultVal;
  try {
    return JSON.parse(str);
  } catch {
    return defaultVal;
  }
}
