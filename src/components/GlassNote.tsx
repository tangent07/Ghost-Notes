import { useCallback } from "react";
import { motion } from "framer-motion";
import type { Note, NotePosition, Tab } from "../lib/types";
import { glassBody, sheen } from "../lib/glass";
import { useNoteState } from "../hooks/useNoteState";
import { useDragMove } from "../hooks/useDragMove";
import { useResize, type ResizeEdge } from "../hooks/useResize";
import BlockEditor from "./BlockEditor";

interface Props {
  note: Note;
  onChange: (note: Note) => void;
}

const EDGES: ResizeEdge[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];

/**
 * Dev hint: in `npm run tauri:dev` (import.meta.env.DEV === true) idle
 * notes show a faint dashed outline so you can find them to right-click.
 * In a production build this is automatically false, so idle notes are
 * fully invisible as the spec requires.
 */
const DEV = import.meta.env.DEV;

export default function GlassNote({ note, onChange }: Props) {
  const { state, onContextMenu, toEdit, toIdle } = useNoteState("idle");

  const setPosition = useCallback(
    (p: NotePosition) => onChange({ ...note, position: p, updatedAt: Date.now() }),
    [note, onChange]
  );

  const drag = useDragMove(note.position, setPosition);
  const resize = useResize(note.position, setPosition);

  const activeTab =
    note.tabs.find((t) => t.id === note.activeTabId) ?? note.tabs[0];

  const setActiveTab = (id: string) =>
    onChange({ ...note, activeTabId: id, updatedAt: Date.now() });

  const updateTab = (next: Tab) =>
    onChange({
      ...note,
      tabs: note.tabs.map((t) => (t.id === next.id ? next : t)),
      updatedAt: Date.now(),
    });

  const { appearance: a } = note;
  const isEdit = state === "edit";
  const isPreview = state === "preview";

  // Opacity: edit uses user-saved value; preview shows text only (no panel);
  // idle is fully invisible and ignores pointer entirely.
  const cardOpacity = isEdit ? a.opacity : 0;

  return (
    <motion.div
      onContextMenu={onContextMenu}
      onPointerLeave={() => {
        // Leave preview when the cursor exits; edit stays until Esc/click-out.
        if (isPreview) toIdle();
      }}
      initial={false}
      animate={{ opacity: state === "idle" ? 0 : 1 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      style={{
        position: "absolute",
        left: note.position.x,
        top: note.position.y,
        width: note.position.width,
        height: note.position.height,
        // The note must stay pointer-interactive even when idle, otherwise
        // the right-click that wakes it would pass straight through to the
        // desktop and the note could never leave idle state. Hover still
        // does nothing because we only act on contextmenu, not pointerover.
        // (True OS-level click-through invisibility is part of the deferred
        // global-hook work.)
        pointerEvents: "auto",
        // Dev-only locator outline so invisible idle notes are findable.
        outline:
          DEV && state === "idle"
            ? "2px solid rgba(0, 200, 255, 0.9)"
            : "none",
        outlineOffset: -1,
        background:
          DEV && state === "idle" ? "rgba(0, 200, 255, 0.12)" : undefined,
      }}
    >
      {/* ============ LIQUID GLASS STACK (Edit state) ============ */}
      {isEdit && (
        <>
          {/* L1 — Refraction backdrop. Frosts + warps what's behind the
              window via an SVG displacement filter, so the pane reads as
              a thick liquid lens rather than a flat tint. */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              borderRadius: a.cornerRadius,
              backdropFilter: `blur(${a.blur}px) saturate(160%)`,
              WebkitBackdropFilter: `blur(${a.blur}px) saturate(160%)`,
              filter: "url(#liquid-refract)",
            }}
          />

          {/* L2 — Glass body: deep tinted liquid lens composition. */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{
              borderRadius: a.cornerRadius,
              background: glassBody(a.glassColor, cardOpacity),
              boxShadow:
                "inset 0 1px 1px rgba(255,255,255,0.55)," +
                "inset 0 -18px 40px rgba(0,0,0,0.22)," +
                "0 22px 60px rgba(0,0,0,0.45)",
            }}
          />

          {/* L3 — Moving "wet" specular sheen. */}
          <motion.div
            className="absolute inset-0 overflow-hidden"
            style={{ borderRadius: a.cornerRadius, mixBlendMode: "screen" }}
            initial={{ backgroundPositionX: "-60%" }}
            animate={{ backgroundPositionX: "160%" }}
            transition={{
              duration: 7,
              ease: "easeInOut",
              repeat: Infinity,
              repeatDelay: 3,
            }}
          >
            <div
              className="h-full w-full"
              style={{
                background: sheen(cardOpacity),
                backgroundSize: "220% 100%",
              }}
            />
          </motion.div>

          {/* L4 — Chromatic prism rim. A ring whose only paint is the
              border, run through the chromatic filter for RGB fringing. */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              borderRadius: a.cornerRadius,
              border: "1.5px solid rgba(255,255,255,0.7)",
              filter: "url(#chromatic-edge)",
              opacity: 0.9,
            }}
          />

          {/* L5 — Crisp inner hairline for the polished glass lip. */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              borderRadius: a.cornerRadius,
              boxShadow:
                "inset 0 0 0 1px rgba(255,255,255,0.18)," +
                "inset 0 2px 6px rgba(255,255,255,0.30)",
            }}
          />
        </>
      )}

      {/* Content layer */}
      <div className="relative flex h-full flex-col">
        {/* Dev-only: label idle notes so they're identifiable on screen. */}
        {DEV && state === "idle" && (
          <div className="pointer-events-none absolute left-1 top-1 rounded bg-cyan-500 px-1.5 py-0.5 font-ui text-[11px] font-semibold text-black">
            {note.title} — right-click here
          </div>
        )}
        {/* Move grip + tab bar — visible only in EDIT. */}
        {isEdit && (
          <div className="flex items-center gap-1 px-2 pt-1">
            <div
              {...drag}
              title="Drag to move"
              className="mr-1 h-4 w-6 cursor-grab rounded bg-white/20 active:cursor-grabbing"
            />
            <div className="flex flex-1 gap-1 overflow-x-auto">
              {note.tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={[
                    "rounded-t px-2 py-0.5 font-ui text-[11px]",
                    t.id === activeTab.id
                      ? "bg-white/20 text-white"
                      : "bg-white/[0.06] text-white/60 hover:text-white/90",
                  ].join(" ")}
                >
                  {t.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Editor / preview text */}
        <div
          className="flex-1 overflow-auto"
          style={{ padding: isEdit ? "4px 6px 8px" : "8px 10px" }}
        >
          {state !== "idle" && activeTab && (
            <div
              style={{
                // PREVIEW: readable on bare wallpaper (no panel) via shadow.
                // EDIT: text is etched INTO the glass via the engrave
                // filter — light lip up-left, dark press down-right.
                textShadow: isPreview
                  ? "0 1px 3px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)"
                  : "none",
                filter: isEdit ? "url(#engrave)" : "none",
                color: isEdit
                  ? "rgba(255,255,255,0.34)"
                  : "rgba(255,255,255,0.92)",
              }}
            >
              <BlockEditor
                blocks={activeTab.blocks}
                appearance={a}
                engraved={isEdit}
                onChange={(blocks) =>
                  isEdit ? updateTab({ ...activeTab, blocks }) : undefined
                }
              />
            </div>
          )}
        </div>
      </div>

      {/* Resize handles — only in EDIT. */}
      {isEdit &&
        EDGES.map((edge) => (
          <div
            key={edge}
            onPointerDown={resize.begin(edge)}
            onPointerMove={resize.onPointerMove}
            onPointerUp={resize.onPointerUp}
            onPointerCancel={resize.onPointerCancel}
            className="absolute"
            style={handleStyle(edge)}
          />
        ))}

      {/* Invisible double-click catcher so preview text -> edit works
          even on empty areas of the card. */}
      {isPreview && (
        <div
          onDoubleClick={toEdit}
          className="absolute inset-0"
          style={{ cursor: "default" }}
        />
      )}
    </motion.div>
  );
}

/** Position + size for each resize hit-zone. */
function handleStyle(edge: ResizeEdge): React.CSSProperties {
  const T = 8; // hit thickness
  const base: React.CSSProperties = { position: "absolute" };
  const map: Record<ResizeEdge, React.CSSProperties> = {
    n: { top: -T / 2, left: T, right: T, height: T, cursor: "ns-resize" },
    s: { bottom: -T / 2, left: T, right: T, height: T, cursor: "ns-resize" },
    e: { right: -T / 2, top: T, bottom: T, width: T, cursor: "ew-resize" },
    w: { left: -T / 2, top: T, bottom: T, width: T, cursor: "ew-resize" },
    ne: { top: -T / 2, right: -T / 2, width: T, height: T, cursor: "nesw-resize" },
    nw: { top: -T / 2, left: -T / 2, width: T, height: T, cursor: "nwse-resize" },
    se: { bottom: -T / 2, right: -T / 2, width: T, height: T, cursor: "nwse-resize" },
    sw: { bottom: -T / 2, left: -T / 2, width: T, height: T, cursor: "nesw-resize" },
  };
  return { ...base, ...map[edge] };
}
