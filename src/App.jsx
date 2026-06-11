import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import FinancePage from './pages/FinancePage.jsx';
import GoalsPage from './pages/GoalsPage.jsx';
import HabitsPage from './pages/HabitsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import PerformancePage from './pages/PerformancePage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import TasksPage from './pages/TasksPage.jsx';

function App() {
  return (
    <Routes>
      <Route path="login" element={<LoginPage />} />
      <Route path="registro" element={<RegisterPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="tareas" element={<TasksPage />} />
          <Route path="habitos" element={<HabitsPage />} />
          <Route path="metas" element={<GoalsPage />} />
          <Route path="rendimiento" element={<PerformancePage />} />
          <Route path="finanzas" element={<FinancePage />} />
          <Route path="reportes" element={<ReportsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
