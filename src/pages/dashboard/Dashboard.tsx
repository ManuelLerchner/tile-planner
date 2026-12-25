import { lazy, Suspense } from "react";
import { useAuth } from "../../hooks/useAuth";
import { usePageMeta } from "../../hooks/usePageMeta";
import { useLanguage } from "../../i18n/LanguageProvider";
import LastPlanPlaceholder from "./LastPlanPlaceholder";
import ProjectList from "./ProjectList";

// Brings the 3D library along, so the project list should not wait for it.
const LastPlan = lazy(() => import("./LastPlan"));

export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  usePageMeta({ title: t.dashboard.pageTitle });

  if (!user) {
    throw new Error("User not logged in");
  }

  return (
    <div className="flex flex-col flex-1">
      <Suspense fallback={<LastPlanPlaceholder />}>
        <LastPlan userId={user.id} />
      </Suspense>

      <h1 className="text-2xl font-bold text-white mt-10 mb-6">
        {t.dashboard.heading(user.user_metadata.full_name)}
      </h1>
      <ProjectList userId={user.id} editable />
    </div>
  );
}
