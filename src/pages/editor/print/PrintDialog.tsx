import { ComponentProps, useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { fixturesOf } from "../TilePlanner/layout/fixtures";
import { bounds } from "../TilePlanner/layout/geometry";
import { Look } from "../Room3D/look";
import type { RoomView } from "../Room3D/RoomRenderer";
import RaytracingButton from "../Room3D/RaytracingButton";
import PhotoSheet from "./PhotoSheet";
import PrintSheet from "./PrintSheet";
import { layoutSheet, Orientation, PAPER } from "./sheet";
import { useRoomPhoto } from "./useRoomPhoto";

const PX_PER_MM = 96 / 25.4;
/** Space the dialog needs around the page, in px. */
const CHROME = { width: 96, height: 170 };

/** Shrinks the preview so that the whole page is visible. */
function previewZoom({ width, height }: { width: number; height: number }) {
  return Math.min(
    1,
    (window.innerWidth - CHROME.width) / (width * PX_PER_MM),
    (window.innerHeight - CHROME.height) / (height * PX_PER_MM)
  );
}

export default function PrintDialog({
  rooms,
  look,
  view,
  onClose,
  ...content
}: {
  look: Look;
  /** The camera of the 3D view; the overview if omitted. */
  view?: RoomView;
  onClose: () => void } & Omit<
  ComponentProps<typeof PrintSheet>,
  "sheet"
>) {
  const { t } = useLanguage();
  const [withPhoto, setWithPhoto] = useState(false);
  const [raytracing, setRaytracing] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const [orientation, setOrientation] = useState<Orientation | "auto">("auto");
  const closedRooms = useMemo(
    () => rooms.filter((room) => room.length > 2),
    [rooms]
  );
  const { mesh } = content.plan;
  const fixtures = useMemo(() => fixturesOf(mesh), [mesh]);
  const empty = closedRooms.length === 0;
  const sheet = empty
    ? undefined
    : layoutSheet(bounds(closedRooms.flat()), orientation);

  const photo = useRoomPhoto(
    withPhoto && !empty,
    raytracing,
    sheet?.orientation ?? "portrait",
    closedRooms,
    content.layout,
    look,
    fixtures,
    view
  );

  const print = useReactToPrint({
    content: () => sheetRef.current,
    documentTitle: content.name,
    pageStyle: `@page { size: A4 ${sheet?.orientation}; margin: 0; } body { margin: 0; }`,
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.editor.print}
        className="bg-slate-800 text-white rounded-xl p-5 shadow-2xl border border-slate-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center gap-3 mb-4">
          <h2 className="text-lg font-semibold mr-auto">{t.print.title}</h2>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 accent-teal-500"
              checked={withPhoto}
              onChange={(e) => setWithPhoto(e.target.checked)}
            />
            {t.print.withPhoto}
          </label>
          {withPhoto && !empty && (
            <RaytracingButton
              active={raytracing}
              onClick={() => setRaytracing(!raytracing)}
            />
          )}
          <select
            aria-label={t.print.orientation}
            className="bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-sm"
            value={orientation}
            onChange={(e) =>
              setOrientation(e.target.value as Orientation | "auto")
            }
          >
            <option value="auto">{t.print.auto}</option>
            <option value="portrait">{t.print.portrait}</option>
            <option value="landscape">{t.print.landscape}</option>
          </select>
          <button
            className="px-4 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm font-medium"
            onClick={onClose}
          >
            {t.project.cancel}
          </button>
          <button
            className="px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-sm font-medium"
            onClick={print}
            disabled={empty}
          >
            {t.editor.print}
          </button>
        </div>
        {withPhoto && !empty && (raytracing || photo.error) && (
          <p className="-mt-1 mb-3 text-sm text-slate-300" role="status">
            {photo.error
              ? raytracing
                ? `${t.room.photoError} ${photo.error}`
                : t.room.noWebGL
              : photo.percent < 100
              ? `${t.room.tracing(photo.percent)}. ${t.print.photoPending}`
              : t.room.ready}
          </p>
        )}
        {sheet ? (
          <div
            className="overflow-y-auto"
            style={{ maxHeight: `calc(100vh - ${CHROME.height}px)` }}
          >
            <div
              className="w-fit mx-auto"
              style={{ zoom: previewZoom(PAPER[sheet.orientation]) }}
            >
              <div ref={sheetRef} className="space-y-6 print:space-y-0">
                <PrintSheet rooms={closedRooms} sheet={sheet} {...content} />
                {withPhoto && (
                  <div style={{ breakBefore: "page" }}>
                    <PhotoSheet
                      name={content.name}
                      description={content.description}
                      orientation={sheet.orientation}
                      look={look}
                      image={photo.image}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-slate-300">{t.cutPlan.empty}</p>
        )}
      </div>
    </div>
  );
}
