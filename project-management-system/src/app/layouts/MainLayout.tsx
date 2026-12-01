import { Outlet } from 'react-router-dom';
import Header from '../../components/layout/Header';
import Sidebar from '../../components/layout/Sidebar';

interface MainLayoutProps {
  onLogout: () => void;
}

function MainLayout({ onLogout }: MainLayoutProps) {
  return (
    <div className="app-layout">
      <Header title='Project Management System'/>

      <div className="app-body">
        <Sidebar onLogout={onLogout} />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MainLayout;