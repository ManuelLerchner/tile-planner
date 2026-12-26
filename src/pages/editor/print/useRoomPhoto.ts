import { useEffect, useState } from "react";
import { Point } from "../../../types/Plan";
import { Look } from "../Room3D/look";
import type { RoomView } from "../Room3D/RoomRenderer";
import { Fixtures } from "../TilePlanner/layout/fixtures";
import { Layout } from "../TilePlanner/layout/layout";
import { Orientation, photoArea } from "./sheet";

/** About 150 dpi. */
const PX_PER_MM = 6;

type Photo = { image?: string; percent: number; error?: string };

/**
 * Renders the room off-screen: a quick picture first, then, if asked for, the
 * ray-traced one once it is finished.
 */
export function useRoomPhoto(
  enabled: boolean,
  raytracing: boolean,
  orientation: Orientation,
  rooms: Point[][],
  layout: Layout,
  look: Look,
  fixtures: Fixtures,
  view: RoomView | undefined
): Photo {
  const [photo, setPhoto] = useState<Photo>({ percent: 0 });

  useEffect(() => {
    setPhoto({ percent: 0 });
    if (!enabled) return;

    let cancelled = false;
    let dispose = () => {};
    const { width, height } = photoArea(orientation);
    const host = document.createElement("div");
    Object.assign(host.style, {
      position: "fixed",
      left: "-10000px",
      width: `${width * PX_PER_MM}px`,
      height: `${height * PX_PER_MM}px`,
    });
    document.body.appendChild(host);

    const render = async () => {
      const [{ RoomRenderer, PHOTO_SAMPLES, DEFAULT_SUN_ANGLE }, { RoomScene }] =
        await Promise.all([
          import("../Room3D/RoomRenderer"),
          import("../Room3D/roomScene"),
        ]);
      if (cancelled) return;

      const renderer = new RoomRenderer(host, {
        mode: "paper",
        view,
        onPhotoProgress: (samples = 0) => {
          if (cancelled) return;
          const percent = Math.floor((samples / PHOTO_SAMPLES) * 100);
          const finished = samples >= PHOTO_SAMPLES;
          const image = finished ? renderer.toDataURL() : undefined;
          setPhoto((old) =>
            old.percent === percent && !image
              ? old
              : { image: image ?? old.image, percent }
          );
        },
      });
      dispose = () => {
        renderer.dispose();
        dispose = () => {};
      };
      renderer.setRoom(new RoomScene(rooms, layout, look, fixtures), DEFAULT_SUN_ANGLE);
      setPhoto({ image: renderer.toDataURL(), percent: 0 });
      if (raytracing) await renderer.startPhoto();
      else dispose();
    };
    render().catch((e: Error) => {
      if (!cancelled) setPhoto((old) => ({ ...old, error: e.message }));
    });

    return () => {
      cancelled = true;
      dispose();
      host.remove();
    };
  }, [enabled, raytracing, orientation, rooms, layout, look, fixtures, view]);

  return photo;
}
