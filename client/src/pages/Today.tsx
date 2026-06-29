import { useState } from 'react';
import { IconCalendarEvent, IconSun } from '@tabler/icons-react';
import { useTasks, useCompleteTask, useDeleteTask } from '@/hooks/useTasks';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/components/ui/ToastContainer';
import { ViewHeader } from './ViewHeader';

export function Today() {
  const { viewMode } = useUiStore();
  const { data: tasks = [], isLoading } = useTasks({ today: true });
  const complete  = useCompleteTask({ today: true });
  const delete_   = useDeleteTask();
  const { showToast } = useToast();
  const [formKey, setFormKey] = useState(0);

  const handleDelete = async (id: number) => {
    const task = tasks.find(t => t.id === id);
    await delete_.mutateAsync(id);
    showToast(`"${task?.title}" deleted`, 'info');
  };

  return (
    <div>
      <div style={{ padding: '20px 24px' }}>
        <ViewHeader title="Today" icon={<IconCalendarEvent size={18} />} count={tasks.length} />
      </div>
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13, padding: '0 24px' }}>Loading…</p>}
      {!isLoading && viewMode === 'list' && (
        <div style={{ padding: '0 24px 20px' }}>
          {tasks.length === 0 ? (
            <EmptyState
              icon={<IconSun size={48} />}
              message="Nothing due today — enjoy your day!"
              ctaLabel="+ Add task"
              onCta={() => setFormKey(k => k + 1)}
            />
          ) : (
            <TaskList tasks={tasks} onComplete={(id, c) => complete.mutate({ id, completed: c })} onDelete={handleDelete} />
          )}
          <div style={{ marginTop: 12 }}><AddTaskForm key={formKey} defaultOpen={formKey > 0} /></div>
        </div>
      )}
      {viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
    </div>
  );
}
