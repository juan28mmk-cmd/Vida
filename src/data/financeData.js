export const financeTypes = ['ingreso', 'gasto', 'ahorro'];
export const loanStatuses = ['activo', 'pagado', 'pausado'];
export const savingsStatuses = ['activo', 'completado', 'pausado'];

export const financeCategories = [
  'salario',
  'comida',
  'transporte',
  'servicios',
  'estudio',
  'salud',
  'entretenimiento',
  'ahorro',
  'otro',
];

export const initialTransactions = [];

export const initialLoans = [];

export const initialSavingsGoals = [];

export function formatMoney(value) {
  return new Intl.NumberFormat('es-CR', {
    currency: 'CRC',
    maximumFractionDigits: 0,
    style: 'currency',
  }).format(Number(value));
}

export function getFinanceSummary(transactions) {
  const income = transactions
    .filter((transaction) => transaction.type === 'ingreso')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
  const expenses = transactions
    .filter((transaction) => transaction.type === 'gasto')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
  const savings = transactions
    .filter((transaction) => transaction.type === 'ahorro')
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  return {
    balance: income - expenses - savings,
    expenses,
    income,
    savings,
  };
}

export function getLoanProgress(loan) {
  const principal = Number(loan.principal);
  const paidAmount = Number(loan.paidAmount);

  if (!principal || principal <= 0) return 0;

  return Math.min(100, Math.round((paidAmount / principal) * 100));
}

export function getLoanBalance(loan) {
  return Math.max(0, Number(loan.principal) - Number(loan.paidAmount));
}

export function getLoanSummary(loans) {
  const activeLoans = loans.filter((loan) => loan.status === 'activo');
  const totalDebt = activeLoans.reduce(
    (total, loan) => total + getLoanBalance(loan),
    0,
  );
  const monthlyDebtPayment = activeLoans.reduce(
    (total, loan) => total + Number(loan.monthlyPayment),
    0,
  );
  const totalPaid = loans.reduce(
    (total, loan) => total + Number(loan.paidAmount),
    0,
  );

  return {
    activeCount: activeLoans.length,
    monthlyDebtPayment,
    totalDebt,
    totalPaid,
  };
}

export function getSavingsProgress(savingsGoal) {
  const targetAmount = Number(savingsGoal.targetAmount);
  const currentAmount = Number(savingsGoal.currentAmount);

  if (!targetAmount || targetAmount <= 0) return 0;

  return Math.min(100, Math.round((currentAmount / targetAmount) * 100));
}

export function getSavingsRemaining(savingsGoal) {
  return Math.max(
    0,
    Number(savingsGoal.targetAmount) - Number(savingsGoal.currentAmount),
  );
}

export function getSavingsSummary(savingsGoals) {
  const activeSavings = savingsGoals.filter((goal) => goal.status === 'activo');
  const totalSaved = savingsGoals.reduce(
    (total, goal) => total + Number(goal.currentAmount),
    0,
  );
  const totalTarget = savingsGoals.reduce(
    (total, goal) => total + Number(goal.targetAmount),
    0,
  );
  const monthlyContribution = activeSavings.reduce(
    (total, goal) => total + Number(goal.monthlyContribution),
    0,
  );

  return {
    activeCount: activeSavings.length,
    monthlyContribution,
    totalSaved,
    totalTarget,
  };
}
