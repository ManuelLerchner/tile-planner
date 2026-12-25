import { Link, useParams } from "react-router-dom";
import { usePageMeta } from "../../hooks/usePageMeta";
import { useLanguage } from "../../i18n/LanguageProvider";
import ProjectList from "../dashboard/ProjectList";
import { useAdminUsers } from "./useAdminUsers";

export default function AdminUserProjects() {
  const userId = useParams().userId as string;
  const { t } = useLanguage();
  const { users } = useAdminUsers();
  usePageMeta({ title: t.admin.pageTitle });
  const owner = users?.find(({ id }) => id === userId);

  return (
    <div className="flex flex-col flex-1">
      <Link to="/admin" className="text-sm text-teal-300 hover:underline">
        {t.admin.back}
      </Link>
      <h1 className="text-2xl font-bold text-white mt-2">
        {owner ? owner.full_name || owner.email : t.admin.projects}
      </h1>
      <p className="text-slate-400 text-sm mt-1 mb-6">{t.admin.viewOnly}</p>
      <ProjectList key={userId} userId={userId} editable={false} />
    </div>
  );
}
