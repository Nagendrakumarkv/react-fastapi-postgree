import { lazy, Suspense } from 'react';

import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from '../../components/routing/ProtectedRoute';

import { useAuth } from '../../features/auth/context/AuthContext';

const Login = lazy(() => import('../../features/auth/Login'));
const Dashboard = lazy(() => import('../../features/dashboard/Dashboard'));
const Projects = lazy(() => import('../../features/projects/Projects'));
const ProjectDetails = lazy(
  () => import('../../features/projects/ProjectDetails')
);
const TasksPage = lazy(() => import('../../features/tasks/TasksPage'));
const Settings = lazy(() => import('../../features/settings/Settings'));

function AppRouter() {
  const {
    isAuthenticated,
    isInitializing
  } = useAuth();

  if (isInitializing) {
    return <div className="page-loading">Restoring session...</div>;
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="page-loading">Loading page...</div>}>
        <Routes>
          <Route
            path="/"
            element={
              <Navigate
                to={isAuthenticated ? '/dashboard' : '/login'}
                replace
              />
            }
          />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />

              <Route
                path="/projects/:projectId"
                element={<ProjectDetails />}
              />

              <Route path="/tasks" element={<TasksPage />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Route>

          <Route
            path="*"
            element={<h2>404 - Page Not Found</h2>}
          />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default AppRouter;