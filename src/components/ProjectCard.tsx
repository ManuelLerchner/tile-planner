import { Edit } from "@mui/icons-material";
import React from "react";
import { useNavigate } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageProvider";
import { Project } from "../types/Project";
import { planFromRow } from "../database/drawingRow";
import { roomsFromMesh } from "../pages/editor/TilePlanner/data/rooms";
import PlanPreview from "./PlanPreview";
import EditProjectModal from "./EditProjectModal";

export default function ProjectCard({
  project,
  onEdit,
}: {
  project: Project;
  /** Omitted for projects that may only be viewed. */
  onEdit?: () => void;
}) {
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const plan = project.drawings && planFromRow(project.drawings);
  const rooms = plan
    ? roomsFromMesh(plan.mesh).filter((room) => room.length > 2)
    : [];
  const date = new Date(project.created_at).toLocaleDateString(
    language === "de" ? "de-DE" : "en-GB",
    { year: "numeric", month: "short", day: "numeric" }
  );
  const [showEdit, setShowEdit] = React.useState(false);

  return (
    <>
      {showEdit && onEdit && (
        <EditProjectModal
          projectId={project.id}
          setShowEdit={setShowEdit}
          onEdit={onEdit}
        />
      )}

      <div
        className="w-72 bg-slate-800 rounded-xl border border-slate-700 hover:border-slate-500 shadow-xl cursor-pointer hover:scale-[102%] transition-all duration-150 overflow-hidden"
        onClick={() => navigate("/editor/" + project.id)}
      >
        <div className="h-44 bg-slate-900/60">
          {plan && rooms.length > 0 ? (
            <PlanPreview rooms={rooms} plan={plan} label={project.name} />
          ) : (
            <p className="h-full flex items-center justify-center text-sm text-slate-400">
              {t.dashboard.noRoom}
            </p>
          )}
        </div>

        <div className="px-4 py-3 flex items-center justify-between">
          <div className="min-w-0">
            <h2 className="text-white font-semibold truncate">{project.name}</h2>
            <p className="text-slate-400 text-sm truncate mt-0.5">
              {[date, project.description].filter(Boolean).join(" · ")}
            </p>
          </div>
          {onEdit && (
            <button
              aria-label={t.project.edit}
              className="ml-3 p-1.5 rounded-lg text-slate-400 hover:text-teal-400 hover:bg-slate-700 transition-colors flex-shrink-0"
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                setShowEdit(true);
              }}
            >
              <Edit fontSize="small" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
