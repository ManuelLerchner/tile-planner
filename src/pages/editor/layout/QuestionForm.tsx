import { FormEvent, useState } from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { PolygonMesh } from "../../../types/Drawing";
import { removeDoor, setDoorWidth } from "../TilePlanner/layout/doors";
import { setNote } from "../TilePlanner/layout/notes";
import {
  addRectangle,
  setWallLength,
  splitWall,
} from "../TilePlanner/layout/walls";
import { Question } from "../TilePlanner/TilePlanner";

const WIDTH = 264;
/** Room for the tallest form, so that it never leaves the canvas. */
const HEIGHT = 140;
const MIN_LENGTH = 1;
const MAX_NOTE = 80;

type Form = {
  /** Lengths in cm by label. */
  lengths: [string, number][];
  text?: string;
  /** Lengths come in the same order. */
  submit: (lengths: number[], text: string) => PolygonMesh;
  other?: { label: string; apply: () => PolygonMesh };
};

const buttonCls = "flex-1 rounded-lg px-2 py-1 ";

/** Asks for sizes or text, next to where the plan was clicked. */
export default function QuestionForm({
  question,
  mesh,
  onAnswer,
  onClose,
}: {
  question: Question;
  mesh: PolygonMesh;
  onAnswer: (mesh: PolygonMesh) => void;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const { screen } = question;

  const describe = (): Form => {
    switch (question.kind) {
      case "wall":
        return {
          lengths: [[t.editor.wallLength, question.length]],
          submit: ([length]) => setWallLength(question.wall, length, mesh),
          other: {
            label: t.editor.splitWall,
            apply: () => splitWall(question.wall, question.at, mesh),
          },
        };
      case "door":
        return {
          lengths: [[t.editor.doorWidth, question.width]],
          submit: ([width]) => setDoorWidth(question.index, width, mesh),
          other: {
            label: t.editor.remove,
            apply: () => removeDoor(question.index, mesh),
          },
        };
      case "rectangle": {
        const { corner, cutout } = question;
        return {
          lengths: [
            [t.editor.width, cutout ? 60 : 300],
            [t.editor.height, cutout ? 60 : 200],
          ],
          // To the right and down on the screen, where y points up in the plan.
          submit: ([width, height]) =>
            addRectangle(
              corner,
              { x: corner.x + width, y: corner.y - height },
              mesh,
              cutout
            ),
        };
      }
      case "note": {
        const { index, at } = question;
        return {
          lengths: [],
          text: question.text,
          submit: (_, text) => setNote(index, { ...at, text }, mesh),
          other:
            index === undefined
              ? undefined
              : {
                  label: t.editor.remove,
                  apply: () => setNote(index, { ...at, text: "" }, mesh),
                },
        };
      }
    }
  };

  const form = describe();
  const [drafts, setDrafts] = useState(() =>
    form.lengths.map(([, length]) => String(Math.round(length * 10) / 10))
  );
  const [text, setText] = useState(form.text ?? "");
  const lengths = drafts.map(parseFloat);
  const valid =
    lengths.every((length) => length >= MIN_LENGTH) &&
    (form.text === undefined || text.trim() !== "");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (valid) onAnswer(form.submit(lengths, text));
  };

  return (
    <form
      className="absolute z-10 flex flex-col gap-2 bg-slate-800 border border-slate-600 text-white text-sm rounded-lg shadow-2xl p-3"
      style={{
        width: WIDTH,
        left: `clamp(8px, ${screen.x + 12}px, calc(100% - ${WIDTH + 8}px))`,
        top: `clamp(8px, ${screen.y + 12}px, calc(100% - ${HEIGHT + 8}px))`,
      }}
      onSubmit={submit}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      {form.lengths.map(([label], i) => (
        <label key={label} className="flex items-center gap-2">
          <span className="font-semibold flex-1">{label}</span>
          <input
            type="number"
            step="any"
            autoFocus={i === 0}
            onFocus={(e) => e.target.select()}
            className="w-24 bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 text-center focus:outline-none focus:ring-2 focus:ring-teal-500"
            value={drafts[i]}
            onChange={(e) =>
              setDrafts(drafts.map((d, j) => (j === i ? e.target.value : d)))
            }
          />
          cm
        </label>
      ))}
      {form.text !== undefined && (
        <input
          aria-label={t.editor.tools.Note}
          placeholder={t.editor.notePlaceholder}
          autoFocus
          maxLength={MAX_NOTE}
          className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-teal-500"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      )}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={!valid}
          className={
            buttonCls +
            "bg-teal-600 hover:bg-teal-500 disabled:opacity-50 font-semibold"
          }
        >
          {t.editor.apply}
        </button>
        {form.other && (
          <button
            type="button"
            className={buttonCls + "bg-slate-700 hover:bg-slate-600"}
            onClick={() => onAnswer(form.other!.apply())}
          >
            {form.other.label}
          </button>
        )}
      </div>
    </form>
  );
}
