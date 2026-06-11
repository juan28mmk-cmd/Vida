import { useMemo, useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Banknote,
  CalendarClock,
  HandCoins,
  Pencil,
  PiggyBank,
  Plus,
  Trash2,
} from 'lucide-react';
import ProgressBar from '../components/ProgressBar.jsx';
import StatCard from '../components/StatCard.jsx';
import { useVida } from '../context/VidaContext.jsx';
import {
  financeCategories,
  financeTypes,
  formatMoney,
  getFinanceSummary,
  getLoanBalance,
  getLoanProgress,
  getLoanSummary,
  getSavingsProgress,
  getSavingsRemaining,
  getSavingsSummary,
  loanStatuses,
  savingsStatuses,
} from '../data/financeData.js';

const emptyTransactionForm = {
  title: '',
  type: 'gasto',
  category: 'otro',
  amount: 0,
  date: '',
};

const emptyLoanForm = {
  name: '',
  lender: '',
  principal: 0,
  paidAmount: 0,
  interestRate: 0,
  monthlyPayment: 0,
  startDate: '',
  dueDate: '',
  status: 'activo',
};

const emptySavingsForm = {
  name: '',
  targetAmount: 0,
  currentAmount: 0,
  monthlyContribution: 0,
  startDate: '',
  targetDate: '',
  status: 'activo',
};

