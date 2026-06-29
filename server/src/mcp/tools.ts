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

  // N-08: list_projects
  server.tool(
    'list_projects',
    'List all projects for the authenticated user, ordered by orderIndex. Includes incomplete task count.',
    {},
    async () => {
      try {
        const { data } = await apiClient.get<{ data: unknown[] }>('/projects');
        return text({ count: data.data.length, projects: data.data });
      } catch (err) { return errText(err); }
    },
  );

  // N-08: create_project
  server.tool(
    'create_project',
    'Create a new project with a name and color.',
    {
      name:  z.string().min(1).max(100),
      color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Must be a valid hex color e.g. #8B7CF7').optional().default('#8B7CF7'),
    },
    async ({ name, color }) => {
      try {
        const { data } = await apiClient.post<{ data: unknown }>('/projects', { name, color });
        return text(data.data);
      } catch (err) { return errText(err); }
    },
  );

  // N-07: delete_task
  server.tool(
    'delete_task',
    'Delete a task by id. Also deletes all its subtasks.',
    {
      id: z.number().int().positive(),
    },
    async ({ id }) => {
      try {
        await apiClient.delete(`/tasks/${id}`);
        return text({ deleted: true, id });
      } catch (err) { return errText(err); }
    },
  );

  // N-06: complete_task
  server.tool(
    'complete_task',
    'Mark a task as completed or incomplete. Returns the updated task.',
    {
      id:        z.number().int().positive(),
      completed: z.boolean().default(true),
    },
    async ({ id, completed }) => {
      try {
        const { data } = await apiClient.patch<{ data: unknown }>(`/tasks/${id}/complete`, { completed });
        return text(data.data);
      } catch (err) { return errText(err); }
    },
  );

  // N-05: update_task
  server.tool(
    'update_task',
    'Update fields of an existing task by id. Only provided fields are changed.',
    {
      id:          z.number().int().positive(),
      title:       z.string().min(1).max(500).optional(),
      description: z.string().max(2000).optional(),
      dueDate:     z.string().nullable().optional(),
      priority:    z.enum(['P1', 'P2', 'P3', 'NONE']).optional(),
      status:      z.enum(['BACKLOG', 'IN_PROGRESS', 'DONE']).optional(),
      projectId:   z.number().int().positive().nullable().optional(),
      labelIds:    z.array(z.number().int().positive()).optional(),
    },
    async ({ id, ...fields }) => {
      try {
        const { data } = await apiClient.patch<{ data: unknown }>(`/tasks/${id}`, fields);
        return text(data.data);
      } catch (err) { return errText(err); }
    },
  );

  // N-04: create_task
  server.tool(
    'create_task',
    'Create a new task. Returns the created task object.',
    {
      title:       z.string().min(1).max(500),
      description: z.string().max(2000).optional(),
      dueDate:     z.string().optional(),
      priority:    z.enum(['P1', 'P2', 'P3', 'NONE']).optional(),
      projectId:   z.number().int().positive().optional(),
      labelIds:    z.array(z.number().int().positive()).optional(),
    },
    async (args) => {
      try {
        const { data } = await apiClient.post<{ data: unknown }>('/tasks', args);
        return text(data.data);
      } catch (err) { return errText(err); }
    },
  );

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
