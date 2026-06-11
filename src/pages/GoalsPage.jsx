import { useMemo, useState } from 'react';
import { Check, Pencil, Plus, Target, Trash2 } from 'lucide-react';
import ProgressBar from '../components/ProgressBar.jsx';
import { useVida } from '../context/VidaContext.jsx';
import {
  formatGoalValue,
  getGoalProgress,
  goalCategories,
  goalStatuses,
} from '../data/goalsData.js';

const emptyGoalForm = {
  title: '',
  category: 'personal',
  currentValue: 0,
  targetValue: 100,
  unit: 'porcentaje',
  dueDate: '',
  status: 'activa',
};

function GoalsPage() {
  const { goals, setGoals } = useVida();
  const [formData, setFormData] = useState(emptyGoalForm);
  const [editingGoalId, setEditingGoalId] = useState(null);

  const summary = useMemo(() => {
    const active = goals.filter((goal) => goal.status === 'activa').length;
    const completed = goals.filter((goal) => goal.status === 'completada').length;
    const averageProgress =
      goals.length === 0
        ? 0
        : Math.round(
            goals.reduce((total, goal) => total + getGoalProgress(goal), 0) /
              goals.length,
          );

    return { active, averageProgress, completed, total: goals.length };
  }, [goals]);

  function handleInputChange(event) {
    const { name, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));
  }

  function resetForm() {
    setFormData(emptyGoalForm);
    setEditingGoalId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedTitle = formData.title.trim();
    if (!normalizedTitle) return;

    const goalPayload = {
      title: normalizedTitle,
      category: formData.category,
      currentValue: Number(formData.currentValue),
      targetValue: Number(formData.targetValue),
      unit: formData.unit,
      dueDate: formData.dueDate,
      status: formData.status,
    };

    if (editingGoalId) {
      setGoals((currentGoals) =>
        currentGoals.map((goal) =>
          goal.id === editingGoalId ? { ...goalPayload, id: editingGoalId } : goal,
        ),
      );
      resetForm();
      return;
    }

    setGoals((currentGoals) => [
      {
        ...goalPayload,
        id: Date.now(),
      },
      ...currentGoals,
    ]);
    resetForm();
  }

  function handleEditGoal(goal) {
    setFormData({
      title: goal.title,
      category: goal.category,
      currentValue: goal.currentValue,
      targetValue: goal.targetValue,
      unit: goal.unit,
      dueDate: goal.dueDate,
      status: goal.status,
    });
    setEditingGoalId(goal.id);
  }

  function handleDeleteGoal(goalId) {
    setGoals((currentGoals) => currentGoals.filter((goal) => goal.id !== goalId));

    if (editingGoalId === goalId) {
      resetForm();
    }
  }

  function completeGoal(goalId) {
    setGoals((currentGoals) =>
      currentGoals.map((goal) =>
        goal.id === goalId
          ? {
              ...goal,
              currentValue: Number(goal.targetValue),
              status: 'completada',
            }
          : goal,
      ),
    );
  }

  return (
    <div className="goals-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Direccion</p>
          <h2>Metas</h2>
          <p>
            Define objetivos medibles y actualiza tu avance. El progreso se
            calcula automaticamente y aparece en el dashboard.
          </p>
        </div>

        <div className="tasks-summary">
          <span>{summary.total} metas</span>
          <span>{summary.active} activas</span>
          <span>{summary.completed} completadas</span>
          <span>{summary.averageProgress}% promedio</span>
        </div>
      </section>

      <section className="tasks-workspace">
        <form className="task-form panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">{editingGoalId ? 'Editar' : 'Nueva'}</p>
              <h2>{editingGoalId ? 'Actualizar meta' : 'Crear meta'}</h2>
            </div>
          </div>

          <label>
            Nombre
            <input
              name="title"
              onChange={handleInputChange}
              placeholder="Ej: Ahorrar para viaje"
              type="text"
              value={formData.title}
            />
          </label>

          <div className="form-grid">
            <label>
              Categoria
              <select
                name="category"
                onChange={handleInputChange}
                value={formData.category}
              >
                {goalCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Unidad
              <select name="unit" onChange={handleInputChange} value={formData.unit}>
                <option value="porcentaje">porcentaje</option>
                <option value="horas">horas</option>
                <option value="colones">colones</option>
                <option value="dias">dias</option>
              </select>
            </label>

            <label>
              Avance actual
              <input
                min="0"
                name="currentValue"
                onChange={handleInputChange}
                type="number"
                value={formData.currentValue}
              />
            </label>

            <label>
              Objetivo
              <input
                min="1"
                name="targetValue"
                onChange={handleInputChange}
                type="number"
                value={formData.targetValue}
              />
            </label>

            <label>
              Fecha limite
              <input
                name="dueDate"
                onChange={handleInputChange}
                type="date"
                value={formData.dueDate}
              />
            </label>

            <label>
              Estado
              <select name="status" onChange={handleInputChange} value={formData.status}>
                {goalStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="habit-note">
            <Target size={18} aria-hidden="true" />
            <p>
              Ejemplo: si quieres estudiar 20 horas, pon avance 5 y objetivo 20.
            </p>
          </div>

          <div className="form-actions">
            <button className="primary-button" type="submit">
              <Plus size={18} aria-hidden="true" />
              {editingGoalId ? 'Guardar cambios' : 'Crear meta'}
            </button>
            {editingGoalId && (
              <button className="ghost-button" type="button" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="tasks-list panel" aria-label="Lista de metas">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Progreso</p>
              <h2>Metas registradas</h2>
            </div>
          </div>

          <div className="goal-grid">
            {goals.length > 0 ? (
              goals.map((goal) => {
                const progress = getGoalProgress(goal);
                const detail = `${formatGoalValue(goal.currentValue, goal.unit)} de ${formatGoalValue(
                  goal.targetValue,
                  goal.unit,
                )}`;

                return (
                  <article className="goal-card" key={goal.id}>
                    <div className="habit-card-header">
                      <div>
                        <h3>{goal.title}</h3>
                        <p>{goal.category}</p>
                      </div>
                      <span className={`status-pill goal-status-${goal.status}`}>
                        {goal.status}
                      </span>
                    </div>

                    <ProgressBar detail={detail} label="Avance" value={progress} />

                    <div className="goal-meta">
                      <span>Limite: {goal.dueDate || 'sin fecha'}</span>
                    </div>

                    <div className="task-actions">
                      {goal.status !== 'completada' && (
                        <button
                          className="icon-button"
                          type="button"
                          aria-label="Completar meta"
                          onClick={() => completeGoal(goal.id)}
                        >
                          <Check size={17} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        className="icon-button"
                        type="button"
                        aria-label="Editar meta"
                        onClick={() => handleEditGoal(goal)}
                      >
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                      <button
                        className="icon-button danger-button"
                        type="button"
                        aria-label="Eliminar meta"
                        onClick={() => handleDeleteGoal(goal.id)}
                      >
                        <Trash2 size={17} aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <p className="empty-state">Crea una meta general para medir tu avance.</p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

export default GoalsPage;
