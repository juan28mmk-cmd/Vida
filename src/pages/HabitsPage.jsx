import { useMemo, useState } from 'react';
import { Check, Flame, Pencil, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { habitFrequencies } from '../data/habitsData.js';
import { useVida } from '../context/VidaContext.jsx';

const emptyHabitForm = {
  name: '',
  frequency: 'diaria',
};

function HabitsPage() {
  const { habits, setHabits } = useVida();
  const [formData, setFormData] = useState(emptyHabitForm);
  const [editingHabitId, setEditingHabitId] = useState(null);

  const summary = useMemo(() => {
    const completed = habits.filter((habit) => habit.status === 'cumplido').length;
    const pending = habits.filter((habit) => habit.status === 'pendiente').length;
    const bestStreak = habits.reduce(
      (currentBest, habit) => Math.max(currentBest, Number(habit.streak)),
      0,
    );

    return { bestStreak, completed, pending, total: habits.length };
  }, [habits]);

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(emptyHabitForm);
    setEditingHabitId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedName = formData.name.trim();
    if (!normalizedName) return;

    const habitPayload = {
      name: normalizedName,
      frequency: formData.frequency,
    };

    if (editingHabitId) {
      setHabits((currentHabits) =>
        currentHabits.map((habit) =>
          habit.id === editingHabitId ? { ...habit, ...habitPayload } : habit,
        ),
      );
      resetForm();
      return;
    }

    setHabits((currentHabits) => [
      {
        ...habitPayload,
        id: Date.now(),
        status: 'pendiente',
        streak: 0,
      },
      ...currentHabits,
    ]);
    resetForm();
  }

  function handleEditHabit(habit) {
    setFormData({
      name: habit.name,
      frequency: habit.frequency,
    });
    setEditingHabitId(habit.id);
  }

  function handleDeleteHabit(habitId) {
    setHabits((currentHabits) => currentHabits.filter((habit) => habit.id !== habitId));

    if (editingHabitId === habitId) {
      resetForm();
    }
  }

  function markHabitDone(habitId) {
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

  function resetHabitToday(habitId) {
    setHabits((currentHabits) =>
      currentHabits.map((habit) =>
        habit.id === habitId ? { ...habit, status: 'pendiente' } : habit,
      ),
    );
  }

  return (
    <div className="habits-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Rutina</p>
          <h2>Habitos</h2>
          <p>
            Crea habitos diarios, semanales o mensuales. La racha empieza cuando
            marcas el habito como cumplido.
          </p>
        </div>

        <div className="tasks-summary">
          <span>{summary.total} habitos</span>
          <span>{summary.completed} cumplidos</span>
          <span>{summary.pending} pendientes</span>
          <span>{summary.bestStreak} mejor racha</span>
        </div>
      </section>

      <section className="tasks-workspace">
        <form className="task-form panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">{editingHabitId ? 'Editar' : 'Nuevo'}</p>
              <h2>{editingHabitId ? 'Actualizar habito' : 'Crear habito'}</h2>
            </div>
          </div>

          <label>
            Nombre
            <input
              name="name"
              onChange={handleInputChange}
              placeholder="Ej: Programacion"
              type="text"
              value={formData.name}
            />
          </label>

          <div className="form-grid">
            <label>
              Frecuencia
              <select
                name="frequency"
                onChange={handleInputChange}
                value={formData.frequency}
              >
                {habitFrequencies.map((frequency) => (
                  <option key={frequency} value={frequency}>
                    {frequency}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="habit-note">
            <Flame size={18} aria-hidden="true" />
            <p>
              La racha se calcula automaticamente: empieza en 0 y sube cuando
              marcas el habito como cumplido.
            </p>
          </div>

          <div className="form-actions">
            <button className="primary-button" type="submit">
              <Plus size={18} aria-hidden="true" />
              {editingHabitId ? 'Guardar cambios' : 'Crear habito'}
            </button>
            {editingHabitId && (
              <button className="ghost-button" type="button" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="tasks-list panel" aria-label="Lista de habitos">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Seguimiento</p>
              <h2>Habitos registrados</h2>
            </div>
          </div>

          <div className="habit-grid">
            {habits.length > 0 ? (
              habits.map((habit) => (
                <article className="habit-card" key={habit.id}>
                  <div className="habit-card-header">
                    <div>
                      <h3>{habit.name}</h3>
                      <p>{habit.frequency}</p>
                    </div>
                    <span className={`status-pill habit-status-${habit.status}`}>
                      {habit.status}
                    </span>
                  </div>

                  <div className="habit-streak">
                    <Flame size={18} aria-hidden="true" />
                    <strong>{habit.streak}</strong>
                    <span>dias de racha</span>
                  </div>

                  <div className="task-actions">
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Marcar habito como cumplido"
                      onClick={() => markHabitDone(habit.id)}
                    >
                      <Check size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Marcar habito como pendiente"
                      onClick={() => resetHabitToday(habit.id)}
                    >
                      <RotateCcw size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Editar habito"
                      onClick={() => handleEditHabit(habit)}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button danger-button"
                      type="button"
                      aria-label="Eliminar habito"
                      onClick={() => handleDeleteHabit(habit.id)}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">Crea tu primer habito para empezar una racha.</p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

export default HabitsPage;
