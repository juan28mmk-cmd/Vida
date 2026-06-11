import {
  Activity,
  CheckCircle2,
  Flame,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import ProgressBar from '../components/ProgressBar.jsx';
import StatCard from '../components/StatCard.jsx';
import { useVida } from '../context/VidaContext.jsx';
import { getGoalProgress } from '../data/goalsData.js';

function getPercent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function getAverage(values) {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((total, value) => total + value, 0) / values.length);
}

function PerformancePage() {
  const { goals, habits, tasks } = useVida();

  const completedTasks = tasks.filter((task) => task.status === 'completada').length;
  const completedHabits = habits.filter((habit) => habit.status === 'cumplido').length;
  const activeGoals = goals.filter((goal) => goal.status !== 'pausada');

  const taskScore = getPercent(completedTasks, tasks.length);
  const habitScore = getPercent(completedHabits, habits.length);
  const goalScore = getAverage(activeGoals.map((goal) => getGoalProgress(goal)));
  const ippScore = Math.round(taskScore * 0.4 + habitScore * 0.3 + goalScore * 0.3);

  const bestStreak = habits.reduce(
    (currentBest, habit) => Math.max(currentBest, Number(habit.streak)),
    0,
  );

  const chartData = [
    { name: 'Tareas', score: taskScore, fill: '#7dd3fc' },
    { name: 'Habitos', score: habitScore, fill: '#86efac' },
    { name: 'Metas', score: goalScore, fill: '#c4b5fd' },
    { name: 'IPP', score: ippScore, fill: '#fcd34d' },
  ];

  const distributionData = [
    { name: 'Tareas', value: Math.round(taskScore * 0.4), fill: '#7dd3fc' },
    { name: 'Habitos', value: Math.round(habitScore * 0.3), fill: '#86efac' },
    { name: 'Metas', value: Math.round(goalScore * 0.3), fill: '#c4b5fd' },
  ];

  const stats = [
    {
      label: 'IPP actual',
      value: `${ippScore}%`,
      helper: 'Indice personal de productividad',
      tone: 'primary',
    },
    {
      label: 'Tareas',
      value: `${completedTasks}/${tasks.length}`,
      helper: `${taskScore}% completadas`,
      tone: 'info',
    },
    {
      label: 'Habitos',
      value: `${completedHabits}/${habits.length}`,
      helper: `${bestStreak} dias de mejor racha`,
      tone: 'success',
    },
    {
      label: 'Metas',
      value: `${goalScore}%`,
      helper: 'Promedio de avance',
      tone: 'money',
    },
  ];

  return (
    <div className="performance-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Analisis</p>
          <h2>Rendimiento</h2>
          <p>
            Mide tu avance combinando tareas, habitos y metas en un solo indice
            para saber como va tu dia.
          </p>
        </div>

        <div className="performance-score">
          <Activity size={24} aria-hidden="true" />
          <strong>{ippScore}%</strong>
          <span>IPP</span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Resumen de rendimiento">
        {stats.map((stat) => (
          <StatCard
            helper={stat.helper}
            key={stat.label}
            label={stat.label}
            tone={stat.tone}
            value={stat.value}
          />
        ))}
      </section>

      <section className="performance-grid">
        <article className="panel performance-chart-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Comparacion</p>
              <h2>Puntaje por area</h2>
            </div>
            <TrendingUp size={20} aria-hidden="true" />
          </div>

          <div className="chart-frame">
            <ResponsiveContainer height={280} width="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="rgb(255 255 255 / 10%)" vertical={false} />
                <XAxis
                  axisLine={false}
                  dataKey="name"
                  tick={{ fill: '#dbeafe', fontSize: 12 }}
                  tickLine={false}
                />
                <YAxis
                  axisLine={false}
                  domain={[0, 100]}
                  tick={{ fill: '#bed1e8', fontSize: 12 }}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'rgb(8 18 36 / 86%)',
                    border: '1px solid rgb(255 255 255 / 18%)',
                    borderRadius: '8px',
                    color: '#f7fbff',
                  }}
                  cursor={{ fill: 'rgb(255 255 255 / 8%)' }}
                />
                <Bar dataKey="score" radius={[8, 8, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell fill={entry.fill} key={entry.name} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel performance-chart-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Peso del IPP</p>
              <h2>De donde viene</h2>
            </div>
            <Target size={20} aria-hidden="true" />
          </div>

          <div className="performance-donut">
            <ResponsiveContainer height={220} width="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  dataKey="value"
                  innerRadius={58}
                  outerRadius={86}
                  paddingAngle={4}
                >
                  {distributionData.map((entry) => (
                    <Cell fill={entry.fill} key={entry.name} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: 'rgb(8 18 36 / 86%)',
                    border: '1px solid rgb(255 255 255 / 18%)',
                    borderRadius: '8px',
                    color: '#f7fbff',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="performance-legend">
              {distributionData.map((item) => (
                <span key={item.name}>
                  <i style={{ background: item.fill }} />
                  {item.name}: {item.value} pts
                </span>
              ))}
            </div>
          </div>
        </article>
      </section>

      <section className="performance-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Formula</p>
              <h2>Componentes del IPP</h2>
            </div>
          </div>

          <div className="progress-list">
            <ProgressBar
              detail="Peso: 40% del indice"
              label="Tareas completadas"
              value={taskScore}
            />
            <ProgressBar
              detail="Peso: 30% del indice"
              label="Habitos cumplidos"
              value={habitScore}
            />
            <ProgressBar
              detail="Peso: 30% del indice"
              label="Avance de metas"
              value={goalScore}
            />
          </div>
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Lectura rapida</p>
              <h2>Estado del dia</h2>
            </div>
          </div>

          <div className="performance-insights">
            <div>
              <CheckCircle2 size={18} aria-hidden="true" />
              <p>
                {completedTasks} de {tasks.length} tareas estan completadas.
              </p>
            </div>
            <div>
              <Flame size={18} aria-hidden="true" />
              <p>Tu mejor racha registrada es de {bestStreak} dias.</p>
            </div>
            <div>
              <Target size={18} aria-hidden="true" />
              <p>El avance promedio de metas activas es {goalScore}%.</p>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}

export default PerformancePage;
