# Disclaimer & Legal Notice — KV Studio (v1.0.0)

**Please read this carefully before installing, running, modifying, or distributing KV Studio.**

---

## 1. Artist Workflow Tool — Lawful Purpose Statement
KV Studio was created by **Kahan Vala** purely as a free, open-source productivity and R&D companion for **3D, VFX, CG, and Houdini artists** to organize visual node ideas, track shots, browse VEX snippets, preview HDRI lighting, and save time during daily production and learning workflows.

- **No Illegal Activity / No Circumvention:** This software is strictly lawful. It does **not** include any cracks, keygens, license bypasses, DRM circumvention, unauthorized scraping tools, or malware.
- **Standard Scripting Only:** Live integration with Houdini uses a transparent, plain-text Python script (`houdini_vex_gen_bridge.py`) that the user manually runs inside their own licensed copy of Houdini via Houdini's official `hou` Python API over `localhost` (`127.0.0.1:1881`), or falls back cleanly to standard clipboard copy/paste.
- **Zero Cloud Tracking / Zero Hidden Telemetry:** KV Studio runs locally on your machine. It does not collect, sell, or transmit your personal data, `.hip` scenes, or proprietary studio assets to external servers. (Optional features like external video link embeds or optional local LLM URLs only connect to endpoints you explicitly choose.)

---

## 2. No Affiliation / Trademark Notice
- **KV Studio** is an independent open-source project and is **not** affiliated with, authorized by, sponsored by, or endorsed by **Side Effects Software Inc. (SideFX / Houdini)**, Adobe, YouTube, Vimeo, Dailymotion, or any other company.
- Product names, file extensions (`.hip`, `.rat`, `.hdr`, `.obj`, `.blend`, etc.), and brand names mentioned in the app or documentation belong to their respective trademark owners and are referenced solely for compatibility and artist workflow context.

---

## 3. Early Release Warning (Version 1.0.0)
> **Important Notice:** This is the **very first public version (`v1.0.0`)** of KV Studio.

Because this is an initial release:
- **Bugs & Glitches:** You may encounter UI bugs, broken edge cases, incomplete node behaviors, or crashes.
- **Performance Issues:** Large canvases, heavy node graphs, high-resolution embedded media, or the local SQLite database initialization may cause lag or elevated memory/CPU usage depending on your hardware.
- **Unexpected Behavior:** Features may behave differently than expected across different Windows setups, Houdini versions, or GPU drivers.

**Always back up your Houdini `.hip` files, project folders, and important data** before relying on any generated code or automated node-building workflow in active production.

---

## 4. Open-Source License & Limitation of Liability
KV Studio is open-source software licensed under the **MIT License** (see [`LICENSE`](./LICENSE)).

By downloading, installing, compiling, or running KV Studio, you agree that:
1. The software is provided **"AS IS"**, without warranty of any kind, express or implied.
2. Neither the author (**Kahan Vala**) nor any contributors shall be held liable for any claim, damages, lost work, corrupted scene files, missed deadlines, third-party copyright/platform issues caused by user-embedded links/files, or any other liability arising from the use or misuse of this software.
3. Users are solely responsible for ensuring that any third-party HDRIs, media links, files, or AI-generated VEX snippets they import or run comply with their studio policies, local laws, and third-party terms of service.
