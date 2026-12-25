# KV Studio (v1.0.0) — Open-Source Procedural VFX & Houdini Workflow Suite

**Authored by Kahan Vala** | Licensed under the [MIT License](./LICENSE)

KV Studio is a free, open-source desktop workspace built for **Houdini, VFX, CG, and Technical Artists** to save time in daily lookdev, R&D, shot tracking, node planning, and VEX scripting workflows. It combines an infinite **Procedural Canvas**, a **Project & Shot Tracker**, an offline **VEX Snippet Library**, an **AI VEX Generator** (local GPU LLM or offline AST fallback), a **4K HDRI & RAT Environment Inspector**, and a **Houdini Live Bridge** inside a multi-tab desktop app.

---

> ### ⚠️ Early Release Notice (`v1.0.0`)
> This is the **very first public version (`v1.0.0`)** of KV Studio.
> Because it is an initial release, it **may contain bugs, UI glitches, performance issues, and features that do not work as expected** across every system or Houdini setup.
> Please **back up your Houdini `.hip` files and project data** before using it in active production, and feel free to open issues or pull requests to help improve it!

---

## ✨ What Is Included

### 1. KV Studio Canvas (Infinite Procedural Node & Reference Board)
- Browser-style multi-tab interface (`+` to open extra Canvas, Tracker, VEX, HDRI, or AI Generator tabs).
- **SOP / DOP / POP Wrangle Nodes**: Wire outputs to inputs, change node accent colors, customize wire colors, select/delete wires, and inspect code.
- **8-Direction Resizing & Magnetic Backdrop Snap**: Resize any node, backdrop container, or reference card from all 8 edges/corners. Dragging any node near a Backdrop Container highlights a magnetic snap zone and locks the node cleanly inside; moving the backdrop moves all contained nodes together.
- **8 Built-In Creative & Pipeline Nodes**:
  - **Sketch Pen Node**: Interactive HTML5 drawing pad (`Pen`, `Neon`, `Chalk`, `Dash`, `Erase`) with custom colors, thickness slider, undo, clear, and PNG snapshot export.
  - **Link Embed Node**: Supports **YouTube** (watch, shorts, live, `youtu.be`), **Vimeo**, **Dailymotion**, **X (Twitter)**, **LinkedIn**, **Instagram**, **TikTok**, **ArtStation**, **Behance**, **GitHub**, and general URLs with embedded player / rich preview cards and browser launch.
  - **File Embed Node**: Native file picker & drag-and-drop for local VFX pipeline assets (`.hip`, `.bgeo`, `.obj`, `.fbx`, `.abc`, `.usd`, `.blend`, `.hdr`, `.rat`, `.mp4`, `.mkv`, `.mov`, `.pdf`, `.txt`, `.wav`, `.mp3`, etc.) with inline previews and **"Open App"** launcher.
  - **Paint Board Node**: Interactive painting canvas (`Pencil`, `Brush`, `Spray`, `Marker`, `Eraser`) with custom colors, brush size, alpha/opacity slider, undo, clear, and PNG export.
  - **Solid Shapes & Outline Shapes Nodes**: `Circle`, `Square`, `Triangle`, `Hexagon`, `Star`, `Diamond`, `Arrow`, and `Line` (filled or wireframe outline with color & stroke-width controls).
  - **Rich Notes Node**: Formatted notes with font family, size, color, bold, underline, strikethrough, and alignment.
  - **Backdrop Container Node**: Resizable, color-customizable grouping frame with editable titles and magnetic node snapping.
- **Full Houdini Canvas Push & Parameter Window UI**: Clicking **Push to Houdini** exports ALL canvas nodes (wrangles, sketches, paints, shapes, outlines, notes + `hou.StickyNote`, links, files), Backdrop Containers (`hou.NetworkBox`), and wires into `/obj/kv_canvas_network`. Every KV Studio node inside Houdini includes a custom **`KV Studio Window`** Parameter Interface (`ParmTemplateGroup`) directly inside Houdini's Parameter Window with interactive Qt preview/drawing/shape/file/link actions.
- **Priority & Department Signal Badges**: Tag any node with status/department signals (`Critical`, `High`, `Medium`, `Low`, `Error`, `For Director`, `For Producer`, `For Editor`, `For VFX Artist`, `For CG Artist`, `For Animators`, `For Coloring Dept`, `For Rigging Dept`).
- **Clipboard Image Paste**: Paste reference screenshots (`Ctrl + V`) directly onto the board.

