import { Box, CircularProgress } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import EditProjectModal from "../../components/EditProjectModal";
import { DrawingRow, planFromRow } from "../../database/drawingRow";
import { supabase } from "../../database/subabaseClient";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useAuth } from "../../hooks/useAuth";
import { usePageMeta } from "../../hooks/usePageMeta";
import { Plan } from "../../types/Plan";
import PlanEditor from "./PlanEditor";

type LoadedProject = {
  name: string;
  description: string;
  ownerId: string;
  plan: Plan;
};

export default function Editor() {
  const id = useParams().id as string;
  const { t } = useLanguage();
  const { user } = useAuth();

  const [project, setProject] = useState<LoadedProject>();
  const [loadError, setLoadError] = useState("");
  const [showEdit, setShowEdit] = useState(false);

  usePageMeta({ title: `${project?.name ?? t.editor.project} | Tile Planner` });

  const fetchData = useCallback(async () => {
    setProject(undefined);
    setLoadError("");
    const { data, error } = await supabase
      .from("drawings")
      .select("*, projects(name, description, user_id)")
      .eq("id", id)
      .single();

    // Opening an empty plan here would let autosave overwrite the real one.
    if (error) {
      setLoadError(error.message);
      return;
    }

    const row = data as DrawingRow;
    setProject({
      name: row.projects.name,
      description: row.projects.description,
      ownerId: row.projects.user_id,
      plan: planFromRow(row),
    });
  }, [id]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const save = useCallback(
    async (plan: Plan) => {
      const { error } = await supabase.from("drawings").upsert({
        id,
        mesh: plan.mesh,
        tile_dims_x: plan.tileDims[0],
        tile_dims_y: plan.tileDims[1],
        tile_offset_x: plan.tileOffset.x,
        tile_offset_y: plan.tileOffset.y,
        tile_mode: plan.tileMode,
        grout: plan.grout,
        updated_at: new Date().toISOString(),
      });
      if (error) throw new Error(error.message);
    },
    [id]
  );

  if (loadError) {
    return (
      <div className="h-screen bg-slate-900 text-white flex flex-col items-center justify-center gap-4">
        <p>
          {t.editor.loadError} {loadError}
        </p>
        <button
          className="px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700"
          onClick={fetchData}
        >
          {t.editor.retry}
        </button>
      </div>
    );
  }

  if (!project) {
    return (
      <Box className="h-screen bg-slate-900 flex items-center justify-center">
        <CircularProgress />
      </Box>
    );
  }

  // Admins can open the projects of others. The database rejects their changes,
  // so the editor does not offer any.
  if (project.ownerId !== user?.id) {
    return (
      <PlanEditor
        key={id}
        initialPlan={project.plan}
        name={project.name}
        description={project.description}
        banner={
          <div
            role="status"
            className="bg-amber-700 text-white text-sm px-3 md:px-6 py-2 flex justify-between gap-3"
          >
            <span>
              <b>{project.name}</b> · {t.admin.viewOnly}
            </span>
            <Link
              to={"/admin/" + project.ownerId}
              className="font-semibold underline whitespace-nowrap"
            >
              {t.admin.backToProjects}
            </Link>
          </div>
        }
      />
    );
  }

  return (
    <>
      <PlanEditor
        key={id}
        initialPlan={project.plan}
        name={project.name}
        description={project.description}
        onSave={save}
        onEditDetails={() => setShowEdit(true)}
      />
      {showEdit && (
        <EditProjectModal
          projectId={id}
          setShowEdit={setShowEdit}
          onEdit={async (name, description) =>
            setProject({ ...project, name, description })
          }
        />
      )}
    </>
  );
}
