import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { apiClient } from './api-client.js';

interface Task {
  id: number;
  title: string;
  priority: string;
  completed: boolean;
  dueDate?: string | null;
  project?: { name: string } | null;
}

interface ApiResponse {
  data: Task[];
}

export function registerResources(server: McpServer): void {

  // N-09: get_due_today
  server.resource(
    'get_due_today',
    'todo://tasks/today',
    { description: 'All tasks due today for the authenticated user' },
    async (uri) => {
      const { data } = await apiClient.get<ApiResponse>('/tasks', { params: { today: 'true' } });
      const tasks = data.data;
      const lines = tasks.length === 0
        ? ['No tasks due today.']
        : tasks.map(t => {
            const prio = t.priority !== 'NONE' ? ` [${t.priority}]` : '';
            const proj = t.project ? ` (${t.project.name})` : '';
            return `- ${t.completed ? '✓' : '○'} ${t.title}${prio}${proj}`;
          });
      return {
        contents: [{
          uri: uri.href,
          text: `# Tasks Due Today (${tasks.length})\n\n${lines.join('\n')}`,
          mimeType: 'text/plain',
        }],
      };
    },
  );

  // N-10: weekly_overview
  server.resource(
    'weekly_overview',
    'todo://tasks/week',
    { description: 'Tasks due in the next 7 days, grouped by day' },
    async (uri) => {
      const { data } = await apiClient.get<ApiResponse>('/tasks', { params: { upcoming: 'true' } });
      const tasks = data.data;

      const groups: Record<string, string[]> = {};
      for (const t of tasks) {
        const day = t.dueDate ? new Date(t.dueDate).toDateString() : 'No date';
        if (!groups[day]) groups[day] = [];
        const prio = t.priority !== 'NONE' ? ` [${t.priority}]` : '';
        groups[day].push(`  - ${t.title}${prio}`);
      }

      const sections = Object.entries(groups)
        .map(([day, items]) => `**${day}**\n${items.join('\n')}`)
        .join('\n\n');

      return {
        contents: [{
          uri: uri.href,
          text: `# Weekly Overview (${tasks.length} tasks)\n\n${sections || 'No upcoming tasks.'}`,
          mimeType: 'text/plain',
        }],
      };
    },
  );

}
