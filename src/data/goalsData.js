export const goalCategories = ['salud', 'estudio', 'finanzas', 'proyecto', 'personal'];

export const goalStatuses = ['activa', 'pausada', 'completada'];

export const initialGoals = [];

export function getGoalProgress(goal) {
  const target = Number(goal.targetValue);
  const current = Number(goal.currentValue);

  if (!target || target <= 0) return 0;

  return Math.min(100, Math.round((current / target) * 100));
}

export function formatGoalValue(value, unit) {
  const numericValue = Number(value);

  if (unit === 'colones') {
    return new Intl.NumberFormat('es-CR', {
      currency: 'CRC',
      maximumFractionDigits: 0,
      style: 'currency',
    }).format(numericValue);
  }

  if (unit === 'porcentaje') {
    return `${numericValue}%`;
  }

  return `${numericValue} ${unit}`;
}
