import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { IconPlus, IconX } from '@tabler/icons-react';
import { useCreateTask } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';
import { useLabels } from '@/hooks/useLabels';
import { useToast } from '@/components/ui/ToastContainer';
import { PriorityPicker } from '@/components/ui/PriorityPicker';
import type { TaskStatus } from '@/types';

const schema = z.object({
  title:       z.string().min(1, 'Title required'),
  description: z.string().optional(),
  dueDate:     z.string().optional(),
  priority:    z.enum(['P1','P2','P3','NONE']).default('NONE'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  projectId?:   number;
  status?:      TaskStatus;
  onCancel?:    () => void;
  defaultOpen?: boolean;
}

export function AddTaskForm({ projectId, status = 'BACKLOG', onCancel, defaultOpen = false }: Props) {
  const [open, setOpen]                       = useState(defaultOpen);
  const [formExpanded, setFormExpanded]       = useState(false);
  const [datePanelOpen,    setDatePanelOpen]   = useState(false);
  const [projectPanelOpen, setProjectPanelOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState<number | undefined>(projectId);
  const [selectedLabelIds,  setSelectedLabelIds]  = useState<number[]>([]);
  const [labelPanelOpen,    setLabelPanelOpen]    = useState(false);
  const dateRef    = useRef<HTMLDivElement>(null);
  const projectRef = useRef<HTMLDivElement>(null);
  const labelRef   = useRef<HTMLDivElement>(null);
  const createTask             = useCreateTask();
  const { data: projects = [] } = useProjects();
  const { data: labels   = [] } = useLabels();
  const { showToast }          = useToast();

  useEffect(() => {
    if (!datePanelOpen) return;
    const h = (e: MouseEvent) => {
      if (!dateRef.current?.contains(e.target as Node)) setDatePanelOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [datePanelOpen]);

  useEffect(() => {
    if (!projectPanelOpen) return;
    const h = (e: MouseEvent) => {
      if (!projectRef.current?.contains(e.target as Node)) setProjectPanelOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [projectPanelOpen]);

  useEffect(() => {
    if (!labelPanelOpen) return;
    const h = (e: MouseEvent) => {
      if (!labelRef.current?.contains(e.target as Node)) setLabelPanelOpen(false);
    };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [labelPanelOpen]);

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { priority: 'NONE' },
  });

  const priority = watch('priority');
  const dueDate  = watch('dueDate');

  const handleClose = () => {
    reset();
    setSelectedProjectId(projectId);
    setSelectedLabelIds([]);
    setFormExpanded(false);
    setOpen(false);
    onCancel?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.key === 'Enter') { e.preventDefault(); handleSubmit(onSubmit)(); }
    if (e.key === 'Escape') handleClose();
  };

  const onSubmit = async (values: FormValues) => {
    try {
      await createTask.mutateAsync({ ...values, projectId: selectedProjectId, status, labelIds: selectedLabelIds });
      showToast('Task created', 'success');
      reset();
      setSelectedProjectId(projectId);
      setSelectedLabelIds([]);
      setFormExpanded(false);
      setOpen(false);
      onCancel?.();
    } catch {
      showToast('Failed to create task', 'error');
    }
  };

  if (!open) {
    return (
      <button
        className="add-btn"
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
        <IconPlus size={14} color="var(--accent)" /> <span>Add task</span>
      </button>
    );
  }

  return (
    <div
      style={{
        overflow: formExpanded ? 'visible' : 'hidden',
        borderRadius: 10,
        animation: !formExpanded ? 'expandForm 200ms ease-out' : undefined,
      }}
      onAnimationEnd={(e) => { if (e.animationName === 'expandForm') setFormExpanded(true); }}
    >
    <form
      onSubmit={handleSubmit(onSubmit)}
      style={{ background: 'var(--bg2)', border: '1px solid var(--b0)', borderRadius: 10, padding: 12 }}
    >
      <input
        {...register('title')}
        autoFocus
        placeholder="Task name"
        onKeyDown={handleKeyDown}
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
        onKeyDown={handleKeyDown}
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

        {/* D-03: Priority chip */}
        <PriorityPicker value={priority} onChange={p => setValue('priority', p)} />

        {/* D-04: Project chip */}
        <div ref={projectRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setProjectPanelOpen(o => !o)}
            style={chipStyle(!!selectedProjectId)}
          >
            📁 {projects.find(p => p.id === selectedProjectId)?.name ?? 'Project'}
          </button>
          {projectPanelOpen && (
            <div style={popoverStyle} onMouseDown={e => e.stopPropagation()}>
              {projects.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--t3)', padding: '6px 10px', margin: 0 }}>No projects</p>
              )}
              {projects.map(p => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => { setSelectedProjectId(p.id === selectedProjectId ? undefined : p.id); setProjectPanelOpen(false); }}
                  style={menuItemStyle}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--b1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 13, color: 'var(--t0)' }}>{p.name}</span>
                  {selectedProjectId === p.id && <span style={{ fontSize: 13, color: 'var(--accent)' }}>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* D-05: Label chip */}
        <div ref={labelRef} style={{ position: 'relative' }}>
          <button
            type="button"
            onClick={() => setLabelPanelOpen(o => !o)}
            style={chipStyle(selectedLabelIds.length > 0)}
          >
            {(() => {
              if (selectedLabelIds.length === 0) return '🏷 Add label';
              const first = labels.find(l => l.id === selectedLabelIds[0]);
              return selectedLabelIds.length === 1
                ? `🏷 ${first?.name ?? 'label'}`
                : `🏷 ${first?.name ?? 'label'} +${selectedLabelIds.length - 1}`;
            })()}
          </button>
          {labelPanelOpen && (
            <div style={popoverStyle} onMouseDown={e => e.stopPropagation()}>
              {labels.length === 0 && (
                <p style={{ fontSize: 12, color: 'var(--t3)', padding: '6px 10px', margin: 0 }}>No labels</p>
              )}
              {labels.map(l => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLabelIds(ids =>
                    ids.includes(l.id) ? ids.filter(id => id !== l.id) : [...ids, l.id]
                  )}
                  style={menuItemStyle}
                  onMouseEnter={e => (e.currentTarget.style.background = 'var(--b1)')}
                  onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                >
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: l.color, flexShrink: 0 }} />
                  <span style={{ flex: 1, fontSize: 13, color: 'var(--t0)' }}>{l.name}</span>
                  {selectedLabelIds.includes(l.id) && <span style={{ fontSize: 13, color: 'var(--accent)' }}>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <button
            type="button"
            onClick={handleClose}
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
    </div>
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
