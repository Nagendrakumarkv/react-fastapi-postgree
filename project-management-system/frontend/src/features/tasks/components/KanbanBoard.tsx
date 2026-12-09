import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';

import KanbanColumn from './KanbanColumn';

import type {
  Task,
  TaskStatus,
} from '../../../types/task';

interface KanbanBoardProps {
  tasks: Task[];
  onStatusChange: (
    taskId: string,
    status: TaskStatus
  ) => void;
}

const statuses: TaskStatus[] = [
  'Pending',
  'In Progress',
  'Completed',
];

export default function KanbanBoard({
  tasks,
  onStatusChange,
}: KanbanBoardProps) {
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor)
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;

    if (!over) return;

    const taskId = String(active.id);
    const newStatus = String(over.id) as TaskStatus;

    if (!statuses.includes(newStatus)) return;

    const task = tasks.find((item) => item.id === taskId);

    if (!task || task.status === newStatus) return;

    onStatusChange(taskId, newStatus);
  }

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {statuses.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            tasks={tasks.filter(
              (task) => task.status === status
            )}
          />
        ))}
      </div>
    </DndContext>
  );
}