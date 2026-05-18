import { useState } from "react";
import type { Note } from "./lib/types";
import { DEFAULT_APPEARANCE } from "./lib/types";
import GlassNote from "./components/GlassNote";
import GlassFilters from "./components/GlassFilters";
import { useHotRegions } from "./hooks/useHotRegions";

/** Phase 1: in-memory note. Phase 3 swaps this for SQLite persistence. */
function seedNote(): Note {
  const now = Date.now();
  return {
    id: "note-1",
    title: "Scratchpad",
    activeTabId: "tab-1",
    tabs: [
      {
        id: "tab-1",
        name: "Snippets",
        blocks: [
          { id: "b1", text: "mayank.raj@gmail.com", hidden: [] },
          {
            id: "b2",
            text: "API_KEY=sk-live-9f3a2b7c1d",
            hidden: [{ start: 8, end: 26 }],
          },
          { id: "b3", text: "SELECT * FROM users WHERE active = 1;", hidden: [] },
          { id: "b4", text: "Right-click me = preview. Double = edit.", hidden: [] },
        ],
      },
      {
        id: "tab-2",
        name: "Templates",
        blocks: [
          { id: "b5", text: "Hi {{name}}, regarding ticket {{ticket_id}}…", hidden: [] },
        ],
      },
    ],
    position: { x: 220, y: 160, width: 340, height: 240 },
    appearance: { ...DEFAULT_APPEARANCE },
    locked: false,
    createdAt: now,
    updatedAt: now,
  };
}

export default function App() {
  const [notes, setNotes] = useState<Note[]>([seedNote()]);

  // Register interactive screen rectangles with the Rust click-through
  // controller so empty desktop areas stay fully usable.
  useHotRegions(notes);

  const updateNote = (next: Note) =>
    setNotes((prev) => prev.map((n) => (n.id === next.id ? next : n)));

  return (
    <div className="h-full w-full">
      <GlassFilters />
      {notes.map((n) => (
        <GlassNote key={n.id} note={n} onChange={updateNote} />
      ))}
    </div>
  );
}
