import { CircularProgress } from "@mui/material";
import { Link } from "react-router-dom";
import { usePageMeta } from "../../hooks/usePageMeta";
import { useLanguage } from "../../i18n/LanguageProvider";
import { useAdminUsers } from "./useAdminUsers";

export default function AdminUsers() {
  const { language, t } = useLanguage();
  const { users, error } = useAdminUsers();
  usePageMeta({ title: t.admin.pageTitle });

  const date = (value: string | null) =>
    value ? new Date(value).toLocaleDateString(language) : "–";

  return (
    <div className="text-white">
      <h1 className="text-2xl font-bold mb-6">{t.admin.users}</h1>
      {error && (
        <p role="alert" className="text-amber-300">
          {t.admin.loadError} {error}
        </p>
      )}
      {!users && !error && <CircularProgress style={{ color: "white" }} />}
      {users?.length === 0 && (
        <p className="text-slate-300">{t.admin.noAccess}</p>
      )}
      {users && users.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-sm text-left whitespace-nowrap">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                <th className="font-medium px-4 py-3">{t.admin.name}</th>
                <th className="font-medium px-4 py-3">{t.admin.email}</th>
                <th className="font-medium px-4 py-3">{t.admin.joined}</th>
                <th className="font-medium px-4 py-3">{t.admin.lastSignIn}</th>
                <th className="font-medium px-4 py-3 text-right">
                  {t.admin.projects}
                </th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-t border-slate-700 hover:bg-slate-800"
                >
                  <td className="px-4 py-3">
                    <Link
                      to={"/admin/" + user.id}
                      className="font-semibold text-teal-300 hover:underline"
                    >
                      {user.full_name || user.email || user.id}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-300">{user.email}</td>
                  <td className="px-4 py-3 text-slate-300">
                    {date(user.created_at)}
                  </td>
                  <td className="px-4 py-3 text-slate-300">
                    {date(user.last_sign_in_at)}
                  </td>
                  <td className="px-4 py-3 text-right">{user.project_count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
