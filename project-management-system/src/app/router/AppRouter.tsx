import { lazy, Suspense, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import MainLayout from '../layouts/MainLayout';
import AuthLayout from '../layouts/AuthLayout';
import ProtectedRoute from '../../components/routing/ProtectedRoute';

// Lazy-loaded pages
const Login = lazy(() => import('../../features/auth/Login'));
const Dashboard = lazy(() => import('../../features/dashboard/Dashboard'));
const Projects = lazy(() => import('../../features/projects/Projects'));
const ProjectDetails = lazy(
  () => import('../../features/projects/ProjectDetails')
);
const TasksPage = lazy(() => import('../../features/tasks/TasksPage'));
const Settings = lazy(() => import('../../features/settings/Settings'));

function AppRouter() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  function handleLogin() {
    setIsAuthenticated(true);
  }

  function handleLogout() {
    setIsAuthenticated(false);
  }

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="page-loading">Loading page...</div>}>
        <Routes>
          {/* Default route */}
          <Route
            path="/"
            element={
              <Navigate
                to={isAuthenticated ? '/dashboard' : '/login'}
                replace
              />
            }
          />

          {/* Public routes */}
          <Route element={<AuthLayout />}>
            <Route
              path="/login"
              element={<Login onLogin={handleLogin} />}
            />
          </Route>

          {/* Protected routes */}
          <Route element={<ProtectedRoute isAuthenticated={isAuthenticated} />}>
            <Route element={<MainLayout onLogout={handleLogout} />}>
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

          {/* Unknown URL */}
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