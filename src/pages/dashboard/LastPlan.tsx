import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PlanThumbnail from "../../components/PlanThumbnail";
import { DrawingRow, planFromRow } from "../../database/drawingRow";
import { supabase } from "../../database/subabaseClient";
import { useLanguage } from "../../i18n/LanguageProvider";
import { Plan, Point } from "../../types/Plan";
import LastPlanPlaceholder, { FRAME } from "./LastPlanPlaceholder";
import RoomPreview from "../editor/Room3D/RoomPreview";
import { floorArea } from "../editor/TilePlanner/layout/boolean";
import { Fixtures, fixturesOf } from "../editor/TilePlanner/layout/fixtures";
import { roomsFromMesh } from "../editor/TilePlanner/data/rooms";
import {
  computeCutPlan,
  withSpare,
} from "../editor/TilePlanner/layout/cutPlan";
import { computeLayout, Layout } from "../editor/TilePlanner/layout/layout";

/** New projects start empty, so look a few back for one with a room. */
const CANDIDATES = 10;

type Preview = {
  id: string;
  name: string;
  plan: Plan;
  rooms: Point[][];
  layout: Layout;
  fixtures: Fixtures;
};

function toPreview(row: DrawingRow): Preview {
  const plan = planFromRow(row);
  const rooms = roomsFromMesh(plan.mesh).filter((room) => room.length > 2);
  const fixtures = fixturesOf(plan.mesh);
  return {
    id: row.id,
    name: row.projects.name,
    plan,
    rooms,
    layout: computeLayout(rooms, plan, fixtures.cutouts),
    fixtures,
  };
}

export default function LastPlan({ userId }: { userId: string }) {
  const { language, t } = useLanguage();
  /** Undefined while loading, null when there is nothing to show. */
  const [preview, setPreview] = useState<Preview | null>();

  useEffect(() => {
    let current = true;
    supabase
      .from("drawings")
      .select("*, projects!inner(name, description, user_id)")
      // Admins may read the plans of others too.
      .eq("projects.user_id", userId)
      .order("updated_at", { ascending: false })
      .limit(CANDIDATES)
      .then(({ data, error }) => {
        // The project list below still works, so this needs no alert.
        if (error) console.error(error);
        if (!current) return;
        setPreview(
          ((data ?? []) as DrawingRow[])
            .map(toPreview)
            .find(({ layout }) => layout.pieces.length > 0) ?? null
        );
      });
    return () => {
      current = false;
    };
  }, [userId]);

  if (preview === undefined) return <LastPlanPlaceholder />;
  if (preview === null) return null;
  const { id, name, plan, rooms, layout, fixtures } = preview;

  const area = floorArea(rooms, fixtures.cutouts);
  const { tilesWithReuse } = computeCutPlan(layout, 0);
  const facts = [
    [t.print.tile, `${plan.tileDims.join(" × ")} cm`],
    [
      t.print.area,
      `${(area / 10000).toLocaleString(language, {
        maximumFractionDigits: 1,
      })} m²`,
    ],
    [t.cutPlan.toBuy, withSpare(tilesWithReuse)],
  ];

  return (
    <section
      className={"relative overflow-hidden " + FRAME}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 45% 75% at 77% 55%, rgba(45, 212, 191, 0.16), transparent)",
      }}
    >
      {/* Lets drags reach the room behind; only the links take the pointer. */}
      <div className="relative z-10 pointer-events-none lg:h-full flex flex-col lg:flex-row lg:items-center gap-8 px-10 py-10">
        <div className="lg:w-80 flex-shrink-0">
          <p className="text-sm text-teal-300">{t.dashboard.lastPlan}</p>
          <h2 className="mt-1 text-4xl font-bold tracking-tight text-white break-words">
            {name}
          </h2>
          <dl className="mt-6 flex gap-8">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-slate-400">{label}</dt>
                <dd className="mt-0.5 font-semibold text-white whitespace-nowrap">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
          <Link
            to={"/editor/" + id}
            className="pointer-events-auto inline-block mt-8 px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-medium transition-colors"
          >
            {t.dashboard.openPlan}
          </Link>
        </div>
        <Link
          to={"/editor/" + id}
          className="pointer-events-auto block h-64 lg:h-72 lg:w-[26%] opacity-90 hover:opacity-100 transition-opacity"
        >
          <PlanThumbnail
            rooms={rooms}
            plan={plan}
            label={name}
            className="w-full h-full"
          />
        </Link>
      </div>
      <div className="h-72 lg:h-auto lg:absolute lg:inset-0">
        <RoomPreview
          mode="backdrop"
          rooms={rooms}
          layout={layout}
          fixtures={fixtures}
        />
      </div>
    </section>
  );
}
