import { z } from 'zod';

export const createProjectSchema = z.object({
  name:       z.string().min(2, 'Name must be at least 2 characters').max(100),
  color:      z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex code').default('#6366F1'),
  orderIndex: z.number().int().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const createLabelSchema = z.object({
  name:  z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#6366F1'),
});

export const updateLabelSchema = createLabelSchema.partial();
