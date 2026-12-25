import { CircularProgress } from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import AddProjectCard from "../../components/AddProjectCard";
import ProjectCard from "../../components/ProjectCard";
import { supabase } from "../../database/subabaseClient";
import { useLanguage } from "../../i18n/LanguageProvider";
import { Project } from "../../types/Project";
import LoadOnScroll from "./LoadOnScroll";

const PAGE_SIZE = 25;
const PROJECT_COLUMNS = "id, name, description, created_at, drawings(*)";

type Status = "loading" | "more" | "complete" | "failed";

/** The projects of one user, newest first, loaded while scrolling. */
export default function ProjectList({
  userId,
  editable,
}: {
  userId: string;
  /** Offers to add, rename and delete projects. */
  editable: boolean;
}) {
  const { t } = useLanguage();
  const [data, setData] = useState<Project[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  /** Appends the projects created before the given time, or the newest ones. */
  const loadPage = useCallback(
    async (before?: string) => {
      setStatus("loading");
      let query = supabase
        .from("projects")
        .select(PROJECT_COLUMNS)
        .eq("user_id", userId);
      if (before) query = query.lt("created_at", before);
      const { data: page, error } = await query
        .order("created_at", { ascending: false })
        .limit(PAGE_SIZE);

      if (error) {
        setStatus("failed");
        return;
      }
      const projects = page as unknown as Project[];
      setData((prev) => (before ? [...prev, ...projects] : projects));
      setStatus(projects.length < PAGE_SIZE ? "complete" : "more");
    },
    [userId]
  );
  const loadMore = useCallback(
    () => loadPage(data[data.length - 1]?.created_at),
    [loadPage, data]
  );

  const reloadAllData = useCallback(async () => {
    const { data: newData, error } = await supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(data.length);

    if (error) {
      alert(error.message);
      return;
    }
    setData(newData as unknown as Project[]);
  }, [userId, data.length]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  return (
    <>
      <div className="grid gap-6 grid-cols-[repeat(auto-fill,18rem)] justify-center sm:justify-start">
        {editable && <AddProjectCard />}
        {data.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={editable ? reloadAllData : undefined}
          />
        ))}

        {status === "complete" && data.length === 0 && (
          <p className="flex justify-center items-center text-lg text-white font-semibold">
            {editable ? t.dashboard.empty : t.admin.noProjects}
          </p>
        )}
      </div>

      <div className="flex justify-center items-center h-24">
        {status === "loading" && (
          <CircularProgress style={{ color: "white" }} />
        )}
        {status === "more" && <LoadOnScroll onReach={loadMore} />}
        {status === "failed" && (
          <p role="alert" className="text-slate-300">
            {t.dashboard.loadError}{" "}
            <button
              className="text-teal-300 hover:underline"
              onClick={loadMore}
            >
              {t.dashboard.retry}
            </button>
          </p>
        )}
      </div>
    </>
  );
}
