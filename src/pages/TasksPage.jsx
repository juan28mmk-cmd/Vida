import { useMemo, useState } from 'react';
import { AlarmClock, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  taskCategories,
  taskPriorities,
} from '../data/tasksData.js';
import { useVida } from '../context/VidaContext.jsx';

const weekdays = [
  { label: 'Dom', value: 0 },
  { label: 'Lun', value: 1 },
  { label: 'Mar', value: 2 },
  { label: 'Mie', value: 3 },
  { label: 'Jue', value: 4 },
  { label: 'Vie', value: 5 },
  { label: 'Sab', value: 6 },
];

const emptyForm = {
  title: '',
  description: '',
  priority: 'media',
  dueDate: '',
  repeatUntil: '',
  repeatDays: [],
  category: 'personal',
  createAlert: false,
};

function TasksPage() {
  const { setTasks, tasks } = useVida();
  const [formData, setFormData] = useState(emptyForm);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const summary = useMemo(() => {
    const completed = tasks.filter((task) => task.status === 'completada').length;
    const pending = tasks.filter((task) => task.status !== 'completada').length;
    const highPriority = tasks.filter((task) => task.priority === 'alta').length;
    const activeAlerts = tasks.filter((task) => task.alert?.status === 'activa').length;

    return { activeAlerts, completed, pending, highPriority, total: tasks.length };
  }, [tasks]);

  function handleInputChange(event) {
    const { checked, name, type, value } = event.target;
    setFormData((currentData) => ({
      ...currentData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }

  function handleRepeatDayChange(dayValue) {
    setFormData((currentData) => {
      const repeatDays = currentData.repeatDays.includes(dayValue)
        ? currentData.repeatDays.filter((day) => day !== dayValue)
        : [...currentData.repeatDays, dayValue];

      return {
        ...currentData,
        repeatDays,
      };
    });
  }

  function resetForm() {
    setFormData(emptyForm);
    setEditingTaskId(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const normalizedTitle = formData.title.trim();
    if (!normalizedTitle) return;

    const taskPayload = {
      title: normalizedTitle,
      description: formData.description,
      priority: formData.priority,
      dueDate: formData.dueDate,
      repeatUntil: formData.repeatUntil,
      repeatDays: formData.repeatDays,
      category: formData.category,
      alert: formData.createAlert
        ? {
            type: 'tarea programada',
            dateTime: formData.repeatDays.length > 0 ? formData.repeatUntil : formData.dueDate,
            status: 'activa',
          }
        : null,
    };

    if (editingTaskId) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === editingTaskId
            ? { ...task, ...taskPayload, id: editingTaskId }
            : task,
        ),
      );
      resetForm();
      return;
    }

    const newTask = {
      ...taskPayload,
      id: Date.now(),
      status: 'pendiente',
    };

    setTasks((currentTasks) => [newTask, ...currentTasks]);
    resetForm();
  }

  function handleEditTask(task) {
    setFormData({
      title: task.title,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      repeatUntil: task.repeatUntil || '',
      repeatDays: task.repeatDays || [],
      category: task.category,
      createAlert: Boolean(task.alert),
    });
    setEditingTaskId(task.id);
  }

  function handleDeleteTask(taskId) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));

    if (editingTaskId === taskId) {
      resetForm();
    }
  }

  function handleCompleteTask(taskId) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId ? { ...task, status: 'completada' } : task,
      ),
    );
  }

  return (
    <div className="tasks-page">
      <section className="tasks-hero">
        <div>
          <p className="eyebrow">Agenda</p>
          <h2>Tareas</h2>
          <p>
            Organiza tus pendientes por prioridad, categoria, alertas automaticas
            y repeticion semanal.
          </p>
        </div>

        <div className="tasks-summary">
          <span>{summary.total} totales</span>
          <span>{summary.pending} pendientes</span>
          <span>{summary.completed} completadas</span>
          <span>{summary.activeAlerts} alertas activas</span>
        </div>
      </section>

      <section className="tasks-workspace">
        <form className="task-form panel" onSubmit={handleSubmit}>
          <div className="panel-header">
            <div>
              <p className="eyebrow">{editingTaskId ? 'Editar' : 'Nueva'}</p>
              <h2>{editingTaskId ? 'Actualizar tarea' : 'Crear tarea'}</h2>
            </div>
          </div>

          <label>
            Titulo
            <input
              name="title"
              onChange={handleInputChange}
              placeholder="Ej: Estudiar SQL 1 hora"
              type="text"
              value={formData.title}
            />
          </label>

          <label>
            Descripcion
            <textarea
              name="description"
              onChange={handleInputChange}
              placeholder="Detalle breve de la tarea"
              rows="4"
              value={formData.description}
            />
          </label>

          <div className="form-grid">
            <label>
              Prioridad
              <select
                name="priority"
                onChange={handleInputChange}
                value={formData.priority}
              >
                {taskPriorities.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Fecha de inicio
              <input
                name="dueDate"
                onChange={handleInputChange}
                type="date"
                value={formData.dueDate}
              />
            </label>

            <label>
              Repetir hasta
              <input
                name="repeatUntil"
                onChange={handleInputChange}
                type="date"
                value={formData.repeatUntil}
              />
            </label>

            <label>
              Categoria
              <select
                name="category"
                onChange={handleInputChange}
                value={formData.category}
              >
                {taskCategories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="weekday-picker" aria-label="Dias de repeticion">
            {weekdays.map((day) => (
              <label
                className={
                  formData.repeatDays.includes(day.value)
                    ? 'weekday-option weekday-option-active'
                    : 'weekday-option'
                }
                key={day.value}
              >
                <input
                  checked={formData.repeatDays.includes(day.value)}
                  onChange={() => handleRepeatDayChange(day.value)}
                  type="checkbox"
                />
                {day.label}
              </label>
            ))}
          </div>

          <label className="checkbox-row">
            <input
              checked={formData.createAlert}
              name="createAlert"
              onChange={handleInputChange}
              type="checkbox"
            />
            <span>Crear alerta automatica para esta tarea</span>
          </label>

          <div className="form-actions">
            <button className="primary-button" type="submit">
              <Plus size={18} aria-hidden="true" />
              {editingTaskId ? 'Guardar cambios' : 'Crear tarea'}
            </button>
            {editingTaskId && (
              <button className="ghost-button" type="button" onClick={resetForm}>
                Cancelar
              </button>
            )}
          </div>
        </form>

        <section className="tasks-list panel" aria-label="Lista de tareas">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Pendientes</p>
              <h2>Lista de tareas</h2>
            </div>
          </div>

          <div className="task-board">
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <article className="task-item" key={task.id}>
                  <div className="task-item-main">
                    <div>
                      <h3>{task.title}</h3>
                      <p>{task.description}</p>
                    </div>
                    <span className={`status-pill status-${task.status.replace(' ', '-')}`}>
                      {task.status}
                    </span>
                  </div>

                  <div className="task-tags">
                    <span className={`priority priority-${task.priority}`}>
                      {task.priority}
                    </span>
                    <span>{task.category}</span>
                    <span>{task.dueDate || 'sin inicio'}</span>
                    {task.repeatDays?.length > 0 && (
                      <span>
                        Repite: {task.repeatDays
                          .map((day) => weekdays.find((weekday) => weekday.value === day)?.label)
                          .join(', ')}
                      </span>
                    )}
                    {task.alert && (
                      <span className="task-alert-tag">
                        <AlarmClock size={14} aria-hidden="true" />
                        alerta automatica
                      </span>
                    )}
                  </div>

                  <div className="task-actions">
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Marcar tarea como completada"
                      onClick={() => handleCompleteTask(task.id)}
                    >
                      <Check size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label="Editar tarea"
                      onClick={() => handleEditTask(task)}
                    >
                      <Pencil size={17} aria-hidden="true" />
                    </button>
                    <button
                      className="icon-button danger-button"
                      type="button"
                      aria-label="Eliminar tarea"
                      onClick={() => handleDeleteTask(task.id)}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))
            ) : (
              <p className="empty-state">Crea tu primera tarea para empezar tu agenda.</p>
            )}
          </div>
        </section>
      </section>
    </div>
  );
}

export default TasksPage;