function FinancePage() {
  const {
    loans,
    savingsGoals,
    setLoans,
    setSavingsGoals,
    setTransactions,
    transactions,
  } = useVida();
  const [activeTab, setActiveTab] = useState('movimientos');
  const [transactionForm, setTransactionForm] = useState(emptyTransactionForm);
  const [loanForm, setLoanForm] = useState(emptyLoanForm);
  const [savingsForm, setSavingsForm] = useState(emptySavingsForm);
  const [editingTransactionId, setEditingTransactionId] = useState(null);
  const [editingLoanId, setEditingLoanId] = useState(null);
  const [editingSavingsId, setEditingSavingsId] = useState(null);

  const summary = useMemo(() => getFinanceSummary(transactions), [transactions]);
  const loanSummary = useMemo(() => getLoanSummary(loans), [loans]);
  const savingsSummary = useMemo(
    () => getSavingsSummary(savingsGoals),
    [savingsGoals],
  );
  const projectedFreeCash =
    summary.income -
    summary.expenses -
    loanSummary.monthlyDebtPayment -
    savingsSummary.monthlyContribution;

  const stats = [
    {
      label: 'Ingresos',
      value: formatMoney(summary.income),
      helper: 'Entradas registradas',
      tone: 'success',
    },
    {
      label: 'Gastos',
      value: formatMoney(summary.expenses),
      helper: 'Salidas registradas',
      tone: 'warning',
    },
    {
      label: 'Deuda pendiente',
      value: formatMoney(loanSummary.totalDebt),
      helper: `${loanSummary.activeCount} prestamos activos`,
      tone: 'info',
    },
    {
      label: 'Plan de ahorro',
      value: formatMoney(savingsSummary.monthlyContribution),
      helper: `${savingsSummary.activeCount} metas activas`,
      tone: 'money',
    },
  ];

  function updateForm(setForm) {
    return (event) => {
      const { name, value } = event.target;
      setForm((currentData) => ({
        ...currentData,
        [name]: value,
      }));
    };
  }

  function resetTransactionForm() {
    setTransactionForm(emptyTransactionForm);
    setEditingTransactionId(null);
  }

  function resetLoanForm() {
    setLoanForm(emptyLoanForm);
    setEditingLoanId(null);
  }

  function resetSavingsForm() {
    setSavingsForm(emptySavingsForm);
    setEditingSavingsId(null);
  }

  function handleTransactionSubmit(event) {
    event.preventDefault();

    const normalizedTitle = transactionForm.title.trim();
    if (!normalizedTitle || Number(transactionForm.amount) <= 0) return;

    const payload = {
      title: normalizedTitle,
      type: transactionForm.type,
      category: transactionForm.category,
      amount: Number(transactionForm.amount),
      date: transactionForm.date,
    };

    if (editingTransactionId) {
      setTransactions((currentTransactions) =>
        currentTransactions.map((transaction) =>
          transaction.id === editingTransactionId
            ? { ...payload, id: editingTransactionId }
            : transaction,
        ),
      );
      resetTransactionForm();
      return;
    }

    setTransactions((currentTransactions) => [
      { ...payload, id: Date.now() },
      ...currentTransactions,
    ]);
    resetTransactionForm();
  }

  function handleLoanSubmit(event) {
    event.preventDefault();

    const normalizedName = loanForm.name.trim();
    if (!normalizedName || Number(loanForm.principal) <= 0) return;

    const payload = {
      name: normalizedName,
      lender: loanForm.lender,
      principal: Number(loanForm.principal),
      paidAmount: Number(loanForm.paidAmount),
      interestRate: Number(loanForm.interestRate),
      monthlyPayment: Number(loanForm.monthlyPayment),
      startDate: loanForm.startDate,
      dueDate: loanForm.dueDate,
      status: loanForm.status,
    };

    if (editingLoanId) {
      setLoans((currentLoans) =>
        currentLoans.map((loan) =>
          loan.id === editingLoanId ? { ...payload, id: editingLoanId } : loan,
        ),
      );
      resetLoanForm();
      return;
    }

    setLoans((currentLoans) => [{ ...payload, id: Date.now() }, ...currentLoans]);
    resetLoanForm();
  }

  function handleSavingsSubmit(event) {
    event.preventDefault();

    const normalizedName = savingsForm.name.trim();
    if (!normalizedName || Number(savingsForm.targetAmount) <= 0) return;

    const payload = {
      name: normalizedName,
      targetAmount: Number(savingsForm.targetAmount),
      currentAmount: Number(savingsForm.currentAmount),
      monthlyContribution: Number(savingsForm.monthlyContribution),
      startDate: savingsForm.startDate,
      targetDate: savingsForm.targetDate,
      status: savingsForm.status,
    };

    if (editingSavingsId) {
      setSavingsGoals((currentGoals) =>
        currentGoals.map((goal) =>
          goal.id === editingSavingsId ? { ...payload, id: editingSavingsId } : goal,
        ),
      );
      resetSavingsForm();
      return;
    }

    setSavingsGoals((currentGoals) => [
      { ...payload, id: Date.now() },
      ...currentGoals,
    ]);
    resetSavingsForm();
  }

  function editTransaction(transaction) {
    setTransactionForm(transaction);
    setEditingTransactionId(transaction.id);
    setActiveTab('movimientos');
  }

  function editLoan(loan) {
    setLoanForm(loan);
    setEditingLoanId(loan.id);
    setActiveTab('prestamos');
  }

  function editSavings(goal) {
    setSavingsForm(goal);
    setEditingSavingsId(goal.id);
    setActiveTab('ahorros');
  }

  function deleteTransaction(transactionId) {
    setTransactions((currentTransactions) =>
      currentTransactions.filter((transaction) => transaction.id !== transactionId),
    );
  }

  function deleteLoan(loanId) {
    setLoans((currentLoans) => currentLoans.filter((loan) => loan.id !== loanId));
  }

  function deleteSavings(goalId) {
    setSavingsGoals((currentGoals) =>
      currentGoals.filter((goal) => goal.id !== goalId),
    );
  }

  function getTransactionIcon(type) {
    if (type === 'ingreso') return <ArrowUpCircle size={18} aria-hidden="true" />;
    if (type === 'ahorro') return <PiggyBank size={18} aria-hidden="true" />;
    return <ArrowDownCircle size={18} aria-hidden="true" />;
  }

  return (
    <div className="finance-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Contabilidad</p>
          <h2>Finanzas</h2>
          <p>
            Lleva movimientos diarios, prestamos y metas de ahorro para entender
            tu flujo mensual real.
          </p>
        </div>

        <div className="finance-balance">
          <span>Flujo libre proyectado</span>
          <strong>{formatMoney(projectedFreeCash)}</strong>
        </div>
      </section>

      <section className="stats-grid" aria-label="Resumen financiero">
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

      <div className="finance-tabs" role="tablist" aria-label="Secciones de finanzas">
        {[
          ['movimientos', 'Movimientos'],
          ['prestamos', 'Prestamos'],
          ['ahorros', 'Ahorros'],
        ].map(([tabKey, label]) => (
          <button
            className={activeTab === tabKey ? 'finance-tab finance-tab-active' : 'finance-tab'}
            key={tabKey}
            onClick={() => setActiveTab(tabKey)}
            type="button"
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'movimientos' && (
        <section className="tasks-workspace">
          <form className="task-form panel" onSubmit={handleTransactionSubmit}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">{editingTransactionId ? 'Editar' : 'Nuevo'}</p>
                <h2>
                  {editingTransactionId ? 'Actualizar movimiento' : 'Crear movimiento'}
                </h2>
              </div>
            </div>

            <label>
              Nombre
              <input
                name="title"
                onChange={updateForm(setTransactionForm)}
                placeholder="Ej: Supermercado"
                type="text"
                value={transactionForm.title}
              />
            </label>

            <div className="form-grid">
              <label>
                Tipo
                <select
                  name="type"
                  onChange={updateForm(setTransactionForm)}
                  value={transactionForm.type}
                >
                  {financeTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Categoria
                <select
                  name="category"
                  onChange={updateForm(setTransactionForm)}
                  value={transactionForm.category}
                >
                  {financeCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Monto
                <input
                  min="1"
                  name="amount"
                  onChange={updateForm(setTransactionForm)}
                  type="number"
                  value={transactionForm.amount}
                />
              </label>

              <label>
                Fecha
                <input
                  name="date"
                  onChange={updateForm(setTransactionForm)}
                  type="date"
                  value={transactionForm.date}
                />
              </label>
            </div>

            <div className="form-actions">
              <button className="primary-button" type="submit">
                <Plus size={18} aria-hidden="true" />
                {editingTransactionId ? 'Guardar cambios' : 'Crear movimiento'}
              </button>
              {editingTransactionId && (
                <button className="ghost-button" type="button" onClick={resetTransactionForm}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <section className="tasks-list panel" aria-label="Movimientos financieros">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Historial</p>
                <h2>Movimientos</h2>
              </div>
            </div>

            <div className="finance-list">
              {transactions.length > 0 ? (
                transactions.map((transaction) => (
                  <article className="finance-item" key={transaction.id}>
                    <div className={`finance-icon finance-icon-${transaction.type}`}>
                      {getTransactionIcon(transaction.type)}
                    </div>

                    <div className="finance-item-main">
                      <div>
                        <h3>{transaction.title}</h3>
                        <p>
                          {transaction.category} - {transaction.date || 'sin fecha'}
                        </p>
                      </div>
                      <strong className={`finance-amount finance-amount-${transaction.type}`}>
                        {transaction.type === 'gasto' ? '-' : '+'}
                        {formatMoney(transaction.amount)}
                      </strong>
                    </div>

                    <div className="task-actions">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label="Editar movimiento"
                        onClick={() => editTransaction(transaction)}
                      >
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                      <button
                        className="icon-button danger-button"
                        type="button"
                        aria-label="Eliminar movimiento"
                        onClick={() => deleteTransaction(transaction.id)}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))
              ) : (
                <p className="empty-state">Registra tu primer ingreso, gasto o ahorro.</p>
              )}
            </div>
          </section>
        </section>
      )}

      {activeTab === 'prestamos' && (
        <section className="tasks-workspace">
          <form className="task-form panel" onSubmit={handleLoanSubmit}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">{editingLoanId ? 'Editar' : 'Nuevo'}</p>
                <h2>{editingLoanId ? 'Actualizar prestamo' : 'Registrar prestamo'}</h2>
              </div>
            </div>

            <label>
              Nombre
              <input
                name="name"
                onChange={updateForm(setLoanForm)}
                placeholder="Ej: Prestamo del carro"
                type="text"
                value={loanForm.name}
              />
            </label>

            <div className="form-grid">
              <label>
                Entidad/persona
                <input
                  name="lender"
                  onChange={updateForm(setLoanForm)}
                  placeholder="Banco, familiar, tarjeta"
                  type="text"
                  value={loanForm.lender}
                />
              </label>

              <label>
                Monto inicial
                <input
                  min="1"
                  name="principal"
                  onChange={updateForm(setLoanForm)}
                  type="number"
                  value={loanForm.principal}
                />
              </label>

              <label>
                Monto pagado
                <input
                  min="0"
                  name="paidAmount"
                  onChange={updateForm(setLoanForm)}
                  type="number"
                  value={loanForm.paidAmount}
                />
              </label>

              <label>
                Cuota mensual
                <input
                  min="0"
                  name="monthlyPayment"
                  onChange={updateForm(setLoanForm)}
                  type="number"
                  value={loanForm.monthlyPayment}
                />
              </label>

              <label>
                Interes anual %
                <input
                  min="0"
                  name="interestRate"
                  onChange={updateForm(setLoanForm)}
                  type="number"
                  value={loanForm.interestRate}
                />
              </label>

              <label>
                Estado
                <select
                  name="status"
                  onChange={updateForm(setLoanForm)}
                  value={loanForm.status}
                >
                  {loanStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Inicio
                <input
                  name="startDate"
                  onChange={updateForm(setLoanForm)}
                  type="date"
                  value={loanForm.startDate}
                />
              </label>

              <label>
                Fecha final
                <input
                  name="dueDate"
                  onChange={updateForm(setLoanForm)}
                  type="date"
                  value={loanForm.dueDate}
                />
              </label>
            </div>

            <div className="form-actions">
              <button className="primary-button" type="submit">
                <Plus size={18} aria-hidden="true" />
                {editingLoanId ? 'Guardar cambios' : 'Crear prestamo'}
              </button>
              {editingLoanId && (
                <button className="ghost-button" type="button" onClick={resetLoanForm}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <section className="tasks-list panel" aria-label="Prestamos registrados">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Deuda</p>
                <h2>Prestamos</h2>
              </div>
            </div>

            <div className="finance-list">
              {loans.length > 0 ? (
                loans.map((loan) => (
                <article className="finance-detail-card" key={loan.id}>
                  <div className="finance-detail-header">
                    <div>
                      <h3>{loan.name}</h3>
                      <p>{loan.lender || 'Sin entidad'} - {loan.status}</p>
                    </div>
                    <Banknote size={22} aria-hidden="true" />
                  </div>

                  <ProgressBar
                    detail={`${formatMoney(loan.paidAmount)} pagado de ${formatMoney(
                      loan.principal,
                    )}`}
                    label="Progreso de pago"
                    value={getLoanProgress(loan)}
                  />

                  <div className="finance-metrics">
                    <span>Pendiente: {formatMoney(getLoanBalance(loan))}</span>
                    <span>Cuota: {formatMoney(loan.monthlyPayment)}</span>
                    <span>Interes: {loan.interestRate}%</span>
                    <span>Final: {loan.dueDate || 'sin fecha'}</span>
                  </div>

                  <div className="task-actions">
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Editar prestamo"
                      onClick={() => editLoan(loan)}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button danger-button"
                      type="button"
                      aria-label="Eliminar prestamo"
                      onClick={() => deleteLoan(loan.id)}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
                ))
              ) : (
                <p className="empty-state">No hay prestamos registrados.</p>
              )}
            </div>
          </section>
        </section>
      )}

      {activeTab === 'ahorros' && (
        <section className="tasks-workspace">
          <form className="task-form panel" onSubmit={handleSavingsSubmit}>
            <div className="panel-header">
              <div>
                <p className="eyebrow">{editingSavingsId ? 'Editar' : 'Nuevo'}</p>
                <h2>{editingSavingsId ? 'Actualizar ahorro' : 'Crear ahorro'}</h2>
              </div>
            </div>

            <label>
              Nombre
              <input
                name="name"
                onChange={updateForm(setSavingsForm)}
                placeholder="Ej: Fondo de emergencia"
                type="text"
                value={savingsForm.name}
              />
            </label>

            <div className="form-grid">
              <label>
                Meta objetivo
                <input
                  min="1"
                  name="targetAmount"
                  onChange={updateForm(setSavingsForm)}
                  type="number"
                  value={savingsForm.targetAmount}
                />
              </label>

              <label>
                Monto actual
                <input
                  min="0"
                  name="currentAmount"
                  onChange={updateForm(setSavingsForm)}
                  type="number"
                  value={savingsForm.currentAmount}
                />
              </label>

              <label>
                Aporte mensual
                <input
                  min="0"
                  name="monthlyContribution"
                  onChange={updateForm(setSavingsForm)}
                  type="number"
                  value={savingsForm.monthlyContribution}
                />
              </label>

              <label>
                Estado
                <select
                  name="status"
                  onChange={updateForm(setSavingsForm)}
                  value={savingsForm.status}
                >
                  {savingsStatuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Inicio
                <input
                  name="startDate"
                  onChange={updateForm(setSavingsForm)}
                  type="date"
                  value={savingsForm.startDate}
                />
              </label>

              <label>
                Fecha meta
                <input
                  name="targetDate"
                  onChange={updateForm(setSavingsForm)}
                  type="date"
                  value={savingsForm.targetDate}
                />
              </label>
            </div>

            <div className="form-actions">
              <button className="primary-button" type="submit">
                <Plus size={18} aria-hidden="true" />
                {editingSavingsId ? 'Guardar cambios' : 'Crear ahorro'}
              </button>
              {editingSavingsId && (
                <button className="ghost-button" type="button" onClick={resetSavingsForm}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          <section className="tasks-list panel" aria-label="Metas de ahorro">
            <div className="panel-header">
              <div>
                <p className="eyebrow">Reserva</p>
                <h2>Ahorros</h2>
              </div>
            </div>

            <div className="finance-list">
              {savingsGoals.length > 0 ? (
                savingsGoals.map((goal) => (
                <article className="finance-detail-card" key={goal.id}>
                  <div className="finance-detail-header">
                    <div>
                      <h3>{goal.name}</h3>
                      <p>{goal.status}</p>
                    </div>
                    <PiggyBank size={22} aria-hidden="true" />
                  </div>

                  <ProgressBar
                    detail={`${formatMoney(goal.currentAmount)} ahorrado de ${formatMoney(
                      goal.targetAmount,
                    )}`}
                    label="Progreso de ahorro"
                    value={getSavingsProgress(goal)}
                  />

                  <div className="income-projection">
                    <HandCoins size={19} aria-hidden="true" />
                    <div>
                      <span>Aporte mensual</span>
                      <strong>{formatMoney(goal.monthlyContribution)}</strong>
                    </div>
                  </div>

                  <div className="finance-metrics">
                    <span>Falta: {formatMoney(getSavingsRemaining(goal))}</span>
                    <span>Meta: {formatMoney(goal.targetAmount)}</span>
                    <span>Inicio: {goal.startDate || 'sin fecha'}</span>
                    <span>Fecha meta: {goal.targetDate || 'sin fecha'}</span>
                  </div>

                  <div className="task-actions">
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Editar ahorro"
                      onClick={() => editSavings(goal)}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button danger-button"
                      type="button"
                      aria-label="Eliminar ahorro"
                      onClick={() => deleteSavings(goal.id)}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
                ))
              ) : (
                <p className="empty-state">Crea tu primera meta de ahorro.</p>
              )}
            </div>
          </section>
        </section>
      )}
    </div>
  );
}

export default FinancePage;
