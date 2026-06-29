import { useParams } from 'react-router-dom';
import { IconTag } from '@tabler/icons-react';
import { useTasks, useCompleteTask, useDeleteTask, useCreateTask } from '@/hooks/useTasks';
import { useLabels } from '@/hooks/useLabels';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/components/ui/ToastContainer';
import { ViewHeader } from './ViewHeader';

export function LabelView() {
  const { id } = useParams<{ id: string }>();
  const labelId = Number(id);
  const { viewMode } = useUiStore();
  const { data: labels = [] } = useLabels();
  const label = labels.find(l => l.id === labelId);

  const { data: allTasks = [], isLoading } = useTasks({ labelId });
  const tasks = allTasks.filter(t => t.labels.some(l => l.id === labelId));

  const complete = useCompleteTask({ labelId });
  const delete_  = useDeleteTask();
  const create   = useCreateTask();
  const { showToast } = useToast();

  const handleDelete = async (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const snapshot = {
      title:       task.title,
      description: task.description ?? undefined,
      dueDate:     task.dueDate,
      priority:    task.priority,
      projectId:   task.projectId,
      status:      task.status,
      labelIds:    task.labels.map(l => l.id),
    };
    await delete_.mutateAsync(taskId);
    showToast(`"${task.title}" deleted`, 'error', {
      label: 'Undo',
      onClick: () => create.mutateAsync(snapshot).catch(() => {}),
    });
  };

  return (
    <div style={{ padding: '20px 24px' }}>
      <ViewHeader
        title={label?.name ?? 'Label'}
        icon={<IconTag size={18} color={label?.color} />}
        count={tasks.length}
      />
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13 }}>Loading…</p>}
      {!isLoading && viewMode === 'list' && (
        <TaskList tasks={tasks} onComplete={(taskId, c) => complete.mutate({ id: taskId, completed: c })} onDelete={handleDelete} />
      )}
      {!isLoading && viewMode === 'kanban' && <KanbanBoard tasks={tasks} />}
    </div>
  );
}
