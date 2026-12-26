import { PointerEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "../../../i18n/LanguageProvider";
import { Point } from "../../../types/Plan";
import { Fixtures } from "../TilePlanner/layout/fixtures";
import { Layout } from "../TilePlanner/layout/layout";
import { DEFAULT_LOOK } from "./look";
import { DEFAULT_SUN_ANGLE, RoomMode, RoomRenderer } from "./RoomRenderer";
import { RoomScene } from "./roomScene";

/** The live 3D view without its toolbar, see-through. */
export default function RoomPreview({
  rooms,
  layout,
  fixtures,
  mode,
  onReady,
}: {
  rooms: Point[][];
  fixtures: Fixtures;
  layout: Layout;
  mode: Extract<RoomMode, "backdrop" | "tilt">;
  /** Called once the room is visible; never without WebGL. */
  onReady?: () => void;
}) {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<RoomRenderer>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      const renderer = new RoomRenderer(containerRef.current!, { mode });
      rendererRef.current = renderer;
      renderer.setRoom(
        new RoomScene(rooms, layout, DEFAULT_LOOK, fixtures),
        DEFAULT_SUN_ANGLE
      );
      onReady?.();
      return () => renderer.dispose();
    } catch {
      setFailed(true);
    }
  }, [rooms, layout, fixtures, mode, onReady]);

  const tilt = (e: PointerEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    rendererRef.current?.tilt(
      ((e.clientX - left) / width) * 2 - 1,
      ((e.clientY - top) / height) * 2 - 1
    );
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full overflow-hidden"
      onPointerMove={mode === "tilt" ? tilt : undefined}
    >
      {failed && mode === "backdrop" && (
        <p className="p-4 text-slate-300">{t.room.noWebGL}</p>
      )}
    </div>
  );
}
