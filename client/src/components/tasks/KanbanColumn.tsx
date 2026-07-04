import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import type { Task, TaskStatus } from '@/types';
import { KanbanCard } from './KanbanCard';
import { AddTaskForm } from './AddTaskForm';

interface Props {
  columnId:  TaskStatus;
  label:     string;
  color:     string;
  tasks:     Task[];
  projectId?: number;
}

export function KanbanColumn({ columnId, label, color, tasks, projectId }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  return (
    <div className="kanban-col" style={{ borderColor: isOver ? 'var(--accent)' : undefined }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: '1px solid var(--b1)', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--t0)' }}>{label}</span>
        <span style={{ fontSize: 11, color: 'var(--t3)', background: 'var(--b2)', padding: '1px 7px', borderRadius: 20, marginLeft: 'auto' }}>
          {tasks.length}
        </span>
      </div>

      {/* Cards */}
      <div className="kanban-cards" ref={setNodeRef}>
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map(task => (
            <KanbanCard key={task.id} task={task} />
          ))}
        </SortableContext>
      </div>

      {/* Add task footer */}
      <div style={{ padding: '8px 10px', borderTop: '1px solid var(--b1)', flexShrink: 0 }}>
        <AddTaskForm projectId={projectId} status={columnId} />
      </div>
    </div>
  );
}
