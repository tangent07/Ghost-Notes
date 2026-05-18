import { useCallback, useRef } from "react";
import type { NotePosition } from "../lib/types";

/**
 * Left-drag move via a grip strip (right-drag deferred per scope decision).
 * Designed so it can be swapped to right-button later by changing the
 * pointerdown button check + binding target.
 */
export function useDragMove(
  position: NotePosition,
  onChange: (p: NotePosition) => void
) {
  const origin = useRef<{ x: number; y: number; px: number; py: number } | null>(
    null
  );

  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      if (e.button !== 0) return; // left button only
      e.stopPropagation();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      origin.current = {
        x: e.clientX,
        y: e.clientY,
        px: position.x,
        py: position.y,
      };
    },
    [position.x, position.y]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!origin.current) return;
      const dx = e.clientX - origin.current.x;
      const dy = e.clientY - origin.current.y;
      onChange({
        ...position,
        x: Math.max(0, origin.current.px + dx),
        y: Math.max(0, origin.current.py + dy),
      });
    },
    [position, onChange]
  );

  const end = useCallback((e: React.PointerEvent) => {
    origin.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* capture may already be gone */
    }
  }, []);

  return { onPointerDown, onPointerMove, onPointerUp: end, onPointerCancel: end };
}
