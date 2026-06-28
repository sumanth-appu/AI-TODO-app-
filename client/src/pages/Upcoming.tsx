import { IconCalendar } from '@tabler/icons-react';
import { useTasks, useCompleteTask, useDeleteTask } from '@/hooks/useTasks';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/components/ui/ToastContainer';
import { ViewHeader } from './ViewHeader';

export function Upcoming() {
  const { viewMode } = useUiStore();
  const { data: tasks = [], isLoading } = useTasks({ upcoming: true });
  const complete = useCompleteTask({ upcoming: true });
  const delete_  = useDeleteTask();
  const { showToast } = useToast();

  const handleDelete = async (id: number) => {
    const task = tasks.find(t => t.id === id);
    await delete_.mutateAsync(id);
    showToast(`"${task?.title}" deleted`, 'info');
  };

  return (
    <div style={{ padding: '20px 24px' }}>
      <ViewHeader title="Upcoming" icon={<IconCalendar size={18} />} count={tasks.length} />
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13 }}>Loading…</p>}
      {!isLoading && viewMode === 'list' && (
        <>
          <TaskList tasks={tasks} onComplete={(id, c) => complete.mutate({ id, completed: c })} onDelete={handleDelete} />
          <div style={{ marginTop: 12 }}><AddTaskForm /></div>
        </>
      )}
      {!isLoading && viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
    </div>
  );
}
