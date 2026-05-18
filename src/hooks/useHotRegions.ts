import { useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import type { Note } from "../lib/types";

/**
 * Reports the set of screen rectangles that should be click-interactive
 * to the Rust backend, which toggles OS-level click-through accordingly.
 *
 * Every note gets a rectangle (idle notes too, so a right-click can wake
 * them — that's the whole point), expanded by a small margin so the user
 * doesn't have to be pixel-perfect to hit an invisible idle note.
 */
const WAKE_MARGIN = 6;

export function useHotRegions(notes: Note[]) {
  useEffect(() => {
    const regions = notes.map((n) => ({
      x: Math.max(0, n.position.x - WAKE_MARGIN),
      y: Math.max(0, n.position.y - WAKE_MARGIN),
      w: n.position.width + WAKE_MARGIN * 2,
      h: n.position.height + WAKE_MARGIN * 2,
    }));

    // Fire-and-forget; ignore errors when running outside Tauri (e.g.
    // plain `vite` in a browser for quick UI iteration).
    invoke("set_hot_regions", { regions }).catch(() => {});
  }, [notes]);
}
