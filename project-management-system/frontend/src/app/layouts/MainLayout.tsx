import { Outlet } from 'react-router-dom';

import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';

import { useUiStore } from '../../stores/ui.store';

function MainLayout() {
  const theme = useUiStore((state) => state.theme);
  const isSidebarCollapsed = useUiStore(
    (state) => state.isSidebarCollapsed
  );

  return (
    <div className={`app-layout theme-${theme}`}>
      <Header title="Project Management APP" />

      <div
        className={`app-body ${
          isSidebarCollapsed ? 'sidebar-collapsed' : ''
        }`}
      >
        <Sidebar />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;