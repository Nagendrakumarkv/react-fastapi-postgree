import { useState, type FormEvent } from 'react';

import {
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTaskStatus
} from '../../hooks/queries/useTasks';

import { getApiErrorMessage } from '../../services/api/api-error';

import type { TaskFilters } from '../../services/api/task.service';
import type { TaskStatus } from '../../types/task';

function TasksPage() {
  const [title, setTitle] = useState('');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  const pageSize = 10;

  const filters: TaskFilters = {
    page,
    pageSize,
    search,
    status
  };

  const tasksQuery = useTasks(filters);
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTaskStatus();
  const deleteMutation = useDeleteTask();

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) return;

    try {
      await createMutation.mutateAsync({
        title: title.trim(),
        status: 'Pending'
      });

      setTitle('');
      setPage(1);
    } catch {
      // Mutation error is displayed below.
    }
  }

  async function handleStatusChange(id: string, nextStatus: TaskStatus) {
    try {
      await updateMutation.mutateAsync({
        id,
        status: nextStatus
      });
    } catch {
      // Mutation error is displayed below.
    }
  }

  async function handleDeleteTask(id: string) {
    try {
      await deleteMutation.mutateAsync(id);
    } catch {
      // Optimistic cache is restored by the mutation hook.
    }
  }

  const response = tasksQuery.data;
  const tasks = response?.items ?? [];

  const mutationError =
    createMutation.error ??
    updateMutation.error ??
    deleteMutation.error;

  if (tasksQuery.isLoading) {
    return <p>Loading tasks...</p>;
  }

  if (tasksQuery.isError) {
    return (
      <p className="api-error" role="alert">
        {getApiErrorMessage(tasksQuery.error)}
      </p>
    );
  }

  return (
    <section>
      <h2>Tasks</h2>

      {mutationError && (
        <p className="api-error" role="alert">
          {getApiErrorMessage(mutationError)}
        </p>
      )}

      <form onSubmit={handleCreateTask} className="task-form">
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Enter task title"
        />

        <button type="submit" disabled={createMutation.isPending}>
          {createMutation.isPending ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      <div className="task-filters">
        <input
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Search tasks..."
        />

        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        >
          <option value="All">All statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <h3>Tasks ({response?.total ?? 0})</h3>

      {tasksQuery.isFetching && <p>Updating task list...</p>}

      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        tasks.map((task) => (
          <article className="task-card" key={task.id}>
            <strong>{task.title}</strong>

            <select
              value={task.status}
              onChange={(event) =>
                void handleStatusChange(
                  task.id,
                  event.target.value as TaskStatus
                )
              }
              disabled={updateMutation.isPending}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>

            <button
              type="button"
              onClick={() => void handleDeleteTask(task.id)}
              disabled={deleteMutation.isPending}
            >
              Delete
            </button>
          </article>
        ))
      )}

      <div className="pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((previous) => previous - 1)}
        >
          Previous
        </button>

        <span>
          Page {response?.page ?? page} of {response?.totalPages ?? 0}
        </span>

        <button
          type="button"
          disabled={!response || page >= response.totalPages}
          onClick={() => setPage((previous) => previous + 1)}
        >
          Next
        </button>
      </div>
    </section>
  );
}

export default TasksPage;