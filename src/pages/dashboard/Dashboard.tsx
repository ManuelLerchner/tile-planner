import React, { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useLanguage } from "../../i18n/LanguageProvider";
import { usePageMeta } from "../../hooks/usePageMeta";
import { useAuth } from "../../hooks/useAuth";
import ProjectCard from "../../components/ProjectCard";
import { Project } from "../../types/Project";
import LastPlanPlaceholder from "./LastPlanPlaceholder";
import AddProjectCard from "../../components/AddProjectCard";
import { supabase } from "../../database/subabaseClient";
import { CircularProgress } from "@mui/material";
import LoadOnScroll from "./LoadOnScroll";

const PAGE_SIZE = 25;
const PROJECT_COLUMNS = "id, name, description, created_at, drawings(*)";

type Status = "loading" | "more" | "complete" | "failed";

// Brings the 3D library along, so the project list should not wait for it.
const LastPlan = lazy(() => import("./LastPlan"));

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  usePageMeta({ title: t.dashboard.pageTitle });

  if (!user) {
    throw new Error("User not logged in");
  }

  const [data, setData] = useState<Project[]>([]);
  const [status, setStatus] = useState<Status>("loading");

  /** Appends the projects created before the given time, or the newest ones. */
  const loadPage = useCallback(
    async (before?: string) => {
      setStatus("loading");
      let query = supabase
        .from("projects")
        .select(PROJECT_COLUMNS)
        .eq("user_id", user.id);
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
    [user.id]
  );
  const loadMore = useCallback(
    () => loadPage(data[data.length - 1]?.created_at),
    [loadPage, data]
  );

  const reloadAllData = useCallback(async () => {
    const { data: newData, error } = await supabase
      .from("projects")
      .select(PROJECT_COLUMNS)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(data.length);

    if (error) {
      alert(error.message);
      return;
    }
    setData(newData as unknown as Project[]);
  }, [user.id, data.length]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  return (
    <div className="flex flex-col flex-1">
      <Suspense fallback={<LastPlanPlaceholder />}>
        <LastPlan />
      </Suspense>

      <h1 className="text-2xl font-bold text-white mt-10 mb-6">
        {t.dashboard.heading(user.user_metadata.full_name)}
      </h1>
      <div className="grid gap-6 grid-cols-[repeat(auto-fill,18rem)] justify-center sm:justify-start">
        <AddProjectCard />
        {data.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            onEdit={reloadAllData}
          />
        ))}

        {status === "complete" && data.length === 0 && (
          <p className="flex justify-center items-center text-lg text-white font-semibold">
            {t.dashboard.empty}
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
    </div>
  );
}
