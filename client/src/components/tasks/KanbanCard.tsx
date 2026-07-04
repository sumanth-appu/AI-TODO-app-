import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task, Priority } from '@/types';
import { formatDueDate, isOverdue } from '@/lib/dateUtils';
import { useUiStore } from '@/store/uiStore';

const P_COLORS: Record<Priority, string> = {
  P1: 'var(--p1c)', P2: 'var(--p2c)', P3: 'var(--p3c)', NONE: 'var(--t3)',
};

interface Props {
  task:       Task;
  isDragging?: boolean;
}

export function KanbanCard({ task, isDragging }: Props) {
  const { openTask }   = useUiStore();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging: sorting } =
    useSortable({ id: task.id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity:   isDragging || sorting ? .5 : 1,
    cursor:    isDragging ? 'grabbing' : 'grab',
    background:    'var(--bg2)',
    border:        '1px solid var(--b1)',
    borderRadius:  8,
    padding:       '10px 12px',
    userSelect:    'none',
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} onClick={() => openTask(task.id)}>
      <p style={{ fontSize: 13, fontWeight: 500, color: 'var(--t0)', lineHeight: 1.4, marginBottom: 6 }}>
        {task.title}
      </p>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {task.priority !== 'NONE' && (
          <span style={{ fontSize: 10, fontWeight: 700, color: P_COLORS[task.priority], background: 'var(--b1)', padding: '1px 5px', borderRadius: 4 }}>
            {task.priority}
          </span>
        )}
        {task.dueDate && (
          <span style={{ fontSize: 11, color: isOverdue(task.dueDate) ? 'var(--p1c)' : 'var(--t2)' }}>
            {formatDueDate(task.dueDate)}
          </span>
        )}
        {task.project && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--t2)', marginLeft: 'auto' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: task.project.color }} />
            {task.project.name}
          </span>
        )}
      </div>
      {task.labels.length > 0 && (
        <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
          {task.labels.map(l => (
            <span key={l.id} style={{ fontSize: 10, color: l.color, background: `${l.color}22`, padding: '1px 5px', borderRadius: 4 }}>
              {l.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
