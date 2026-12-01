import { NavLink } from 'react-router-dom';

interface SidebarProps {
  onLogout: () => void;
}

function Sidebar({ onLogout }: SidebarProps) {
  return (
    <aside className="sidebar">
      <nav>
        <NavLink
          to="/dashboard"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/projects"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Projects
        </NavLink>

        <NavLink
          to="/tasks"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Tasks
        </NavLink>

        <NavLink
          to="/settings"
          className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}
        >
          Settings
        </NavLink>
      </nav>

      <button type="button" onClick={onLogout}>
        Logout
      </button>
    </aside>
  );
}

export default Sidebar;