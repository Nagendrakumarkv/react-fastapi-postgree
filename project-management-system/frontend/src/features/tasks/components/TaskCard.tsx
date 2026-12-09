import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import type { Task } from '../../../types/task';

interface TaskCardProps {
  task: Task;
}

export default function TaskCard({ task }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    isDragging,
  } = useDraggable({
    id: task.id,
    data: {
      status: task.status,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.4 : 1,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      className="kanban-task-card"
      {...listeners}
      {...attributes}
    >
      <div className="kanban-card-header">
        <span className="kanban-card-label">TASK</span>
        <span className="drag-indicator">⠿</span>
      </div>

      <h4>{task.title}</h4>

      <div className="kanban-card-footer">
        <span>
          Created {new Date(task.createdAt).toLocaleDateString()}
        </span>
      </div>
    </article>
  );
}