#### Canvas Shortcuts
| Shortcut | Action |
| :--- | :--- |
| `LMB Drag` (empty background) | Marquee box-select multiple nodes, containers & wires |
| `Ctrl + A` | Select all nodes, containers & wires |
| `Alt + Left Mouse Drag` | Pan across the infinite canvas |
| `Ctrl + Left Mouse Drag` / `Mouse Wheel` | Zoom in / out |
| `Ctrl + S` | Open Search All Available Nodes modal |
| `Ctrl + Z` | Undo last canvas action |
| `Ctrl + R` or `Ctrl + Y` | Redo |
| `Delete` / `Backspace` | Delete selected node, wire, note, reference, or container |

### 2. Project & Shot Tracker
- 5 pre-built VFX project templates (`Meteor Strike`, `Cyber Crash`, `Ocean Tsunami`, `Portal Magic`, `Organic Bio`), each with tailored Kanban tasks and a **readymade Procedural Canvas node setup template** you can open or reset anytime.
- Create new projects from any starter template, delete any project or task, manage shot codes, frame ranges, and FPS.

### 3. VEX Library & AI VEX Generator
- Embedded **SQLite (`sql.js`) VEX database** searchable offline across SOPs, POPs, DOPs, and CHOPs.
- Syntax-highlighted VEX editor + AI Copilot supporting local **Ollama** / **llama.cpp** models (`127.0.0.1:11434` / `127.0.0.1:8080`) as well as a built-in **Offline Neural AST Engine** when no external LLM server is running.
- Send any VEX snippet directly to the Procedural Canvas or push to Houdini.

### 4. 4K HDRI Library & 360° Environment Inspector
- Interactive 360° panorama inspector with EV exposure slider, zoom, auto-rotate, `.HDR` and `.RAT` export dialogs, and one-click push to a Houdini Dome Light (or clipboard fallback).
- *(Note: The full pre-bundled 4K HDRI / `.RAT` asset pack is included in the compiled Windows installer on **GitHub Releases** rather than inside raw git history due to GitHub file size limits.)*

---

## 📦 How to Install (Windows End Users)

