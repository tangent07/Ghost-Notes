import { useCallback, useRef, useState } from "react";
import type { NoteState } from "../lib/types";

/**
 * Implements the Ghost Notes interaction state machine.
 *
 * Spec mapping:
 *  - Single right-click           -> PREVIEW (text only, no panel)
 *  - Double right-click           -> EDIT (full glass card)
 *  - Double-click text in preview -> EDIT  (handled by the editor, calls toEdit)
 *  - Click outside / Esc          -> back to IDLE
 *
 * We detect single vs double right-click with a short timer: a second
 * contextmenu within DBL_MS promotes PREVIEW -> EDIT.
 */
const DBL_MS = 320;

export function useNoteState(initial: NoteState = "idle") {
  const [state, setState] = useState<NoteState>(initial);
  const lastRightClick = useRef<number>(0);
  const pendingPreview = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPending = () => {
    if (pendingPreview.current) {
      clearTimeout(pendingPreview.current);
      pendingPreview.current = null;
    }
  };

  /** Attach to onContextMenu of the note root. */
  const onContextMenu = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      const isDouble = now - lastRightClick.current < DBL_MS;
      lastRightClick.current = now;

      if (isDouble) {
        // Promote to full edit card immediately.
        clearPending();
        setState("edit");
        return;
      }

      // First right-click: tentatively show preview, but wait briefly
      // in case a second right-click upgrades it to edit.
      clearPending();
      pendingPreview.current = setTimeout(() => {
        setState((s) => (s === "edit" ? s : "preview"));
        pendingPreview.current = null;
      }, DBL_MS);
    },
    []
  );

  const toEdit = useCallback(() => {
    clearPending();
    setState("edit");
  }, []);

  const toIdle = useCallback(() => {
    clearPending();
    setState("idle");
  }, []);

  const toPreview = useCallback(() => {
    clearPending();
    setState("preview");
  }, []);

  return { state, onContextMenu, toEdit, toIdle, toPreview };
}
