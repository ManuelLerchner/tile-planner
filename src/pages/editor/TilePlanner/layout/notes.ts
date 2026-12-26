import { Note, PolygonMesh } from "../../../../types/Drawing";

/** Without an index the note is new; without text it goes away. */
export function setNote(
  index: number | undefined,
  { x, y, text }: Note,
  mesh: PolygonMesh
): PolygonMesh {
  const notes = [...(mesh.notes ?? [])];
  const trimmed = text.trim();
  const replacement = trimmed ? [{ x, y, text: trimmed }] : [];
  notes.splice(index ?? notes.length, 1, ...replacement);
  return { ...mesh, notes };
}
