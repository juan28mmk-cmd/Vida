import { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  initialLoans,
  initialSavingsGoals,
  initialTransactions,
} from '../data/financeData.js';
import { initialGoals } from '../data/goalsData.js';
import { initialHabits } from '../data/habitsData.js';
import { initialTasks } from '../data/tasksData.js';
import { useAuth } from './AuthContext.jsx';
import { supabase } from '../services/supabaseClient.js';

const VidaContext = createContext(null);

const emptyVidaState = {
  goals: initialGoals,
  habits: initialHabits,
  loans: initialLoans,
  savingsGoals: initialSavingsGoals,
  tasks: initialTasks,
  transactions: initialTransactions,
};

function getStorageKey(userId) {
  return `vida-state-${userId}`;
}

function normalizeVidaState(savedState) {
  return {
    goals: Array.isArray(savedState?.goals) ? savedState.goals : initialGoals,
    habits: Array.isArray(savedState?.habits) ? savedState.habits : initialHabits,
    loans: Array.isArray(savedState?.loans) ? savedState.loans : initialLoans,
    savingsGoals: Array.isArray(savedState?.savingsGoals)
      ? savedState.savingsGoals
      : initialSavingsGoals,
    tasks: Array.isArray(savedState?.tasks) ? savedState.tasks : initialTasks,
    transactions: Array.isArray(savedState?.transactions)
      ? savedState.transactions
      : initialTransactions,
  };
}

export function VidaProvider({ children }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState(initialTasks);
  const [habits, setHabits] = useState(initialHabits);
  const [goals, setGoals] = useState(initialGoals);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [loans, setLoans] = useState(initialLoans);
  const [savingsGoals, setSavingsGoals] = useState(initialSavingsGoals);
  const [isVidaLoaded, setIsVidaLoaded] = useState(false);
  const activeUserIdRef = useRef(null);

  useEffect(() => {
    async function loadUserState() {
      if (!user?.id) {
        activeUserIdRef.current = null;
        setTasks(initialTasks);
        setHabits(initialHabits);
        setGoals(initialGoals);
        setTransactions(initialTransactions);
        setLoans(initialLoans);
        setSavingsGoals(initialSavingsGoals);
        setIsVidaLoaded(false);
        return;
      }

      activeUserIdRef.current = user.id;
      setIsVidaLoaded(false);

      let nextState = emptyVidaState;
      const localState = window.localStorage.getItem(getStorageKey(user.id));

      if (localState) {
        try {
          nextState = normalizeVidaState(JSON.parse(localState));
        } catch {
          nextState = emptyVidaState;
        }
      }

      if (supabase) {
        const { data, error } = await supabase
          .from('profiles')
          .select('app_state')
          .eq('id', user.id)
          .maybeSingle();

        if (!error && data?.app_state) {
          nextState = normalizeVidaState(data.app_state);
        }
      }

      setTasks(nextState.tasks);
      setHabits(nextState.habits);
      setGoals(nextState.goals);
      setTransactions(nextState.transactions);
      setLoans(nextState.loans);
      setSavingsGoals(nextState.savingsGoals);
      setIsVidaLoaded(true);
    }

    loadUserState();
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id || !isVidaLoaded) return undefined;

    const currentState = {
      goals,
      habits,
      loans,
      savingsGoals,
      tasks,
      transactions,
    };

    window.localStorage.setItem(getStorageKey(user.id), JSON.stringify(currentState));

    const saveTimer = window.setTimeout(async () => {
      if (!supabase || activeUserIdRef.current !== user.id) return;

      await supabase
        .from('profiles')
        .update({ app_state: currentState })
        .eq('id', user.id);
    }, 500);

    return () => window.clearTimeout(saveTimer);
  }, [
    goals,
    habits,
    isVidaLoaded,
    loans,
    savingsGoals,
    tasks,
    transactions,
    user?.id,
  ]);

  const value = {
    goals,
    habits,
    isVidaLoaded,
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
