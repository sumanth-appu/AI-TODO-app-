import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { apiClient } from './api-client.js';

function text(content: unknown): { content: [{ type: 'text'; text: string }] } {
  return { content: [{ type: 'text' as const, text: JSON.stringify(content, null, 2) }] };
}

function errText(err: unknown): { content: [{ type: 'text'; text: string }]; isError: true } {
  const msg = err instanceof Error ? err.message : String(err);
  return { content: [{ type: 'text' as const, text: `Error: ${msg}` }], isError: true };
}

export function registerTools(server: McpServer): void {

  // N-03: list_tasks
  server.tool(
    'list_tasks',
    'List tasks for the authenticated user. Use view to filter by today/upcoming/completed/inbox.',
    {
      view:      z.enum(['today', 'upcoming', 'completed', 'inbox', 'all']).optional(),
      projectId: z.number().int().positive().optional(),
      priority:  z.enum(['P1', 'P2', 'P3', 'NONE']).optional(),
      q:         z.string().optional(),
    },
    async ({ view, projectId, priority, q }) => {
      try {
        const params: Record<string, string> = {};
        if (view === 'today')     params['today']     = 'true';
        if (view === 'upcoming')  params['upcoming']  = 'true';
        if (view === 'completed') params['completed'] = 'true';
        if (view === 'inbox')     params['completed'] = 'false';
        if (projectId)            params['projectId'] = String(projectId);
        if (priority)             params['priority']  = priority;
        if (q)                    params['q']         = q;
        const { data } = await apiClient.get<{ data: unknown[] }>('/tasks', { params });
        return text({ count: data.data.length, tasks: data.data });
      } catch (err) { return errText(err); }
    },
  );

}
