import { IconCheck, IconChecks } from '@tabler/icons-react';
import { useTasks, useCompleteTask } from '@/hooks/useTasks';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUiStore } from '@/store/uiStore';
import { ViewHeader } from './ViewHeader';

export function Completed() {
  const { viewMode } = useUiStore();
  const { data: tasks = [], isLoading } = useTasks({ completed: true });
  const complete = useCompleteTask({ completed: true });

  return (
    <div style={{ padding: '20px 24px' }}>
      <ViewHeader title="Completed" icon={<IconCheck size={18} />} count={tasks.length} />
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13 }}>Loading…</p>}
      {!isLoading && viewMode === 'list' && (
        tasks.length === 0 ? (
          <EmptyState icon={<IconChecks size={48} />} message="No completed tasks yet" />
        ) : (
          <TaskList
            tasks={tasks}
            onComplete={(id, c) => complete.mutate({ id, completed: c })}
            onDelete={() => {}}
          />
        )
      )}
      {!isLoading && viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
    </div>
  );
}
