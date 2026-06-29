import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { tasksApi } from '@/api/tasks';
import { IconX, IconTrash, IconFlag, IconCalendar, IconRepeat } from '@tabler/icons-react';
import { useUiStore } from '@/store/uiStore';
import { useTask, useUpdateTask, useDeleteTask, useCompleteTask, useCreateTask, taskKeys } from '@/hooks/useTasks';
import { useLabels } from '@/hooks/useLabels';
import { useToast } from '@/components/ui/ToastContainer';
import { formatDueDate, isOverdue, format } from '@/lib/dateUtils';
import type { Priority, Recurring } from '@/types';

const P_COLORS: Record<Priority, string> = {
  P1: 'var(--p1c)', P2: 'var(--p2c)', P3: 'var(--p3c)', NONE: 'var(--t3)',
};
const P_LABELS: Record<Priority, string> = { P1: 'Urgent', P2: 'High', P3: 'Medium', NONE: 'None' };

export function TaskDetailPanel({ taskId }: { taskId: number }) {
  const qc = useQueryClient();
  const { closeTask } = useUiStore();
  const { data: task, isLoading } = useTask(taskId);
  const { data: allLabels } = useLabels();
  const updateTask   = useUpdateTask();
  const deleteTask   = useDeleteTask();
  const completeTask = useCompleteTask();
  const createTask   = useCreateTask();
  const subtaskToggle = useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      tasksApi.complete(id, completed),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskKeys.detail(taskId) });
      qc.invalidateQueries({ queryKey: taskKeys.all });
    },
  });
  const { showToast } = useToast();
  const [editTitle, setEditTitle] = useState<string | null>(null);
  const [recurringOpen, setRecurringOpen] = useState(false);
  const [labelPickerOpen, setLabelPickerOpen] = useState(false);
  const [addingSubtask, setAddingSubtask] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [deleteState, setDeleteState] = useState<'idle' | 'confirming'>('idle');

  const isOpen = taskId !== null;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      if (e.key === 'Escape') {
        if (!inInput) closeTask();
      } else if (e.key.toLowerCase() === 'e' && !inInput && task) {
        e.preventDefault();
        setEditTitle(task.title);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [closeTask, task]);

  const handleTitleBlur = async () => {
    if (editTitle !== null && task && editTitle !== task.title) {
      await updateTask.mutateAsync({ id: task.id, input: { title: editTitle } });
    }
    setEditTitle(null);
  };

  const handleAddSubtask = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      setAddingSubtask(false);
      setNewSubtaskTitle('');
      return;
    }
    if (e.key !== 'Enter' || !newSubtaskTitle.trim()) return;
    await createTask.mutateAsync({ title: newSubtaskTitle.trim(), parentId: taskId });
    setNewSubtaskTitle('');
    setAddingSubtask(false);
  };

  const handleLabelToggle = async (labelId: number) => {
    if (!task) return;
    const current = task.labels.map(l => l.id);
    const updated = current.includes(labelId)
      ? current.filter(id => id !== labelId)
      : [...current, labelId];
    await updateTask.mutateAsync({ id: task.id, input: { labelIds: updated } });
  };

  const handleRecurring = async (val: Recurring | null) => {
    if (!task) return;
    setRecurringOpen(false);
    await updateTask.mutateAsync({ id: task.id, input: { recurring: val } });
  };

  const handleConfirmDelete = async () => {
    if (!task) return;
    const snapshot = {
      title:       task.title,
      description: task.description ?? undefined,
      dueDate:     task.dueDate ?? undefined,
      priority:    task.priority,
      projectId:   task.projectId ?? undefined,
      status:      task.status,
      labelIds:    task.labels.map(l => l.id),
    };
    closeTask();
    await deleteTask.mutateAsync(task.id);
    showToast(`"${snapshot.title}" deleted`, 'info', {
      label: 'Undo',
      onClick: () => createTask.mutateAsync(snapshot).catch(() => {}),
    });
  };

  return (
    <aside className={`detail-panel${isOpen ? ' open' : ''}`}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid var(--b1)' }}>
        <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: 'var(--t1)' }}>Task Details</span>
        <button onClick={closeTask} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t2)', display: 'flex', padding: 4, borderRadius: 6 }}>
          <IconX size={16} />
        </button>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>
        {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13 }}>Loading…</p>}
        {task && (
          <>
            {/* Title */}
            {editTitle !== null ? (
              <input
                autoFocus
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onBlur={handleTitleBlur}
                onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setEditTitle(null); }}
                style={{ width: '100%', background: 'var(--bg2)', border: '1px solid var(--accent)', borderRadius: 8, padding: '8px 10px', color: 'var(--t0)', fontSize: 16, fontWeight: 600, outline: 'none' }}
              />
            ) : (
              <h2
                onClick={() => setEditTitle(task.title)}
                style={{ fontSize: 16, fontWeight: 600, color: 'var(--t0)', cursor: 'text', padding: '4px 0', lineHeight: 1.4, textDecoration: task.completed ? 'line-through' : 'none' }}
              >
                {task.title}
              </h2>
            )}

            {/* Meta */}
            <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Priority */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <IconFlag size={14} color="var(--t2)" />
                <span style={{ fontSize: 12, color: 'var(--t2)', width: 70 }}>Priority</span>
                <span style={{ fontSize: 12, color: P_COLORS[task.priority], fontWeight: 600 }}>
                  {P_LABELS[task.priority]}
                </span>
              </div>

              {/* Due date */}
              {task.dueDate && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <IconCalendar size={14} color="var(--t2)" />
                  <span style={{ fontSize: 12, color: 'var(--t2)', width: 70 }}>Due</span>
                  <span style={{ fontSize: 12, color: isOverdue(task.dueDate) ? 'var(--p1c)' : 'var(--t0)' }}>
                    {formatDueDate(task.dueDate)}
                  </span>
                </div>
              )}

              {/* Project */}
              {task.project && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 14, height: 14, borderRadius: '50%', background: task.project.color, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'var(--t2)', width: 70 }}>Project</span>
                  <span style={{ fontSize: 12, color: 'var(--t0)' }}>{task.project.name}</span>
                </div>
              )}

              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 14, height: 14, flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: 'var(--t2)', width: 70 }}>Status</span>
                <span style={{ fontSize: 12, color: 'var(--accent2)', fontWeight: 600, background: 'var(--b1)', padding: '2px 8px', borderRadius: 20 }}>
                  {task.status.replace('_', ' ')}
                </span>
              </div>

              {/* Recurring */}
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 10 }}>
                <IconRepeat size={14} color="var(--t2)" />
                <span style={{ fontSize: 12, color: 'var(--t2)', width: 70 }}>Recurring</span>
                <button
                  onClick={() => setRecurringOpen(o => !o)}
                  style={{ fontSize: 12, color: 'var(--t1)', background: 'var(--b1)', border: 'none', borderRadius: 6, padding: '3px 8px', cursor: 'pointer' }}
                >
                  {task.recurring
                    ? task.recurring.charAt(0) + task.recurring.slice(1).toLowerCase()
                    : 'None'}
                </button>
                {recurringOpen && (
                  <div style={{ position: 'absolute', left: 84, top: 28, zIndex: 100, background: 'var(--bg2)', border: '1px solid var(--b0)', borderRadius: 8, padding: 4, minWidth: 120, boxShadow: '0 8px 24px rgba(0,0,0,.4)' }}>
                    {([null, 'DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'] as (Recurring | null)[]).map(v => (
                      <button
                        key={v ?? 'none'}
                        onClick={() => handleRecurring(v)}
                        style={{ display: 'block', width: '100%', textAlign: 'left', padding: '6px 10px', background: task.recurring === v ? 'var(--b1)' : 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--t0)', borderRadius: 6 }}
                      >
                        {v === null ? 'None' : v.charAt(0) + v.slice(1).toLowerCase()}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Labels */}
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                <span style={{ width: 14, paddingTop: 3, flexShrink: 0 }} />
                <span style={{ fontSize: 12, color: 'var(--t2)', width: 70, flexShrink: 0, paddingTop: 3 }}>Labels</span>
                <div style={{ flex: 1, position: 'relative' }}>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', alignItems: 'center' }}>
                    {task.labels.map(l => (
                      <button
                        key={l.id}
                        onClick={() => handleLabelToggle(l.id)}
                        title="Click to remove"
                        style={{ fontSize: 11, color: l.color, background: `${l.color}22`, padding: '2px 7px', borderRadius: 20, border: 'none', cursor: 'pointer' }}
                      >
                        {l.name} ×
                      </button>
                    ))}
                    <button
                      onClick={() => setLabelPickerOpen(o => !o)}
                      style={{ fontSize: 11, color: 'var(--t2)', background: 'var(--b1)', border: 'none', borderRadius: 20, padding: '2px 8px', cursor: 'pointer' }}
                    >
                      + Add label
                    </button>
                  </div>
                  {labelPickerOpen && (
                    <div style={{ position: 'absolute', left: 0, top: 28, zIndex: 100, background: 'var(--bg2)', border: '1px solid var(--b0)', borderRadius: 8, padding: 4, minWidth: 160, boxShadow: '0 8px 24px rgba(0,0,0,.4)', maxHeight: 200, overflowY: 'auto' }}>
                      {(allLabels ?? []).length === 0 && (
                        <p style={{ fontSize: 12, color: 'var(--t2)', padding: '6px 10px', margin: 0 }}>No labels yet</p>
                      )}
                      {(allLabels ?? []).map(l => {
                        const selected = task.labels.some(tl => tl.id === l.id);
                        return (
                          <button
                            key={l.id}
                            onClick={() => handleLabelToggle(l.id)}
                            style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', textAlign: 'left', padding: '6px 10px', background: selected ? 'var(--b1)' : 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'var(--t0)', borderRadius: 6 }}
                          >
                            <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.color, flexShrink: 0 }} />
                            {l.name}
                            {selected && <span style={{ marginLeft: 'auto', color: 'var(--accent)' }}>✓</span>}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div style={{ marginTop: 20 }}>
              <p style={{ fontSize: 12, color: 'var(--t2)', marginBottom: 6 }}>Description</p>
              <p style={{ fontSize: 13, color: task.description ? 'var(--t1)' : 'var(--t3)', lineHeight: 1.6, minHeight: 40 }}>
                {task.description ?? 'No description'}
              </p>
            </div>

            {/* Subtasks */}
            <div style={{ marginTop: 20 }}>
              <p style={{ fontSize: 12, color: 'var(--t2)', marginBottom: 8 }}>
                Sub-tasks{task.subtasks.length > 0 ? ` (${task.subtasks.filter(s => s.completed).length}/${task.subtasks.length})` : ''}
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {task.subtasks.map(s => (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 8px', background: 'var(--bg2)', borderRadius: 6 }}>
                    <input
                      type="checkbox"
                      checked={s.completed}
                      onChange={() => subtaskToggle.mutate({ id: s.id, completed: !s.completed })}
                      style={{ cursor: 'pointer', accentColor: 'var(--accent)', flexShrink: 0 }}
                    />
                    <span style={{ fontSize: 12, color: s.completed ? 'var(--t3)' : 'var(--t1)', textDecoration: s.completed ? 'line-through' : 'none' }}>
                      {s.title}
                    </span>
                  </div>
                ))}
                {addingSubtask ? (
                  <input
                    autoFocus
                    value={newSubtaskTitle}
                    onChange={e => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={handleAddSubtask}
                    onBlur={() => { if (!newSubtaskTitle.trim()) setAddingSubtask(false); }}
                    placeholder="Sub-task title…"
                    style={{ width: '100%', background: 'var(--bg2)', border: '1px solid var(--accent)', borderRadius: 6, padding: '6px 8px', color: 'var(--t0)', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                  />
                ) : (
                  <button
                    onClick={() => setAddingSubtask(true)}
                    style={{ fontSize: 12, color: 'var(--t2)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: '4px 0' }}
                  >
                    + Add sub-task
                  </button>
                )}
              </div>
            </div>

            {/* Timestamps */}
            <div style={{ marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--b1)' }}>
              <p style={{ fontSize: 11, color: 'var(--t3)', margin: 0 }}>
                Created {format(new Date(task.createdAt), 'MMM d')} · Updated {format(new Date(task.updatedAt), 'MMM d')}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Footer actions */}
      {task && (
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--b1)', display: 'flex', gap: 8, alignItems: 'center' }}>
          {deleteState === 'confirming' ? (
            <>
              <span style={{ flex: 1, fontSize: 12, color: 'var(--t1)' }}>Delete this task?</span>
              <button
                onClick={() => setDeleteState('idle')}
                style={{ background: 'var(--bg3)', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: 'var(--t1)', fontSize: 12 }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                style={{ background: 'var(--p1c)', border: 'none', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: '#fff', fontSize: 12, fontWeight: 600 }}
              >
                Delete
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => completeTask.mutate({ id: task.id, completed: !task.completed })}
                style={{ flex: 1, background: task.completed ? 'var(--bg3)' : 'var(--accent)', border: 'none', borderRadius: 8, padding: '8px 0', cursor: 'pointer', color: '#fff', fontSize: 12, fontWeight: 600 }}
              >
                {task.completed ? 'Mark Incomplete' : 'Mark Complete'}
              </button>
              <button
                onClick={() => setDeleteState('confirming')}
                style={{ background: 'var(--p1bg)', border: '1px solid var(--p1b)', borderRadius: 8, padding: '8px 12px', cursor: 'pointer', color: 'var(--p1c)', display: 'flex', alignItems: 'center' }}
              >
                <IconTrash size={14} />
              </button>
            </>
          )}
        </div>
      )}
    </aside>
  );
}
