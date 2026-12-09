import { useDroppable } from '@dnd-kit/core';

import TaskCard from './TaskCard';

import type {
  Task,
  TaskStatus,
} from '../../../types/task';

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
}

const columnTitles: Record<TaskStatus, string> = {
  Pending: 'To Do',
  'In Progress': 'In Progress',
  Completed: 'Completed',
};

export default function KanbanColumn({
  status,
  tasks,
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: status,
  });

  return (
    <section
      ref={setNodeRef}
      className={`kanban-column ${isOver ? 'kanban-column-over' : ''}`}
    >
      <div className="kanban-column-header">
        <h3>{columnTitles[status]}</h3>
        <span className="kanban-count">{tasks.length}</span>
      </div>

      <div className="kanban-column-content">
        {tasks.length === 0 ? (
          <p className="kanban-empty">
            Drop a task here
          </p>
        ) : (
          tasks.map((task) => (
            <TaskCard key={task.id} task={task} />
          ))
        )}
      </div>
    </section>
  );
}