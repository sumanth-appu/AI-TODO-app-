import type { Task } from '@/types';
import { TaskItem } from './TaskItem';

interface Props {
  label:      string;
  tasks:      Task[];
  isOverdue?: boolean;
  onComplete: (id: number, completed: boolean) => void;
  onDelete:   (id: number) => void;
}

export function TaskGroup({ label, tasks, isOverdue, onComplete, onDelete }: Props) {
  if (tasks.length === 0) return null;

  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{
          fontSize: 12, fontWeight: 700, letterSpacing: '.04em',
          color: isOverdue ? 'var(--p1c)' : 'var(--t2)',
        }}>
          {label.toUpperCase()}
        </span>
        <span style={{
          fontSize: 11, fontWeight: 600,
          color: isOverdue ? 'var(--p1c)' : 'var(--t3)',
          background: isOverdue ? 'var(--p1bg)' : 'var(--b2)',
          padding: '1px 7px', borderRadius: 20,
        }}>
          {tasks.length}
        </span>
        <div style={{ flex: 1, height: 1, background: isOverdue ? 'var(--p1b)' : 'var(--b1)' }} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {tasks.map(t => (
          <TaskItem key={t.id} task={t} onComplete={onComplete} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
