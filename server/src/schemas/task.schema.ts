import { z } from 'zod';

// Use string literals to avoid importing Prisma enums before client is generated
export const createTaskSchema = z.object({
  title:       z.string().min(1, 'Title is required').max(500),
  description: z.string().max(2000).optional().nullable(),
  dueDate:     z.string().nullable().optional(),
  priority:    z.enum(['P1', 'P2', 'P3', 'NONE']).default('NONE'),
  status:      z.enum(['BACKLOG', 'IN_PROGRESS', 'DONE']).default('BACKLOG'),
  projectId:   z.number().int().positive().optional().nullable(),
  parentId:    z.number().int().positive().optional().nullable(),
  labelIds:    z.array(z.number().int().positive()).optional().nullable(),
  recurring:   z.enum(['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY']).optional().nullable(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const completeSchema = z.object({
  completed: z.boolean(),
});

export const statusSchema = z.object({
  status: z.enum(['BACKLOG', 'IN_PROGRESS', 'DONE']),
});

export const reorderSchema = z.object({
  ids: z.array(z.number().int().positive()).min(1),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
