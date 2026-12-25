import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import KeepAlive from "./components/KeepAlive";
import { AuthProvider } from "./components/providers/AuthProvider";
import Landing from "./pages/landing/Landing";
import { PATHS } from "./pages/landing/paths";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Keeps the drawing libraries out of the public landing page.
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const DashboardLayout = lazy(
  () => import("./pages/dashboard/layout/DashboardLayout")
);
const AdminUsers = lazy(() => import("./pages/admin/AdminUsers"));
const AdminUserProjects = lazy(
  () => import("./pages/admin/AdminUserProjects")
);
const Demo = lazy(() => import("./pages/demo/Demo"));
const Editor = lazy(() => import("./pages/editor/Editor"));

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<div className="min-h-screen bg-slate-900" />}>
          <Routes>
            <Route path={PATHS.en} element={<Landing lang="en" />} />
            <Route path={PATHS.de} element={<Landing lang="de" />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="/demo/:template" element={<Demo />} />

            <Route path={"/auth"}>
              <Route path={"login/"} element={<Login />} />
              <Route path={"keep-alive"} element={<KeepAlive />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<Dashboard />} />
              </Route>

              <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<AdminUsers />} />
                <Route path=":userId" element={<AdminUserProjects />} />
              </Route>

              <Route path={"/editor"}>
                <Route path=":id" element={<Editor />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  );
}
