import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { createLabelSchema, updateLabelSchema } from '../schemas/project.schema.js';
import type { AuthRequest } from '../middleware/auth.middleware.js';

function uid(req: Request): number {
  return (req as AuthRequest).userId;
}

function parseId(raw: string | string[] | undefined): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s ?? '0', 10);
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const labels = await prisma.label.findMany({
      where:   { userId: uid(req) },
      orderBy: { name: 'asc' },
      include: { _count: { select: { tasks: true } } },
    });
    res.status(200).json({ data: labels });
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = createLabelSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const label = await prisma.label.create({
      data:    { ...body.data, userId: uid(req) },
      include: { _count: { select: { tasks: true } } },
    });
    res.status(201).json({ data: label });
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id    = parseId(req.params.id);
    const label = await prisma.label.findUnique({ where: { id } });
    if (!label) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Label not found' } });
      return;
    }
    if (label.userId !== uid(req)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const body = updateLabelSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }

    const updated = await prisma.label.update({
      where:   { id },
      data:    body.data,
      include: { _count: { select: { tasks: true } } },
    });
    res.status(200).json({ data: updated });
  } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id    = parseId(req.params.id);
    const label = await prisma.label.findUnique({ where: { id } });
    if (!label) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Label not found' } });
      return;
    }
    if (label.userId !== uid(req)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }
    await prisma.label.delete({ where: { id } });
    res.status(204).send();
  } catch (err) { next(err); }
}
