import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import { createProjectSchema, updateProjectSchema } from '../schemas/project.schema.js';
import type { AuthRequest } from '../middleware/auth.middleware.js';

const MAX_PROJECTS = 50;

function uid(req: Request): number {
  return (req as AuthRequest).userId;
}

function parseId(raw: string | string[] | undefined): number {
  const s = Array.isArray(raw) ? raw[0] : raw;
  return parseInt(s ?? '0', 10);
}

export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const projects = await prisma.project.findMany({
      where:   { userId: uid(req) },
      orderBy: { orderIndex: 'asc' },
      include: { _count: { select: { tasks: { where: { completed: false } } } } },
    });
    res.status(200).json({ data: projects });
  } catch (err) { next(err); }
}

export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const count = await prisma.project.count({ where: { userId: uid(req) } });
    if (count >= MAX_PROJECTS) {
      res.status(400).json({ error: { code: 'LIMIT_REACHED', message: `Maximum of ${MAX_PROJECTS} projects allowed` } });
      return;
    }

    const body = createProjectSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }

    const project = await prisma.project.create({
      data: { ...body.data, userId: uid(req), orderIndex: body.data.orderIndex ?? count },
      include: { _count: { select: { tasks: true } } },
    });
    res.status(201).json({ data: project });
  } catch (err) { next(err); }
}

export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id      = parseId(req.params.id);
    const project = await prisma.project.findFirst({ where: { id, userId: uid(req) } });
    if (!project) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } });
      return;
    }

    const body = updateProjectSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }

    const updated = await prisma.project.update({
      where:   { id },
      data:    body.data,
      include: { _count: { select: { tasks: true } } },
    });
    res.status(200).json({ data: updated });
  } catch (err) { next(err); }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id      = parseId(req.params.id);
    const project = await prisma.project.findFirst({ where: { id, userId: uid(req) } });
    if (!project) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Project not found' } });
      return;
    }
    await prisma.project.delete({ where: { id } });
    res.status(204).send();
  } catch (err) { next(err); }
}
