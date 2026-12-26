import { MutableRefObject, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { Point } from "../../../types/Plan";
import { Fixtures } from "../TilePlanner/layout/fixtures";
import { Layout } from "../TilePlanner/layout/layout";
import {
  GroutName,
  GROUTS,
  Look,
  MaterialName,
  MATERIALS,
} from "./look";
import RaytracingButton from "./RaytracingButton";
import { DEFAULT_SUN_ANGLE, PHOTO_SAMPLES, RoomRenderer, RoomView } from "./RoomRenderer";
import { RoomScene } from "./roomScene";

const buttonCls =
  "px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-60 text-sm font-medium transition-colors";
const selectCls =
  "bg-slate-700 border border-slate-600 rounded-lg px-2 py-1.5 text-sm";

export default function Room3D({
  rooms,
  layout,
  fixtures,
  name,
  look,
  setLook,
  viewRef,
}: {
  rooms: Point[][];
  fixtures: Fixtures;
  layout: Layout;
  name: string;
  look: Look;
  setLook: (look: Look) => void;
  /** Keeps the camera while this view is closed, and for printing. */
  viewRef: MutableRefObject<RoomView | undefined>;
}) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<RoomRenderer>();
  const [sunAngle, setSunAngle] = useState(DEFAULT_SUN_ANGLE);
  const [samples, setSamples] = useState<number>();
  const [noWebGL, setNoWebGL] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const sunAngleRef = useRef(sunAngle);

  useEffect(() => {
    try {
      const renderer = new RoomRenderer(containerRef.current!, {
        view: viewRef.current,
        onViewChange: (view) => (viewRef.current = view),
        onPhotoProgress: setSamples,
      });
      rendererRef.current = renderer;
      return () => {
        rendererRef.current = undefined;
        renderer.dispose();
      };
    } catch {
      setNoWebGL(true);
    }
  }, [viewRef]);

  useEffect(() => {
    rendererRef.current?.setRoom(
      new RoomScene(rooms, layout, look, fixtures),
      sunAngleRef.current
    );
  }, [rooms, layout, look, fixtures]);

  useEffect(() => {
    sunAngleRef.current = sunAngle;
    rendererRef.current?.setSun(sunAngle);
  }, [sunAngle]);

  const startPhoto = () =>
    rendererRef.current
      ?.startPhoto()
      .catch((e: Error) => setPhotoError(e.message));

  const download = async () => {
    const blob = await rendererRef.current?.toBlob();
    if (!blob) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${name || "room"}.png`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const error = noWebGL
    ? t.room.noWebGL
    : photoError && `${t.room.photoError} ${photoError}`;
  const tracing = samples !== undefined;
  const finished = tracing && samples >= PHOTO_SAMPLES;

  return (
    <div className="relative w-full h-full bg-slate-900 text-white">
      <div ref={containerRef} className="absolute inset-0 overflow-hidden" />

      {error && (
        <p className="absolute top-20 left-4 right-4 text-amber-300">{error}</p>
      )}
      {layout.pieces.length === 0 && !error && (
        <p className="absolute top-20 left-4">
          {t.room.empty}
        </p>
      )}

      <div className="absolute top-3 left-3 right-3 flex flex-wrap items-center gap-2 bg-slate-800/90 rounded-xl p-2">
        <select
          aria-label={t.room.materialLabel}
          className={selectCls}
          value={look.material}
          onChange={(e) =>
            setLook({ ...look, material: e.target.value as MaterialName })
          }
        >
          {(Object.keys(MATERIALS) as MaterialName[]).map((key) => (
            <option key={key} value={key}>
              {t.room.materials[key]}
            </option>
          ))}
        </select>
        <select
          aria-label={t.room.groutLabel}
          className={selectCls}
          value={look.grout}
          onChange={(e) =>
            setLook({ ...look, grout: e.target.value as GroutName })
          }
        >
          {(Object.keys(GROUTS) as GroutName[]).map((key) => (
            <option key={key} value={key}>
              {t.room.grouts[key]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm px-1">
          {t.room.sun}
          <input
            type="range"
            min={-180}
            max={180}
            className="w-24 accent-teal-500"
            value={sunAngle}
            onChange={(e) => setSunAngle(Number(e.target.value))}
          />
        </label>
        <button
          className={buttonCls}
          onClick={() => rendererRef.current?.showOverview()}
        >
          {t.room.overview}
        </button>
        <button
          className={buttonCls}
          onClick={() => rendererRef.current?.showInside()}
        >
          {t.room.inside}
        </button>
        <div className="flex-1" />
        {tracing && (
          <span className="text-sm text-slate-300 tabular-nums">
            {finished
              ? t.room.ready
              : t.room.tracing(Math.round((samples / PHOTO_SAMPLES) * 100))}
          </span>
        )}
        <RaytracingButton
          active={tracing}
          onClick={
            tracing ? () => rendererRef.current?.stopPhoto() : startPhoto
          }
        />
        <button className={buttonCls} onClick={download}>
          {t.room.download}
        </button>
      </div>
    </div>
  );
}
