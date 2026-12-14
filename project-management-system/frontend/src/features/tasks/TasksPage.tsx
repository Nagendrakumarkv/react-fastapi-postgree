import { useEffect, useState } from 'react';

import TaskTable from './components/TaskTable';
import KanbanBoard from './components/KanbanBoard';
import TaskAttachmentManager from './components/TaskAttachmentManager';

import {
  useTasks,
  useUpdateTaskStatus,
} from '../../hooks/queries/useTasks';

import type {
  TaskFilters,
  TaskSortField,
  TaskStatus,
} from '../../types/task';

import './tasks.css';

type ViewMode = 'table' | 'kanban';

const initialFilters: TaskFilters = {
  page: 1,
  pageSize: 10,
  search: '',
  status: 'All',
  sortBy: 'created_at',
  sortOrder: 'desc',
};

export default function TasksPage() {
  const [view, setView] = useState<ViewMode>('table');
  const [search, setSearch] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState('');

  const [filters, setFilters] =
    useState<TaskFilters>(initialFilters);

  const [debouncedSearch, setDebouncedSearch] =
    useState('');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  useEffect(() => {
    setFilters((current) => ({
      ...current,
      page: 1,
      search: debouncedSearch,
    }));
  }, [debouncedSearch]);

  const activeFilters: TaskFilters =
    view === 'table'
      ? filters
      : {
          ...filters,
          page: 1,
          pageSize: 100,
          status: 'All',
        };

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useTasks(activeFilters);

  const updateStatusMutation = useUpdateTaskStatus();

  const tasks = data?.items ?? [];

  const selectedTask = tasks.find(
    (task) => task.id === selectedTaskId
  );

  function handleStatusChange(
    taskId: string,
    status: TaskStatus
  ) {
    updateStatusMutation.mutate({
      taskId,
      status,
    });
  }

  function handleSortChange(field: TaskSortField) {
    setFilters((current) => ({
      ...current,
      page: 1,
      sortBy: field,
      sortOrder:
        current.sortBy === field &&
        current.sortOrder === 'asc'
          ? 'desc'
          : 'asc',
    }));
  }

  function handleStatusFilter(
    status: TaskStatus | 'All'
  ) {
    setFilters((current) => ({
      ...current,
      page: 1,
      status,
    }));
  }

  if (isLoading) {
    return (
      <div className="tasks-loading">
        Loading tasks...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="tasks-error">
        Failed to load tasks:{' '}
        {error instanceof Error
          ? error.message
          : 'Unknown error'}
      </div>
    );
  }

  return (
    <main className="tasks-page">
      <div className="tasks-page-header">
        <div>
          <h1>Task Management</h1>
          <p>
            Manage tasks and their supporting documents.
          </p>
        </div>

        <div className="view-switch">
          <button
            type="button"
            className={view === 'table' ? 'active' : ''}
            onClick={() => setView('table')}
          >
            Table View
          </button>

          <button
            type="button"
            className={view === 'kanban' ? 'active' : ''}
            onClick={() => setView('kanban')}
          >
            Kanban View
          </button>
        </div>
      </div>

      <div className="tasks-toolbar">
        <input
          type="search"
          value={search}
          placeholder="Search tasks..."
          onChange={(event) => setSearch(event.target.value)}
        />

        {view === 'table' && (
          <select
            value={filters.status}
            onChange={(event) =>
              handleStatusFilter(
                event.target.value as TaskStatus | 'All'
              )
            }
          >
            <option value="All">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        )}

        {isFetching && (
          <span className="fetching-indicator">
            Updating...
          </span>
        )}
      </div>

      {view === 'table' ? (
        <TaskTable
          tasks={tasks}
          filters={filters}
          total={data?.total ?? 0}
          totalPages={data?.totalPages ?? 0}
          onPageChange={(page) =>
            setFilters((current) => ({
              ...current,
              page,
            }))
          }
          onSortChange={handleSortChange}
          onStatusChange={handleStatusChange}
          isUpdating={updateStatusMutation.isPending}
        />
      ) : (
        <>
          <div className="kanban-info">
            Showing up to 100 matching tasks.
          </div>

          <KanbanBoard
            tasks={tasks}
            onStatusChange={handleStatusChange}
          />
        </>
      )}

      <section className="task-attachment-section">
        <div className="task-attachment-heading">
          <div>
            <h2>Task Documents</h2>
            <p>
              Select a task to manage its attachments.
            </p>
          </div>
        </div>

        <select
          className="task-attachment-selector"
          value={selectedTaskId}
          onChange={(event) =>
            setSelectedTaskId(event.target.value)
          }
        >
          <option value="">Select a task</option>

          {tasks.map((task) => (
            <option key={task.id} value={task.id}>
              {task.title}
            </option>
          ))}
        </select>

        {selectedTask && (
          <TaskAttachmentManager
            taskId={selectedTask.id}
            taskTitle={selectedTask.title}
          />
        )}

        {selectedTaskId && !selectedTask && (
          <p className="attachment-empty">
            This task is not in the currently displayed results.
            Select another task or return to its page.
          </p>
        )}
      </section>

      {updateStatusMutation.isError && (
        <p className="mutation-error">
          Could not update task status. Please try again.
        </p>
      )}
    </main>
  );
}