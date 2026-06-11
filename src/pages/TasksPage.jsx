import { useMemo, useState } from 'react';
import { AlarmClock, Check, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  taskAlertTypes,
  taskCategories,
  taskPriorities,
  taskStatuses,
} from '../data/tasksData.js';
import { useVida } from '../context/VidaContext.jsx';

const emptyForm = {
  title: '',
  description: '',
  priority: 'media',
  dueDate: '',
  category: 'personal',
  status: 'pendiente',
  createAlert: false,
  alertType: 'tarea proxima',
  alertDateTime: '',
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
      category: formData.category,
      status: formData.status,
      alert: formData.createAlert
        ? {
            type: formData.alertType,
            dateTime: formData.alertDateTime,
            status: 'activa',
          }
        : null,
    };

    if (editingTaskId) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === editingTaskId
            ? { ...taskPayload, id: editingTaskId }
            : task,
        ),
      );
      resetForm();
      return;
    }

    const newTask = {
      ...taskPayload,
      id: Date.now(),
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
      category: task.category,
      status: task.status,
      createAlert: Boolean(task.alert),
      alertType: task.alert?.type || 'tarea proxima',
      alertDateTime: task.alert?.dateTime || '',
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
            Organiza tus pendientes por prioridad, categoria, fecha limite y
            estado. Estos datos son temporales hasta conectar Supabase.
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
              Fecha limite
              <input
                name="dueDate"
                onChange={handleInputChange}
                type="date"
                value={formData.dueDate}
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

            <label>
              Estado
              <select
                name="status"
                onChange={handleInputChange}
                value={formData.status}
              >
                {taskStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="checkbox-row">
            <input
              checked={formData.createAlert}
              name="createAlert"
              onChange={handleInputChange}
              type="checkbox"
            />
            <span>Crear alerta para esta tarea</span>
          </label>

          {formData.createAlert && (
            <div className="alert-options">
              <label>
                Tipo de alerta
                <select
                  name="alertType"
                  onChange={handleInputChange}
                  value={formData.alertType}
                >
                  {taskAlertTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Fecha y hora de alerta
                <input
                  name="alertDateTime"
                  onChange={handleInputChange}
                  type="datetime-local"
                  value={formData.alertDateTime}
                />
              </label>
            </div>
          )}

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
                    <span>{task.dueDate || 'sin fecha'}</span>
                    {task.alert && (
                      <span className="task-alert-tag">
                        <AlarmClock size={14} aria-hidden="true" />
                        {task.alert.dateTime || task.alert.type}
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
