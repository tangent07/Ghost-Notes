/**
 * Ghost Notes — core domain types.
 *
 * The interaction model from the spec maps directly to NoteState:
 *
 *   IDLE     -> note invisible / near-invisible, hover does nothing
 *   PREVIEW  -> right-click: only text visible, NO panel, wallpaper behind
 *   EDIT     -> double-right-click (or dbl-click text in preview):
 *               full glass card, editable, user-saved opacity
 */

export type NoteState = "idle" | "preview" | "edit";

/** The frosted-glass tint options listed in the spec. */
export type GlassColor = "clear" | "blue" | "green" | "amber" | "purple";

/** One independent NumPy-style block. Each line is its own block. */
export interface Block {
  id: string;
  /** Raw text content of this single block / line / snippet. */
  text: string;
  /**
   * Ranges within `text` that are visually redacted (Hide Details).
   * On copy, the REAL text is copied — the black box is display-only.
   */
  hidden: Array<{ start: number; end: number }>;
}

/** A Notepad++-style tab inside a single note. */
export interface Tab {
  id: string;
  name: string;
  blocks: Block[];
}

/** Per-note appearance, defaults overridable in global settings. */
export interface NoteAppearance {
  glassColor: GlassColor;
  /** Opacity used in EDIT state (0..1). Spec: user-saved value. */
  opacity: number;
  /** Frosted blur intensity in px. */
  blur: number;
  /** Corner radius in px. */
  cornerRadius: number;
  /** Show ruled notebook guide lines behind blocks. */
  notebookLines: boolean;
  fontSize: number;
  lineSpacing: number;
}

export interface NotePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Note {
  id: string;
  title: string;
  tabs: Tab[];
  activeTabId: string;
  position: NotePosition;
  appearance: NoteAppearance;
  /** Soft-locked notes require master password before EDIT. */
  locked: boolean;
  createdAt: number;
  updatedAt: number;
}

export const DEFAULT_APPEARANCE: NoteAppearance = {
  glassColor: "clear",
  opacity: 0.82,
  blur: 18,
  cornerRadius: 18,
  notebookLines: true,
  fontSize: 13,
  lineSpacing: 1.5,
};
