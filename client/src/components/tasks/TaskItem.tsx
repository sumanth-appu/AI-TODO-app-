import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IconDots, IconTrash, IconEdit, IconCircleCheck } from '@tabler/icons-react';
import type { Task, Priority } from '@/types';
import { formatDueDate, isOverdue, isDueToday } from '@/lib/dateUtils';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/components/ui/ToastContainer';

const PRIORITY_STYLES: Record<Priority, { color: string; label: string }> = {
  P1:   { color: 'var(--p1c)', label: 'P1' },
  P2:   { color: 'var(--p2c)', label: 'P2' },
  P3:   { color: 'var(--p3c)', label: 'P3' },
  NONE: { color: 'var(--t3)',  label: ''   },
};

interface Props {
  task:       Task;
  onComplete: (id: number, completed: boolean) => void;
  onDelete:   (id: number) => void;
}

export function TaskItem({ task, onComplete, onDelete }: Props) {
  const [menu, setMenu] = useState(false);
  const [checkAnim, setCheckAnim] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { openTask } = useUiStore();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const overdue = isOverdue(task.dueDate);
  const today   = isDueToday(task.dueDate);
  const p       = PRIORITY_STYLES[task.priority];

  return (
    <div
      style={{
        display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '10px 12px', borderRadius: 8,
        background: 'var(--bg1)', border: '1px solid var(--b2)',
        cursor: 'pointer', position: 'relative',
        opacity: task.completed ? .55 : 1,
        transition: 'background .12s, border-color .12s, opacity .15s',
        animation: deleting ? 'taskDelete 200ms ease-out forwards' : undefined,
      }}
      onAnimationEnd={deleting ? () => onDelete(task.id) : undefined}
      onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--b0)')}
      onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--b2)')}
      onClick={() => openTask(task.id)}
    >
      {/* Checkbox */}
      <button
        onClick={e => {
          e.stopPropagation();
          const completing = !task.completed;
          if (completing) setCheckAnim(true);
          onComplete(task.id, completing);
          if (completing) {
            showToast('Task completed', 'success', {
              label: 'Undo',
              onClick: () => onComplete(task.id, false),
            });
          }
        }}
        onAnimationEnd={() => setCheckAnim(false)}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
        style={{
          width: 18, height: 18, flexShrink: 0, marginTop: 1,
          borderRadius: '50%', border: `2px solid ${p.color}`,
          background: task.completed ? p.color : 'transparent',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'background .15s',
          animation: checkAnim ? 'ckPop 150ms ease-out' : undefined,
        }}
      >
        {task.completed && <IconCircleCheck size={12} color="#fff" />}
      </button>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 13, color: 'var(--t0)', fontWeight: 500,
          textDecoration: task.completed ? 'line-through' : 'none',
          lineHeight: 1.4,
        }}>{task.title}</p>

        {/* Meta row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
          {/* Priority chip */}
          {task.priority !== 'NONE' && (
            <span style={{ fontSize: 10, fontWeight: 700, color: p.color, background: 'var(--b1)', padding: '1px 5px', borderRadius: 4 }}>
              {p.label}
            </span>
          )}

          {/* Due date */}
          {task.dueDate && (
            <span style={{ fontSize: 11, color: overdue ? 'var(--p1c)' : today ? 'var(--ok)' : 'var(--t2)' }}>
              {formatDueDate(task.dueDate)}
            </span>
          )}

          {/* Project */}
          {task.project && (
            <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: 'var(--t2)' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: task.project.color }} />
              {task.project.name}
            </span>
          )}

          {/* Labels — L-04: click navigates to /labels/:id */}
          {task.labels.map(l => (
            <button
              key={l.id}
              onClick={e => { e.stopPropagation(); navigate(`/labels/${l.id}`); }}
              style={{ fontSize: 10, color: l.color, background: `${l.color}22`, padding: '1px 5px', borderRadius: 4, border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}
            >
              {l.name}
            </button>
          ))}

          {/* Subtask count */}
          {(task._count?.subtasks ?? 0) > 0 && (
            <span style={{ fontSize: 10, color: 'var(--t2)', background: 'var(--b1)', padding: '1px 5px', borderRadius: 4 }}>
              {task.subtasks.filter(s => s.completed).length}/{task._count?.subtasks} done
            </span>
          )}
        </div>
      </div>

      {/* Context menu */}
      <div style={{ position: 'relative' }}>
        <button
          onClick={e => { e.stopPropagation(); setMenu(m => !m); }}
          aria-label="Task options"
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', padding: 4, borderRadius: 6, display: 'flex', opacity: menu ? 1 : 0 }}
          className="task-menu-btn"
        >
          <IconDots size={15} />
        </button>
        {menu && (
          <div
            onClick={e => e.stopPropagation()}
            style={{
              position: 'absolute', right: 0, top: 24, zIndex: 100,
              background: 'var(--bg2)', border: '1px solid var(--b0)',
              borderRadius: 8, padding: 4, minWidth: 140,
              boxShadow: '0 8px 24px rgba(0,0,0,.4)',
            }}
          >
            <button onClick={() => { openTask(task.id); setMenu(false); }} style={menuItem}>
              <IconEdit size={13} /> Edit
            </button>
            <button onClick={() => { setDeleting(true); setMenu(false); }} style={{ ...menuItem, color: 'var(--p1c)' }}>
              <IconTrash size={13} /> Delete
            </button>
          </div>
        )}
      </div>

      <style>{`.task-item:hover .task-menu-btn{opacity:1!important}`}</style>
    </div>
  );
}

const menuItem: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8,
  padding: '7px 10px', fontSize: 12, color: 'var(--t1)',
  background: 'none', border: 'none', cursor: 'pointer',
  width: '100%', borderRadius: 6, textAlign: 'left',
};
