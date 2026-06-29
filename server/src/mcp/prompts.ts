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

export function registerPrompts(server: McpServer): void {

  // N-11: daily_briefing
  server.prompt(
    'daily_briefing',
    'Generate a prioritized summary of today\'s work and upcoming tasks',
    async () => {
      const [todayRes, upcomingRes] = await Promise.all([
        apiClient.get<ApiResponse>('/tasks', { params: { today: 'true' } }),
        apiClient.get<ApiResponse>('/tasks', { params: { upcoming: 'true' } }),
      ]);
      const todayTasks   = todayRes.data.data;
      const upcomingTasks = upcomingRes.data.data.slice(0, 10);

      const formatTask = (t: Task): string => {
        const prio = t.priority !== 'NONE' ? ` [${t.priority}]` : '';
        const proj = t.project ? ` — ${t.project.name}` : '';
        return `- ${t.title}${prio}${proj}`;
      };

      const todaySection = todayTasks.length
        ? todayTasks.map(formatTask).join('\n')
        : '(nothing due today)';

      const upcomingSection = upcomingTasks.length
        ? upcomingTasks.map(formatTask).join('\n')
        : '(nothing coming up)';

      const prompt = [
        'You are a productivity assistant. Based on the task list below, give a concise daily briefing:',
        '1. Summarize what needs to be done today, prioritized by urgency (P1 first).',
        '2. Highlight any quick wins (short tasks without blockers).',
        '3. Note what is coming up in the next 7 days.',
        '',
        `## Tasks Due Today (${todayTasks.length})`,
        todaySection,
        '',
        `## Upcoming This Week (showing ${upcomingTasks.length})`,
        upcomingSection,
      ].join('\n');

      return {
        messages: [{
          role: 'user' as const,
          content: { type: 'text' as const, text: prompt },
        }],
      };
    },
  );

}
