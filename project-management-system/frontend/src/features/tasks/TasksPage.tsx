import { useEffect, useState } from 'react';

import { taskService } from '../../services/api/task.service';
import { getApiErrorMessage } from '../../services/api/api-error';

import type { Task, TaskStatus } from '../../types/task';

function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function fetchTasks() {
    try {
      setLoading(true);
      setError('');

      const data = await taskService.getAll();
      setTasks(data);
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchTasks();
  }, []);

  async function handleCreateTask(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!title.trim()) {
      return;
    }

    try {
      setSubmitting(true);
      setError('');

      const createdTask = await taskService.create({
        title: title.trim(),
        status: 'Pending'
      });

      setTasks((previous) => [createdTask, ...previous]);
      setTitle('');
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusChange(
    id: string,
    status: TaskStatus
  ) {
    try {
      setError('');

      const updatedTask = await taskService.updateStatus(id, status);

      setTasks((previous) =>
        previous.map((task) =>
          task.id === id ? updatedTask : task
        )
      );
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    }
  }

  async function handleDeleteTask(id: string) {
    try {
      setError('');

      await taskService.delete(id);

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    } catch (err: unknown) {
      setError(getApiErrorMessage(err));
    }
  }

  if (loading) {
    return <p>Loading tasks...</p>;
  }

  return (
    <section>
      <h2>Tasks</h2>

      {error && (
        <p className="api-error" role="alert">
          {error}
        </p>
      )}

      <form onSubmit={handleCreateTask} className="task-form">
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter task title"
        />

        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="task-list">
        <h3>All Tasks ({tasks.length})</h3>

        {tasks.length === 0 ? (
          <p>No tasks found.</p>
        ) : (
          tasks.map((task) => (
            <article className="task-card" key={task.id}>
              <h4>{task.title}</h4>

              <select
                value={task.status}
                onChange={(event) =>
                  void handleStatusChange(
                    task.id,
                    event.target.value as TaskStatus
                  )
                }
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <button
                type="button"
                onClick={() => void handleDeleteTask(task.id)}
              >
                Delete
              </button>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default TasksPage;