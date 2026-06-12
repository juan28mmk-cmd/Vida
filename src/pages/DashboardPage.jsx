import { CalendarDays, Check, Clock, Flame } from 'lucide-react';
import ProgressBar from '../components/ProgressBar.jsx';
import StatCard from '../components/StatCard.jsx';
import { useVida } from '../context/VidaContext.jsx';
import { formatMoney, getFinanceSummary } from '../data/financeData.js';
import { formatGoalValue, getGoalProgress } from '../data/goalsData.js';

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

function formatToday(date) {
  return new Intl.DateTimeFormat('es-CR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
}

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

function DashboardPage() {
  const { goals, habits, setHabits, setTasks, tasks, transactions } = useVida();
  const today = new Date();
  const todayKey = toDateKey(today);
  const dayTheme = getDayTheme(today);
  const financeSummary = getFinanceSummary(transactions);

  const todaysTasks = tasks.filter((task) => taskAppliesToDate(task, today, todayKey));
  const pendingTasks = tasks.filter((task) => task.status !== 'completada');
  const completedTasks = tasks.filter((task) => task.status === 'completada');
  const activeAlerts = tasks.filter(
    (task) =>
      task.alert?.status === 'activa' &&
      task.status !== 'completada' &&
      taskAppliesToDate(task, today, todayKey),
  );
  const completedHabits = habits.filter((habit) => habit.status === 'cumplido');
  const pendingHabits = habits.filter((habit) => habit.status === 'pendiente');
  const productivity =
    tasks.length === 0 ? 0 : Math.round((completedTasks.length / tasks.length) * 100);

  const dashboardStats = [
    {
      label: 'Tareas pendientes',
      value: String(pendingTasks.length),
      helper: `${todaysTasks.length} programadas para hoy`,
      tone: 'info',
    },
    {
      label: 'Tareas completadas',
      value: String(completedTasks.length),
      helper: `${productivity}% de avance general`,
      tone: 'success',
    },
    {
      label: 'Alertas activas',
      value: String(activeAlerts.length),
      helper: 'Nacen desde tareas',
      tone: 'warning',
    },
    {
      label: 'Habitos cumplidos',
      value: `${completedHabits.length}/${habits.length}`,
      helper: `${pendingHabits.length} por hacer`,
      tone: 'primary',
    },
    {
      label: 'IPP diario',
      value: `${Math.round(productivity * 0.4 + (completedHabits.length / Math.max(habits.length, 1)) * 30)}%`,
      helper: 'Base temporal',
      tone: 'success',
    },
    {
      label: 'Balance mensual',
      value: '+₡185k',
      helper: 'Dato temporal',
      tone: 'money',
    },
  ];
  const balanceStat = dashboardStats.find((stat) => stat.label === 'Balance mensual');
  if (balanceStat) {
    balanceStat.value = formatMoney(financeSummary.balance);
    balanceStat.helper = 'Conectado a finanzas';
  }

  function completeTask(taskId) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, status: 'completada' } : task,
      ),
    );
  }

  function completeHabit(habitId) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) =>
        habit.id === habitId
          ? {
              ...habit,
              status: 'cumplido',
              streak:
                habit.status === 'cumplido'
                  ? Number(habit.streak)
                  : Number(habit.streak) + 1,
            }
          : habit,
      ),
    );
  }

  return (
    <div className="page-stack">
      <section className="dashboard-calendar panel">
        <div className={`calendar-date-card ${dayTheme}`}>
          <CalendarDays size={26} aria-hidden="true" />
          <p className="eyebrow">Hoy</p>
          <h2>{formatToday(today)}</h2>
          <span>{todayKey}</span>
        </div>

        <div className="calendar-day-list">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Agenda del dia</p>
              <h2>Por hacer hoy</h2>
            </div>
          </div>

          <div className="calendar-columns">
            <div className="calendar-column">
              <h3>
                <Clock size={17} aria-hidden="true" />
                Tareas
              </h3>
              {todaysTasks.length > 0 ? (
                todaysTasks.map((task) => (
                  <div className="calendar-item" key={task.id}>
                    <div>
                      <strong>{task.title}</strong>
                      <span>{task.status}</span>
                    </div>
                    {task.status !== 'completada' && (
                      <button
                        className="mini-check-button"
                        type="button"
                        aria-label="Marcar tarea como completada"
                        onClick={() => completeTask(task.id)}
                      >
                        <Check size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p>No hay tareas con fecha limite para hoy.</p>
              )}
            </div>

            <div className="calendar-column">
              <h3>
                <Flame size={17} aria-hidden="true" />
                Habitos
              </h3>
              {habits.length > 0 ? (
                habits.map((habit) => (
                  <div className="calendar-item" key={habit.id}>
                    <div>
                      <strong>{habit.name}</strong>
                      <span>{habit.status}</span>
                    </div>
                    {habit.status !== 'cumplido' && (
                      <button
                        className="mini-check-button"
                        type="button"
                        aria-label="Marcar habito como cumplido"
                        onClick={() => completeHabit(habit.id)}
                      >
                        <Check size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))
              ) : (
                <p>No hay habitos creados para hoy.</p>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="stats-grid" aria-label="Resumen del dia">
        {dashboardStats.map((stat) => (
          <StatCard
            helper={stat.helper}
            key={stat.label}
            label={stat.label}
            tone={stat.tone}
            value={stat.value}
          />
        ))}
      </section>

      <section className="dashboard-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Tareas</p>
              <h2>Pendientes generales</h2>
            </div>
          </div>

          <div className="task-list">
            {pendingTasks.length > 0 ? (
              pendingTasks.slice(0, 4).map((task) => (
                <div className="task-row" key={task.id}>
                  <div>
                    <strong>{task.title}</strong>
                    <span>{task.category}</span>
                  </div>
                  <div className="task-meta">
                    <span className={`priority priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    <span>{task.status}</span>
                  </div>
                </div>
              ))
            ) : (
              <p className="empty-state">Aun no hay tareas pendientes.</p>
            )}
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Metas</p>
              <h2>Progreso conectado</h2>
            </div>
          </div>

          <div className="progress-list">
            {goals.length > 0 ? (
              goals.slice(0, 4).map((goal) => (
                <ProgressBar
                  detail={`${formatGoalValue(goal.currentValue, goal.unit)} de ${formatGoalValue(
                    goal.targetValue,
                    goal.unit,
                  )}`}
                  key={goal.id}
                  label={goal.title}
                  value={getGoalProgress(goal)}
                />
              ))
            ) : (
              <p className="empty-state">Crea tu primera meta para ver progreso aqui.</p>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}

export default DashboardPage;
