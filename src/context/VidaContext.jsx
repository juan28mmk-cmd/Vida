import { createContext, useContext, useState } from 'react';
import {
  initialLoans,
  initialSavingsGoals,
  initialTransactions,
} from '../data/financeData.js';
import { initialGoals } from '../data/goalsData.js';
import { initialHabits } from '../data/habitsData.js';
import { initialTasks } from '../data/tasksData.js';

const VidaContext = createContext(null);

export function VidaProvider({ children }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [habits, setHabits] = useState(initialHabits);
  const [goals, setGoals] = useState(initialGoals);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [loans, setLoans] = useState(initialLoans);
  const [savingsGoals, setSavingsGoals] = useState(initialSavingsGoals);

  const value = {
    goals,
    habits,
    loans,
    savingsGoals,
    setGoals,
    setHabits,
    setLoans,
    setSavingsGoals,
    setTasks,
    setTransactions,
    tasks,
    transactions,
  };

  return <VidaContext.Provider value={value}>{children}</VidaContext.Provider>;
}

export function useVida() {
  const context = useContext(VidaContext);

  if (!context) {
    throw new Error('useVida debe usarse dentro de VidaProvider');
  }

  return context;
}
