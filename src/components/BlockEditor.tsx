import { useEffect, useRef, useState } from "react";
import type { Block, NoteAppearance } from "../lib/types";

/**
 * NumPy-style block editor (per the v2 clarification PDF).
 *
 * - Each line = one independent block, visually distinct, no merging.
 * - Tight vertical spacing so many blocks fit a compact area.
 * - Single click on a block  -> selects the WHOLE block.
 * - Double click on a block  -> enters edit mode for THAT block only.
 * - Blocks render on ruled notebook guide lines when enabled.
 *
 * Hide Details: ranges in block.hidden render as black boxes, but the
 * value copied to the clipboard is always the real underlying text.
 */

interface Props {
  blocks: Block[];
  appearance: NoteAppearance;
  onChange: (blocks: Block[]) => void;
  /** When true, text colour/shadow is controlled by the parent's
      engrave filter, so blocks must not set their own text colour. */
  engraved?: boolean;
}

export default function BlockEditor({
  blocks,
  appearance,
  onChange,
  engraved = false,
}: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const editRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (editingId && editRef.current) {
      editRef.current.focus();
      editRef.current.select();
    }
  }, [editingId]);

  const rowHeight = Math.round(appearance.fontSize * appearance.lineSpacing) + 6;

  function updateBlock(id: string, text: string) {
    onChange(blocks.map((b) => (b.id === id ? { ...b, text } : b)));
  }

  function copyRealValue(b: Block) {
    // Always copy the REAL text, even if parts are visually redacted.
    navigator.clipboard?.writeText(b.text).catch(() => {});
  }

  function renderContent(b: Block) {
    if (!b.hidden.length) return b.text || "\u00A0";
    // Compose visible text + black redaction boxes.
    const parts: React.ReactNode[] = [];
    let cursor = 0;
    const sorted = [...b.hidden].sort((a, z) => a.start - z.start);
    sorted.forEach((h, i) => {
      if (h.start > cursor) parts.push(b.text.slice(cursor, h.start));
      parts.push(
        <span
          key={i}
          className="mx-[1px] inline-block rounded-[2px] bg-black align-middle"
          style={{ width: `${Math.max(1, h.end - h.start)}ch`, height: "1em" }}
          title="Hidden — real value still copies"
        />
      );
      cursor = h.end;
    });
    if (cursor < b.text.length) parts.push(b.text.slice(cursor));
    return parts;
  }

  return (
    <div className="flex flex-col">
      {blocks.map((b) => {
        const isSelected = selectedId === b.id;
        const isEditing = editingId === b.id;
        return (
          <div
            key={b.id}
            onClick={() => {
              if (!isEditing) {
                setSelectedId(b.id);
                copyRealValue(b);
              }
            }}
            onDoubleClick={() => {
              setEditingId(b.id);
              setSelectedId(b.id);
            }}
            className={[
              "group relative px-2 font-editor transition-colors",
              "flex items-center cursor-text",
              isSelected ? "bg-white/15" : "hover:bg-white/[0.06]",
              appearance.notebookLines
                ? "border-b border-white/10"
                : "border-b border-transparent",
            ].join(" ")}
            style={{
              minHeight: rowHeight,
              fontSize: appearance.fontSize,
              lineHeight: `${appearance.lineSpacing}`,
            }}
          >
            {isEditing ? (
              <textarea
                ref={editRef}
                defaultValue={b.text}
                rows={1}
                onBlur={(e) => {
                  updateBlock(b.id, e.target.value);
                  setEditingId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    (e.target as HTMLTextAreaElement).blur();
                  }
                  if (e.key === "Escape") {
                    setEditingId(null);
                  }
                }}
                className={`w-full resize-none bg-transparent outline-none ${
                  engraved ? "text-inherit" : "text-white/90"
                }`}
                style={{
                  fontSize: appearance.fontSize,
                  color: engraved ? "inherit" : undefined,
                }}
              />
            ) : (
              <span
                className={`select-none truncate ${
                  engraved ? "" : "text-white/85"
                }`}
                style={{ color: engraved ? "inherit" : undefined }}
              >
                {renderContent(b)}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
