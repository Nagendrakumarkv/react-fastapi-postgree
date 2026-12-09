import type {
  Task,
  TaskFilters,
  TaskSortField,
  TaskStatus,
} from '../../../types/task';

interface TaskTableProps {
  tasks: Task[];
  filters: TaskFilters;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onSortChange: (field: TaskSortField) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  isUpdating: boolean;
}

const statuses: TaskStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
];

export default function TaskTable({
  tasks,
  filters,
  total,
  totalPages,
  onPageChange,
  onSortChange,
  onStatusChange,
  isUpdating,
}: TaskTableProps) {
  function sortButton(
    label: string,
    field: TaskSortField
  ) {
    const active = filters.sortBy === field;

    return (
      <button
        type="button"
        className="table-sort-button"
        onClick={() => onSortChange(field)}
      >
        {label}
        {active && (
          <span>
            {filters.sortOrder === 'asc' ? ' ↑' : ' ↓'}
          </span>
        )}
      </button>
    );
  }

  return (
    <div className="task-table-wrapper">
      <table className="task-table">
        <thead>
          <tr>
            <th>{sortButton('Task', 'title')}</th>
            <th>{sortButton('Status', 'status')}</th>
            <th>{sortButton('Created', 'created_at')}</th>
          </tr>
        </thead>

        <tbody>
          {tasks.length === 0 ? (
            <tr>
              <td colSpan={3} className="empty-table">
                No tasks found.
              </td>
            </tr>
          ) : (
            tasks.map((task) => (
              <tr key={task.id}>
                <td>
                  <strong>{task.title}</strong>
                </td>

                <td>
                  <select
                    className={`status-select status-${task.status
                      .toLowerCase()
                      .replaceAll(' ', '-')}`}
                    value={task.status}
                    disabled={isUpdating}
                    onChange={(event) =>
                      onStatusChange(
                        task.id,
                        event.target.value as TaskStatus
                      )
                    }
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </td>

                <td>
                  {new Date(task.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="task-pagination">
        <span>
          {total === 0
            ? 'No results'
            : `Showing ${((filters.page - 1) * filters.pageSize) + 1}–${Math.min(
                filters.page * filters.pageSize,
                total
              )} of ${total}`}
        </span>

        <div className="pagination-actions">
          <button
            type="button"
            disabled={filters.page <= 1}
            onClick={() => onPageChange(filters.page - 1)}
          >
            Previous
          </button>

          <span>
            Page {filters.page} of {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            disabled={
              totalPages === 0 || filters.page >= totalPages
            }
            onClick={() => onPageChange(filters.page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}