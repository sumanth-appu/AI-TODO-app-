import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { IconFolder } from '@tabler/icons-react';
import { useTasks, useCompleteTask, useDeleteTask, useCreateTask } from '@/hooks/useTasks';
import { useProjects } from '@/hooks/useProjects';
import { TaskList } from '@/components/tasks/TaskList';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { AddTaskForm } from '@/components/tasks/AddTaskForm';
import { EmptyState } from '@/components/ui/EmptyState';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/components/ui/ToastContainer';
import { ViewHeader } from './ViewHeader';

export function ProjectView() {
  const { id }         = useParams<{ id: string }>();
  const projectId      = Number(id);
  const { viewMode }   = useUiStore();
  const { data: projects } = useProjects();
  const project        = projects?.find(p => p.id === projectId);
  const filters        = { projectId, completed: false };
  const { data: tasks = [], isLoading } = useTasks(filters);
  const complete  = useCompleteTask(filters);
  const delete_   = useDeleteTask();
  const create    = useCreateTask();
  const { showToast } = useToast();
  const [formKey, setFormKey] = useState(0);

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
    <div>
      <div style={{ padding: '20px 24px' }}>
        <ViewHeader
          title={project?.name ?? 'Project'}
          icon={<span style={{ width: 18, height: 18, borderRadius: '50%', background: project?.color ?? 'var(--accent)', display: 'inline-block' }} />}
          count={tasks.length}
        />
      </div>
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13, padding: '0 24px' }}>Loading…</p>}
      {!isLoading && viewMode === 'list' && (
        <div style={{ padding: '0 24px 20px' }}>
          {tasks.length === 0 ? (
            <EmptyState
              icon={<IconFolder size={48} />}
              message="No tasks in this project yet"
              ctaLabel="+ Add task"
              onCta={() => setFormKey(k => k + 1)}
            />
          ) : (
            <TaskList tasks={tasks} onComplete={(taskId, c) => complete.mutate({ id: taskId, completed: c })} onDelete={handleDelete} />
          )}
          <div style={{ marginTop: 12 }}><AddTaskForm key={formKey} defaultOpen={formKey > 0} projectId={projectId} /></div>
        </div>
      )}
      {viewMode === 'kanban' && <KanbanBoard tasks={tasks} projectId={projectId} />}
    </div>
  );
}
