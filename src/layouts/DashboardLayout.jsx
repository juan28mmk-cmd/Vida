import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';

function getDayTheme(date) {
  const themes = [
    'day-sunday',
    'day-monday',
    'day-tuesday',
    'day-wednesday',
    'day-thursday',
    'day-friday',
    'day-saturday',
  ];

  return themes[date.getDay()];
}

function DashboardLayout() {
  const dayTheme = getDayTheme(new Date());

  return (
    <div className={`dashboard-shell ${dayTheme}`}>
      <Sidebar />
      <div className="content-shell">
        <Navbar />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
