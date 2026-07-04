import {
  DndContext, DragOverlay, PointerSensor, KeyboardSensor,
  useSensor, useSensors, type DragEndEvent, closestCorners,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useState } from 'react';
import type { Task, TaskStatus } from '@/types';
import { KanbanColumn } from './KanbanColumn';
import { KanbanCard } from './KanbanCard';
import { useUpdateTaskStatus } from '@/hooks/useTasks';

const COLUMNS: { id: TaskStatus; label: string; color: string }[] = [
  { id: 'BACKLOG',     label: 'Backlog',     color: 'var(--t3)' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'var(--warn)' },
  { id: 'DONE',        label: 'Done',        color: 'var(--ok)' },
];

interface Props {
  tasks:     Task[];
  projectId?: number;
}

export function KanbanBoard({ tasks, projectId }: Props) {
  const updateStatus = useUpdateTaskStatus();
  const [activeId, setActiveId] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null;

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const overId = over.id as string;
    const newStatus = COLUMNS.find(c => c.id === overId)?.id;
    if (!newStatus) return;
    const task = tasks.find(t => t.id === active.id);
    if (task && task.status !== newStatus) {
      updateStatus.mutate({ id: task.id, status: newStatus });
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={e => setActiveId(e.active.id as number)}
      onDragEnd={handleDragEnd}
    >
      <div className="kanban-board">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.id}
            columnId={col.id}
            label={col.label}
            color={col.color}
            tasks={tasks.filter(t => t.status === col.id)}
            projectId={projectId}
          />
        ))}
      </div>
      <DragOverlay>
        {activeTask ? <KanbanCard task={activeTask} isDragging /> : null}
      </DragOverlay>
    </DndContext>
  );
}
