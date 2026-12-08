import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/context/AuthContext";
import { useUiStore } from "../../stores/ui.store";

function Sidebar() {
  const { user, logout } = useAuth();

  const navigate = useNavigate();

  const isSidebarCollapsed = useUiStore((state) => state.isSidebarCollapsed);

  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  const theme = useUiStore((state) => state.theme);
  const toggleTheme = useUiStore((state) => state.toggleTheme);

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
    }
  }

  return (
    <aside className={`sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}>
      <div className="sidebar-user">
        {!isSidebarCollapsed && (
          <>
            <strong>{user?.name}</strong>
            <small>{user?.role}</small>
          </>
        )}
      </div>

      <button type="button" onClick={toggleSidebar}>
        {isSidebarCollapsed ? "Expand" : "Collapse"}
      </button>

      <nav className="sidebar-nav">
        <NavLink className="nav-link" to="/dashboard">
          Dashboard
        </NavLink>

        <NavLink className="nav-link" to="/projects">
          Projects
        </NavLink>

        <NavLink className="nav-link" to="/tasks">
          Tasks
        </NavLink>

        <NavLink className="nav-link" to="/settings">
          Settings
        </NavLink>
      </nav>

      <div className="sidebar-actions">
        <button type="button" onClick={toggleTheme}>
          {theme === "light" ? "Dark Theme" : "Light Theme"}
        </button>

        <button type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
