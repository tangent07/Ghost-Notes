import { useCallback, useRef } from "react";
import type { NotePosition } from "../lib/types";

export type ResizeEdge =
  | "n"
  | "s"
  | "e"
  | "w"
  | "ne"
  | "nw"
  | "se"
  | "sw";

const MIN_W = 160;
const MIN_H = 90;

/**
 * Resize from any side or corner (spec: "dragging any side or corner").
 * Smooth with multiple notes because each note owns its own handler and
 * uses pointer capture, so events don't cross between cards.
 */
export function useResize(
  position: NotePosition,
  onChange: (p: NotePosition) => void
) {
  const start = useRef<{
    mx: number;
    my: number;
    pos: NotePosition;
    edge: ResizeEdge;
  } | null>(null);

  const begin = useCallback(
    (edge: ResizeEdge) => (e: React.PointerEvent) => {
      e.stopPropagation();
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      start.current = { mx: e.clientX, my: e.clientY, pos: { ...position }, edge };
    },
    [position]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!start.current) return;
      const { mx, my, pos, edge } = start.current;
      const dx = e.clientX - mx;
      const dy = e.clientY - my;

      let { x, y, width, height } = pos;

      if (edge.includes("e")) width = Math.max(MIN_W, pos.width + dx);
      if (edge.includes("s")) height = Math.max(MIN_H, pos.height + dy);
      if (edge.includes("w")) {
        const w = Math.max(MIN_W, pos.width - dx);
        x = pos.x + (pos.width - w);
        width = w;
      }
      if (edge.includes("n")) {
        const h = Math.max(MIN_H, pos.height - dy);
        y = pos.y + (pos.height - h);
        height = h;
      }

      onChange({ x, y, width, height });
    },
    [onChange]
  );

  const end = useCallback((e: React.PointerEvent) => {
    start.current = null;
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {
      /* noop */
    }
  }, []);

  return { begin, onPointerMove, onPointerUp: end, onPointerCancel: end };
}
