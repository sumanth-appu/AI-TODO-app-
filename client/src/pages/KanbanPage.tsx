import { IconLayoutKanban } from '@tabler/icons-react';
import { useTasks } from '@/hooks/useTasks';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { ViewHeader } from './ViewHeader';

export function KanbanPage() {
  const { data: tasks = [], isLoading } = useTasks({});
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: '20px 24px 0' }}>
        <ViewHeader title="Board" icon={<IconLayoutKanban size={18} />} count={tasks.length} />
      </div>
      {isLoading && <p style={{ color: 'var(--t2)', fontSize: 13, padding: '0 24px' }}>Loading…</p>}
      {!isLoading && <KanbanBoard tasks={tasks} />}
    </div>
  );
}
