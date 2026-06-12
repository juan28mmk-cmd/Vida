import { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock,
  LogOut,
  User,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useVida } from '../context/VidaContext.jsx';

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function taskAppliesToDate(task, date, dateKey) {
  if (task.dueDate === dateKey) return true;

  if (!Array.isArray(task.repeatDays) || task.repeatDays.length === 0) {
    return false;
  }

  if (!task.repeatDays.includes(date.getDay())) {
    return false;
  }

  if (task.dueDate && dateKey < task.dueDate) {
    return false;
  }

  if (task.repeatUntil && dateKey > task.repeatUntil) {
    return false;
  }

  return true;
}

function Navbar() {
  const { logout, user } = useAuth();
  const { tasks } = useVida();
  const [activeMenu, setActiveMenu] = useState(null);
  const navigate = useNavigate();
  const today = new Date();
  const todayKey = toDateKey(today);
  const userName = user?.user_metadata?.nombre || user?.email || 'Usuario';
  const userInitial = userName.charAt(0).toUpperCase();
  const pendingAlerts = tasks
    .filter((task) => task.status !== 'completada')
    .filter(
      (task) =>
        task.alert?.status === 'activa' ||
        taskAppliesToDate(task, today, todayKey) ||
        (task.dueDate && task.dueDate < todayKey),
    );

  function toggleMenu(menuName) {
    setActiveMenu((currentMenu) => (currentMenu === menuName ? null : menuName));
  }

  async function handleLogout(event) {
    event.preventDefault();
    setActiveMenu(null);
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="navbar">
      <div>
        <p className="eyebrow">Panel diario</p>
        <h1>Dashboard Vida</h1>
      </div>

      <div className="navbar-actions">
        <div className="dropdown">
          <button
            className={
              activeMenu === 'alerts'
                ? 'icon-button notification-button icon-button-active'
                : 'icon-button notification-button'
            }
            type="button"
            aria-label="Ver pendientes"
            aria-expanded={activeMenu === 'alerts'}
            aria-haspopup="menu"
            onClick={() => toggleMenu('alerts')}
          >
            <Bell size={19} aria-hidden="true" />
            {pendingAlerts.length > 0 && (
              <span className="notification-dot">{pendingAlerts.length}</span>
            )}
          </button>

          {activeMenu === 'alerts' && (
            <div className="dropdown-menu notification-menu" role="menu">
              <div className="dropdown-summary">
                <strong>Pendientes</strong>
                <span>
                  {pendingAlerts.length > 0
                    ? `${pendingAlerts.length} requieren atencion`
                    : 'Todo al dia'}
                </span>
              </div>

              {pendingAlerts.length > 0 ? (
                pendingAlerts.slice(0, 4).map((task) => (
                  <div className="notification-item" key={task.id} role="menuitem">
                    <Clock size={16} aria-hidden="true" />
                    <div>
                      <strong>{task.title}</strong>
                      <span>
                        {task.dueDate
                          ? `Fecha: ${task.dueDate}`
                          : task.alert?.type || 'Sin fecha'}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="notification-empty" role="menuitem">
                  <CheckCircle2 size={17} aria-hidden="true" />
                  <span>No hay tareas pendientes con alerta.</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="dropdown">
          <button
            className={activeMenu === 'profile' ? 'profile-button profile-button-active' : 'profile-button'}
            type="button"
            aria-label="Abrir menu de usuario"
            aria-expanded={activeMenu === 'profile'}
            aria-haspopup="menu"
            onClick={() => toggleMenu('profile')}
          >
            <span className="profile-avatar">{userInitial}</span>
            <span>{userName}</span>
            <ChevronDown size={16} aria-hidden="true" />
          </button>

          {activeMenu === 'profile' && (
            <div className="dropdown-menu profile-menu" role="menu">
              <div className="profile-card-mini">
                <span className="profile-avatar profile-avatar-large">{userInitial}</span>
                <div>
                  <strong>{userName}</strong>
                  <span>{user?.email || 'Dashboard personal'}</span>
                </div>
              </div>
              <button type="button" role="menuitem">
                <User size={16} aria-hidden="true" />
                Mi perfil
              </button>
              <button type="button" role="menuitem" onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                Cerrar sesion
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
