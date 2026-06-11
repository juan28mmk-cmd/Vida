import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import StatCard from '../components/StatCard.jsx';
import { useVida } from '../context/VidaContext.jsx';
import {
  formatMoney,
  getFinanceSummary,
  getLoanBalance,
  getLoanProgress,
  getLoanSummary,
  getSavingsProgress,
  getSavingsSummary,
} from '../data/financeData.js';
import { getGoalProgress } from '../data/goalsData.js';

function getPercent(value, total) {
  if (!total) return 0;
  return Math.round((value / total) * 100);
}

function groupExpensesByCategory(transactions) {
  const grouped = transactions
    .filter((transaction) => transaction.type === 'gasto')
    .reduce((accumulator, transaction) => {
      accumulator[transaction.category] =
        (accumulator[transaction.category] || 0) + Number(transaction.amount);
      return accumulator;
    }, {});

  return Object.entries(grouped).map(([name, value], index) => ({
    fill: ['#7dd3fc', '#86efac', '#fcd34d', '#c4b5fd', '#5eead4'][index % 5],
    name,
    value,
  }));
}

function ReportsPage() {
  const { goals, habits, loans, savingsGoals, tasks, transactions } = useVida();

  const completedTasks = tasks.filter((task) => task.status === 'completada').length;
  const completedHabits = habits.filter((habit) => habit.status === 'cumplido').length;
  const taskScore = getPercent(completedTasks, tasks.length);
  const habitScore = getPercent(completedHabits, habits.length);
  const goalScore =
    goals.length === 0
      ? 0
      : Math.round(
          goals.reduce((total, goal) => total + getGoalProgress(goal), 0) /
            goals.length,
        );
  const financeSummary = getFinanceSummary(transactions);
  const loanSummary = getLoanSummary(loans);
  const savingsSummary = getSavingsSummary(savingsGoals);
  const expenseByCategory = groupExpensesByCategory(transactions);
  const projectedFreeCash =
    financeSummary.income -
    financeSummary.expenses -
    loanSummary.monthlyDebtPayment -
    savingsSummary.monthlyContribution;

  const productivityData = [
    { name: 'Tareas', value: taskScore },
    { name: 'Habitos', value: habitScore },
    { name: 'Metas', value: goalScore },
  ];

  const financeData = [
    { name: 'Ingresos', value: financeSummary.income, fill: '#86efac' },
    { name: 'Gastos', value: financeSummary.expenses, fill: '#fcd34d' },
    { name: 'Ahorro mov.', value: financeSummary.savings, fill: '#7dd3fc' },
    { name: 'Cuotas', value: loanSummary.monthlyDebtPayment, fill: '#fb7185' },
    { name: 'Plan ahorro', value: savingsSummary.monthlyContribution, fill: '#5eead4' },
    { name: 'Balance', value: financeSummary.balance, fill: '#c4b5fd' },
  ];

  const debtData = loans.map((loan) => ({
    name: loan.name.length > 14 ? `${loan.name.slice(0, 14)}...` : loan.name,
    pendiente: getLoanBalance(loan),
    pagado: Number(loan.paidAmount),
    progreso: getLoanProgress(loan),
  }));

  const savingsData = savingsGoals.map((goal) => ({
    name: goal.name.length > 14 ? `${goal.name.slice(0, 14)}...` : goal.name,
    actual: Number(goal.currentAmount),
    meta: Number(goal.targetAmount),
    progreso: getSavingsProgress(goal),
  }));

  const moneyHealthData = [
    { name: 'Flujo libre', value: projectedFreeCash, fill: '#86efac' },
    { name: 'Deuda', value: loanSummary.totalDebt, fill: '#fb7185' },
    { name: 'Ahorrado', value: savingsSummary.totalSaved, fill: '#7dd3fc' },
    { name: 'Meta ahorro', value: savingsSummary.totalTarget, fill: '#c4b5fd' },
  ];

  const goalData = goals.map((goal) => ({
    name: goal.title.length > 14 ? `${goal.title.slice(0, 14)}...` : goal.title,
    progreso: getGoalProgress(goal),
  }));

  const stats = [
    {
      label: 'Productividad',
      value: `${Math.round((taskScore + habitScore + goalScore) / 3)}%`,
      helper: 'Promedio entre areas',
      tone: 'primary',
    },
    {
      label: 'Balance',
      value: formatMoney(financeSummary.balance),
      helper: `Flujo libre: ${formatMoney(projectedFreeCash)}`,
      tone: 'money',
    },
    {
      label: 'Deuda',
      value: formatMoney(loanSummary.totalDebt),
      helper: `${loanSummary.activeCount} prestamos activos`,
      tone: 'warning',
    },
    {
      label: 'Ahorros',
      value: formatMoney(savingsSummary.totalSaved),
      helper: `${savingsSummary.activeCount} metas activas`,
      tone: 'success',
    },
  ];

  return (
    <div className="reports-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Graficos</p>
          <h2>Reportes</h2>
          <p>
            Visualiza productividad, metas, movimientos, prestamos y ahorros
            desde los datos que ya registras.
          </p>
        </div>
      </section>

      <section className="stats-grid" aria-label="Resumen de reportes">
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

      <section className="reports-grid">
        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Productividad</p>
              <h2>Avance por modulo</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <BarChart data={productivityData}>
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
              <Bar dataKey="value" fill="#7dd3fc" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Finanzas</p>
              <h2>Flujo por tipo</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <BarChart data={financeData}>
              <CartesianGrid stroke="rgb(255 255 255 / 10%)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="name"
                tick={{ fill: '#dbeafe', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: '#bed1e8', fontSize: 12 }}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgb(8 18 36 / 86%)',
                  border: '1px solid rgb(255 255 255 / 18%)',
                  borderRadius: '8px',
                  color: '#f7fbff',
                }}
                formatter={(value) => formatMoney(value)}
                cursor={{ fill: 'rgb(255 255 255 / 8%)' }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {financeData.map((entry) => (
                  <Cell fill={entry.fill} key={entry.name} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Gastos</p>
              <h2>Distribucion por categoria</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <PieChart>
              <Pie
                data={expenseByCategory}
                dataKey="value"
                innerRadius={64}
                outerRadius={98}
                paddingAngle={4}
              >
                {expenseByCategory.map((entry) => (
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
                formatter={(value) => formatMoney(value)}
              />
            </PieChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Metas</p>
              <h2>Progreso individual</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <LineChart data={goalData}>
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
              />
              <Line
                dataKey="progreso"
                dot={{ fill: '#c4b5fd', r: 5 }}
                stroke="#c4b5fd"
                strokeWidth={3}
                type="monotone"
              />
            </LineChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Prestamos</p>
              <h2>Deuda y pagos</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <BarChart data={debtData}>
              <CartesianGrid stroke="rgb(255 255 255 / 10%)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="name"
                tick={{ fill: '#dbeafe', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: '#bed1e8', fontSize: 12 }}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgb(8 18 36 / 86%)',
                  border: '1px solid rgb(255 255 255 / 18%)',
                  borderRadius: '8px',
                  color: '#f7fbff',
                }}
                formatter={(value) => formatMoney(value)}
                cursor={{ fill: 'rgb(255 255 255 / 8%)' }}
              />
              <Bar dataKey="pendiente" fill="#fb7185" radius={[8, 8, 0, 0]} />
              <Bar dataKey="pagado" fill="#86efac" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Ahorros</p>
              <h2>Progreso por meta</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <BarChart data={savingsData}>
              <CartesianGrid stroke="rgb(255 255 255 / 10%)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="name"
                tick={{ fill: '#dbeafe', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: '#bed1e8', fontSize: 12 }}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgb(8 18 36 / 86%)',
                  border: '1px solid rgb(255 255 255 / 18%)',
                  borderRadius: '8px',
                  color: '#f7fbff',
                }}
                formatter={(value) => formatMoney(value)}
                cursor={{ fill: 'rgb(255 255 255 / 8%)' }}
              />
              <Bar dataKey="actual" fill="#7dd3fc" radius={[8, 8, 0, 0]} />
              <Bar dataKey="meta" fill="#c4b5fd" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </article>

        <article className="panel report-card">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Salud financiera</p>
              <h2>Deuda, ahorro y flujo</h2>
            </div>
          </div>

          <ResponsiveContainer height={280} width="100%">
            <BarChart data={moneyHealthData}>
              <CartesianGrid stroke="rgb(255 255 255 / 10%)" vertical={false} />
              <XAxis
                axisLine={false}
                dataKey="name"
                tick={{ fill: '#dbeafe', fontSize: 12 }}
                tickLine={false}
              />
              <YAxis
                axisLine={false}
                tick={{ fill: '#bed1e8', fontSize: 12 }}
                tickFormatter={(value) => `${Math.round(value / 1000)}k`}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'rgb(8 18 36 / 86%)',
                  border: '1px solid rgb(255 255 255 / 18%)',
                  borderRadius: '8px',
                  color: '#f7fbff',
                }}
                formatter={(value) => formatMoney(value)}
                cursor={{ fill: 'rgb(255 255 255 / 8%)' }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                {moneyHealthData.map((entry) => (
                  <Cell fill={entry.fill} key={entry.name} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </article>
      </section>
    </div>
  );
}

export default ReportsPage;
