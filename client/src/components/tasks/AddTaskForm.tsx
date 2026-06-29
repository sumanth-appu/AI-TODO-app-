import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IconPlus, IconX, IconFlag } from '@tabler/icons-react';
import { useCreateTask } from '@/hooks/useTasks';
import { useToast } from '@/components/ui/ToastContainer';
import type { Priority, TaskStatus } from '@/types';

const schema = z.object({
  title:       z.string().min(1, 'Title required'),
  description: z.string().optional(),
  dueDate:     z.string().optional(),
  priority:    z.enum(['P1','P2','P3','NONE']).default('NONE'),
});

type FormValues = z.infer<typeof schema>;

const PRIORITY_COLORS: Record<Priority, string> = {
  P1: 'var(--p1c)', P2: 'var(--p2c)', P3: 'var(--p3c)', NONE: 'var(--t3)',
};

interface Props {
  projectId?: number;
  status?:    TaskStatus;
  onCancel?:  () => void;
}

export function AddTaskForm({ projectId, status = 'BACKLOG', onCancel }: Props) {
  const [open, setOpen]               = useState(false);
  const [datePanelOpen, setDatePanelOpen] = useState(false);
  const dateRef                       = useRef<HTMLDivElement>(null);
  const createTask                    = useCreateTask();
  const { showToast }                 = useToast();

  useEffect(() => {
    if (!datePanelOpen) return;
    const h = (e: MouseEvent) => {
      if (!dateRef.current?.contains(e.target as Node)) setDatePanelOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [datePanelOpen]);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'NONE' },
  });

  const priority = watch('priority');
  const dueDate  = watch('dueDate');

  const onSubmit = async (values: FormValues) => {
    try {
      await createTask.mutateAsync({ ...values, projectId, status });
      showToast('Task created', 'success');
      reset();
      setOpen(false);
      onCancel?.();
    } catch {
      showToast('Failed to create task', 'error');
    }
  };

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        style={{
          display: 'flex', alignItems: 'center', gap: 8, width: '100%',
          padding: '10px 12px', borderRadius: 8, border: '1px dashed var(--b0)',
          background: 'transparent', cursor: 'pointer', color: 'var(--t2)', fontSize: 13,
          transition: 'background .12s, border-color .12s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'var(--b2)'; e.currentTarget.style.borderColor = 'var(--accent)'; }}
        onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'var(--b0)'; }}
      >
        <IconPlus size={14} color="var(--accent)" /> Add task
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      style={{ background: 'var(--bg2)', border: '1px solid var(--b0)', borderRadius: 10, padding: 12 }}
    >
      <input
        {...register('title')}
        autoFocus
        placeholder="Task name"
        onKeyDown={e => { if (e.key === 'Escape') { reset(); setOpen(false); onCancel?.(); } }}
        style={{
          width: '100%', background: 'transparent', border: 'none', outline: 'none',
          color: 'var(--t0)', fontSize: 14, fontWeight: 500, padding: '4px 0',
        }}
      />
      {errors.title && <p style={{ fontSize: 11, color: 'var(--p1c)', marginTop: 2 }}>{errors.title.message}</p>}

      {/* D-01: Description */}
      <textarea
        {...register('description')}
        placeholder="Description (optional)"
        rows={2}
        onInput={(e) => {
          const el = e.currentTarget;
          el.style.height = 'auto';
          el.style.height = Math.min(el.scrollHeight, 132) + 'px';
          el.style.overflow = el.scrollHeight > 132 ? 'auto' : 'hidden';
        }}
        style={{
          width: '100%', background: 'transparent', border: 'none', outline: 'none',
          resize: 'none', color: 'var(--t2)', fontSize: 13, padding: '4px 0',
          minHeight: 44, overflow: 'hidden', lineHeight: '1.5', fontFamily: 'inherit',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
        {/* D-02: Date chip */}
        <div ref={dateRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setDatePanelOpen(o => !o)}
            style={chipStyle(!!dueDate)}
          >
            📅 {dueDate ? formatDueDate(dueDate) : 'Due date'}
          </button>
          {datePanelOpen && (
            <div style={popoverStyle} onMouseDown={e => e.stopPropagation()}>
              <input
                type="date"
                value={dueDate || ''}
                onChange={e => setValue('dueDate', e.target.value || undefined)}
                style={{ background: 'transparent', border: 'none', color: 'var(--t0)', fontSize: 12, outline: 'none', width: '100%', padding: '4px 8px' }}
              />
              {dueDate && (
                <button
                  type="button"
                  onClick={() => { setValue('dueDate', undefined); setDatePanelOpen(false); }}
                  style={{ width: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--t3)', fontSize: 12, padding: '4px 8px', borderTop: '1px solid var(--b1)' }}
                >
                  Clear
                </button>
              )}
            </div>
          )}
        </div>

        {/* Priority selector */}
        <div style={{ display: 'flex', gap: 4 }}>
          {(['P1','P2','P3','NONE'] as Priority[]).map(p => (
            <button
              key={p}
              type="button"
              onClick={() => setValue('priority', p)}
              style={{
                background: priority === p ? 'var(--b1)' : 'transparent',
                border: `1px solid ${priority === p ? PRIORITY_COLORS[p] : 'var(--b1)'}`,
                borderRadius: 5, padding: '3px 7px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 3,
              }}
            >
              <IconFlag size={11} color={PRIORITY_COLORS[p]} />
              {p !== 'NONE' && <span style={{ fontSize: 10, color: PRIORITY_COLORS[p], fontWeight: 700 }}>{p}</span>}
            </button>
          ))}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={() => { reset(); setOpen(false); onCancel?.(); }}
            style={{ background: 'none', border: '1px solid var(--b1)', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', color: 'var(--t2)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <IconX size={12} /> Cancel
          </button>
          <button
            type="submit"
            disabled={createTask.isPending}
            style={{ background: 'var(--accent)', border: 'none', borderRadius: 6, padding: '4px 12px', cursor: 'pointer', color: '#fff', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}
          >
            <IconPlus size={12} /> Add
          </button>
        </div>
      </div>
    </form>
  );
}

function formatDueDate(iso: string): string {
  const [, m, d] = iso.split('-').map(Number);
  return `${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][m - 1]} ${d}`;
}

const chipStyle = (active: boolean): React.CSSProperties => ({
  display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, whiteSpace: 'nowrap',
  background: active ? 'var(--b1)' : 'transparent',
  border: `1px solid ${active ? 'var(--accent)' : 'var(--b1)'}`,
  borderRadius: 6, padding: '3px 8px', cursor: 'pointer',
  color: active ? 'var(--accent)' : 'var(--t2)',
});

const popoverStyle: React.CSSProperties = {
  position: 'absolute', top: '100%', left: 0, marginTop: 4,
  background: 'var(--bg1)', border: '1px solid var(--b1)',
  borderRadius: 8, boxShadow: '0 4px 12px rgba(0,0,0,.15)',
  zIndex: 100, minWidth: 160, padding: 4,
};

const menuItemStyle: React.CSSProperties = {
  width: '100%', textAlign: 'left', background: 'none', border: 'none',
  cursor: 'pointer', color: 'var(--t0)', padding: '6px 10px', borderRadius: 6,
  display: 'flex', alignItems: 'center', gap: 8,
};