1. Go to the **[GitHub Releases](https://github.com/kahanvala/KVStudio/releases)** page and download **`KV Studio Setup.exe`** (and optionally **`KV Studio.bat`**) from release **`v1.0.0`**.
2. Double-click **`KV Studio Setup.exe`** (or run `KV Studio.bat`).
3. In the custom KV Studio installer window:
   - Choose your installation directory (default: `D:\KV Studio`, or click **Browse...** to select any folder).
   - Click **INSTALL KV STUDIO NOW**.
4. Once installation completes, click **LAUNCH KV STUDIO** (or use the Desktop shortcut / `KV Studio.bat` anytime).

> **Note:** On Windows, SmartScreen may show a standard "Unknown Publisher" prompt for unsigned community executables. Always verify you downloaded the installer directly from this official GitHub repository.

---

## ⚙️ How to Setup

### A. Houdini Live Bridge Setup (Optional, for 1-Click Node Creation)
KV Studio can push VEX wrangles, SOP/POP/DOP/Pyro/Vellum/FLIP setups, spare parameters, and HDRI dome lights directly into a running Houdini session:
1. Open **SideFX Houdini** and open the **Python Shell** (or create a custom Shelf Tool / `123.py` startup script).
2. Run [`houdini_vex_gen_bridge.py`](./houdini_vex_gen_bridge.py) inside Houdini's Python environment (e.g., `exec(open(r"path/to/houdini_vex_gen_bridge.py").read())`).
3. The script starts a local daemon thread listening on **`127.0.0.1:1881`**.
4. In KV Studio, click **Houdini Push** or **Push to Houdini**. If Houdini isn't connected, KV Studio automatically copies the VEX/Python payload to your clipboard so you can paste it manually.

### B. Local GPU AI Setup (Optional)
KV Studio works offline out of the box using its built-in AST VEX generator, and can optionally connect to a local LLM:
- **Ollama**: Install Ollama locally and pull a coding model such as:
  ```bash
  ollama run qwen2.5-coder:7b
  ```
- Open **Settings** inside KV Studio to confirm endpoint URL (`http://127.0.0.1:11434`), model name, and Houdini bridge port (`1881`).

### C. Running & Building from Source (Developers)
**Prerequisites:** Node.js (v18+ recommended), npm, and Python 3.10+ (for rebuilding the SQLite VEX database).

```bash
# 1. Clone this repository
git clone https://github.com/kahanvala/KVStudio.git
cd KVStudio

# 2. Install Node dependencies
npm install

# 3. Generate the offline VEX SQLite database (public/vex_library.db)
npm run build:db

# 4. Run in development mode (Vite + Electron)
npm run dev

# 5. Build production bundle & Windows installer
npm run build
```

---

## 🔧 How It Works (Architecture)

1. **Desktop Shell (`electron/main.js`, `electron/preload.js`, `electron/installer.html`)**:
   - Electron renders the React + Vite frontend in a borderless dark `#000000` / `#fab50d` window and enforces local user-data persistence without cloud dependencies.
   - When launched as Setup (`--setup` / `Setup.exe`), `main.js` displays `installer.html` to deploy files, create `KV Studio.bat`, and generate a Desktop shortcut.
2. **Frontend Workspace (`src/App.jsx`, `src/components/*`)**:
   - Multi-tab state manager coordinating `CanvasView.jsx`, `ProjectTrackerView.jsx`, `HdriGeneratorView.jsx`, `FullLibraryView.jsx`, `CodeEditor.jsx`, `NodeSetupViewer.jsx`, and `AiChatCopilot.jsx`.
   - Canvas state, tabs, and user snippets persist locally via `localStorage` and local app storage.
3. **Offline VEX Database (`src/services/db.js`, `scripts/build_compressed_1m_db.py`)**:
   - Uses `sql.js` (SQLite compiled to WebAssembly via `public/sql-wasm.wasm`) to query indexed VEX snippets locally in milliseconds.
4. **Houdini TCP Bridge (`houdini_vex_gen_bridge.py`)**:
   - Listens on `127.0.0.1:1881`, parses JSON node/VEX payloads from Electron IPC, schedules UI callbacks via `hou.ui.postEventCallback`, builds nodes/networks using Houdini's official `hou` Python API, and exposes spare parameters (`chf`, `chv`, `chi`, etc.).

---

## ⚖️ Disclaimer, Lawful Use & Open-Source Notice

Please read [`DISCLAIMER.md`](./DISCLAIMER.md), [`NOTICE`](./NOTICE), and [`LICENSE`](./LICENSE) for full legal details. In summary:

- **Made Strictly for Artists & Lawful Workflows:** KV Studio was built purely to help VFX, CG, and Houdini artists organize workflows and save time. It **does not** break any laws, bypass software licenses, crack DRM, or modify proprietary software binaries.
- **No Affiliation:** KV Studio is an independent community project by **Kahan Vala** and is **not affiliated with, endorsed by, or sponsored by Side Effects Software Inc. (SideFX® / Houdini®)** or any third-party platform (YouTube, Vimeo, Dailymotion, etc.). All trademarks belong to their respective owners.
- **Open Source (MIT License) & "AS IS" Warranty Disclaimer:** This repository is released publicly under the [MIT License](./LICENSE). The software is provided **"AS IS"**, without any warranty of any kind, and the author accepts no liability for bugs, crashes, data loss, lost production time, or third-party content embedded/used by end users.
- **First Version (`v1.0.0`) Caveat:** Expect bugs, performance limitations, and rough edges—please test safely and keep backups!

---

## 🤝 Contributing

Contributions, bug reports, VEX algorithm additions, and UI/performance optimizations are welcome!
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/my-improvement`)
3. Commit your changes and open a Pull Request

---

*Built for the VFX community by **Kahan Vala**.*
