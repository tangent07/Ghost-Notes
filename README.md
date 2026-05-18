# Ghost Notes — Phase 1

An invisible glass-card note layer for the Windows desktop.

## Status: Phase 1 complete (runnable)

Implemented:

- Transparent, always-on-top, click-through overlay (desktop fully usable;
  Rust hit-test poller toggles interactivity per note region)
- The three-state interaction model (idle / right-click Preview / double
  right-click Edit)
- **Liquid glass rendering**: SVG `feTurbulence` + `feDisplacementMap`
  refraction (genuine wavy optical distortion), animated specular sheen,
  chromatic prism rim, engraved text etched into the surface, deep tinted
  liquid body with polished lip — Apple-style "liquid glass"
- Glass tints: clear / blue / green / amber / purple
- NumPy-style independent block editor, Notepad++ tabs
- Grip-move, side/corner resize
- Hide Details: redacted black box on screen, real value copied
- SQLite plugin wired (Rust side) for Phase 3

Deferred per scope decision: right-drag move, system-wide keyword expansion, global quick-paste, screen-share hiding.

## Prerequisites (Windows)

1. **Node.js 18+** — https://nodejs.org
2. **Rust** — https://rustup.rs
3. **Tauri prerequisites** — Microsoft C++ Build Tools + WebView2 (preinstalled on Win11). See https://tauri.app/start/prerequisites/

## Run

```bash
npm install
npm run tauri:dev
```

### How the invisible overlay works (important)

The window is fullscreen, transparent, and **click-through by default** — your
desktop, taskbar, and other apps all work normally; clicks pass straight
through the empty areas. A Rust background thread tracks the cursor and, when
it enters a note's rectangle, turns click-through OFF so the note becomes
interactive; when the cursor leaves, it turns back ON.

In **dev mode** each idle note is marked with a bright cyan outline + a
"right-click here" label so you can find it. In a production build
(`npm run tauri:build`) these markers disappear and idle notes are fully
invisible per spec.

The first `tauri:dev` after this change recompiles the Rust side (adds the
`device_query` crate) — expect ~1–2 minutes once.

## Build a Windows installer

```bash
npm run tauri:build
```

Produces `.msi` and `.exe` (NSIS) installers in `src-tauri/target/release/bundle/`.

## Project layout

```
src/
  components/  GlassNote.tsx, BlockEditor.tsx
  hooks/       useNoteState (state machine), useDragMove, useResize
  lib/         types.ts (domain model), glass.ts (tint rendering)
  styles/      global.css (transparent window)
src-tauri/     Rust shell, tauri.conf.json (window flags), SQLite plugin
```

## Next: Phase 2 → 3

- Phase 2: tab add/rename/close, block reorder/add/delete, range-select for Hide Details
- Phase 3: SQLite persistence, autosave, multi-note management, crash recovery
