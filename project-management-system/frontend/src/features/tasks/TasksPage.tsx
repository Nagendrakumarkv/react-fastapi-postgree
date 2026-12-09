
import { useEffect, useState } from 'react';

import TaskTable from './components/TaskTable';
import KanbanBoard from './components/KanbanBoard';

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
  const [filters, setFilters] =
    useState<TaskFilters>(initialFilters);

  const [debouncedSearch, setDebouncedSearch] =
    useState('');

  // Debounce search input
  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 400);

    return () => window.clearTimeout(timeoutId);
  }, [search]);

  // Derive filters without synchronizing state through an effect
  const tableFilters: TaskFilters = {
    ...filters,
    page: search !== debouncedSearch ? 1 : filters.page,
    search: debouncedSearch,
  };

  const boardFilters: TaskFilters = {
    ...tableFilters,
    page: 1,
    pageSize: 100,
    status: 'All',
  };

  const activeFilters =
    view === 'table' ? tableFilters : boardFilters;

  const {
    data,
    isLoading,
    isError,
    error,
    isFetching,
  } = useTasks(activeFilters);

  const updateStatusMutation = useUpdateTaskStatus();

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

  const tasks = data?.items ?? [];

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
            Manage your tasks using table or Kanban view.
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
          filters={activeFilters}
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

      {updateStatusMutation.isError && (
        <p className="mutation-error">
          Could not update task status. Please try again.
        </p>
      )}
    </main>
  );
}
