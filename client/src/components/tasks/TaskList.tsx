import type { Task } from '@/types';
import { TaskGroup } from './TaskGroup';
import { getDateGroup, GROUP_LABELS, GROUP_ORDER, type DateGroup } from '@/lib/dateUtils';

interface Props {
  tasks:      Task[];
  onComplete: (id: number, completed: boolean) => void;
  onDelete:   (id: number) => void;
}

export function TaskList({ tasks, onComplete, onDelete }: Props) {
  const groups: Record<DateGroup, Task[]> = {
    overdue: [], today: [], tomorrow: [], thisWeek: [], later: [], none: [],
  };

  for (const t of tasks) {
    groups[getDateGroup(t.dueDate)].push(t);
  }

  return (
    <div>
      {GROUP_ORDER.map(g => (
        <TaskGroup
          key={g}
          label={GROUP_LABELS[g]}
          tasks={groups[g]}
          isOverdue={g === 'overdue'}
          onComplete={onComplete}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
