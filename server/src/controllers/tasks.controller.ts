import type { Request, Response, NextFunction } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  createTaskSchema, updateTaskSchema,
  completeSchema, statusSchema, reorderSchema,
} from '../schemas/task.schema.js';
import type { AuthRequest } from '../middleware/auth.middleware.js';

const TASK_INCLUDE = {
  project:  { select: { id: true, name: true, color: true } },
  labels:   { select: { id: true, name: true, color: true } },
  subtasks: {
    select: { id: true, title: true, completed: true, priority: true, status: true, dueDate: true },
    where:  { parentId: { not: null } },
  },
  _count: { select: { subtasks: true } },
} as const;

function uid(req: Request): number {
  return (req as AuthRequest).userId;
}

function parseId(raw: string | string[] | undefined): number {
  const s = Array.isArray(raw) ? raw[0] : (raw ?? '');
  const n = Number(s);
  return Number.isInteger(n) && n > 0 ? n : NaN;
}

function toDate(s: string | null | undefined): Date | null | undefined {
  if (s === undefined) return undefined;
  if (s === null) return null;
  return new Date(s);
}

// ── LIST ──────────────────────────────────────────────────────────────────────
export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { today, upcoming, completed, projectId, priority, limit = '50', cursor, q } =
      req.query as Record<string, string | undefined>;

    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);
    const startOfTomorrow = new Date(now);
    startOfTomorrow.setDate(now.getDate() + 1);
    startOfTomorrow.setHours(0, 0, 0, 0);
    const sevenDaysLater = new Date(now);
    sevenDaysLater.setDate(now.getDate() + 7);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const where: Record<string, any> = { userId: uid(req) };

    if (q) {
      where['OR'] = [
        { title:       { contains: q, mode: 'insensitive' } },
        { description: { contains: q, mode: 'insensitive' } },
      ];
    }

    if (today === 'true') {
      where['dueDate']   = { gte: startOfToday, lte: endOfToday };
      where['completed'] = false;
    } else if (upcoming === 'true') {
      where['dueDate']   = { gte: startOfTomorrow, lte: sevenDaysLater };
      where['completed'] = false;
    } else if (completed === 'true') {
      where['completed'] = true;
    } else if (completed === 'false') {
      where['completed'] = false;
    }

    if (projectId) where['projectId'] = parseInt(projectId, 10);
    if (priority)  where['priority']  = priority;
    if (cursor)    where['id']        = { gt: parseInt(cursor, 10) };

    const tasks = await prisma.task.findMany({
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      where,
      include:  TASK_INCLUDE,
      orderBy:  [{ orderIndex: 'asc' }, { createdAt: 'asc' }],
      take:     Math.min(parseInt(limit, 10) || 50, 200),
    });

    res.status(200).json({ data: tasks });
  } catch (err) { next(err); }
}

// ── CREATE ────────────────────────────────────────────────────────────────────
export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = createTaskSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { labelIds, projectId, parentId, dueDate, ...rest } = body.data;

    if (projectId) {
      const project = await prisma.project.findFirst({ where: { id: projectId, userId: uid(req) } });
      if (!project) {
        res.status(404).json({ error: { code: 'PROJECT_NOT_FOUND', message: 'Project not found' } });
        return;
      }
    }

    if (parentId) {
      const parent = await prisma.task.findFirst({ where: { id: parentId, userId: uid(req) } });
      if (!parent) {
        res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Parent task not found' } });
        return;
      }
    }

    if (labelIds?.length) {
      const owned = await prisma.label.findMany({
        where: { id: { in: labelIds }, userId: uid(req) },
        select: { id: true },
      });
      if (owned.length !== labelIds.length) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'One or more label IDs do not belong to you' } });
        return;
      }
    }

    const task = await prisma.task.create({
      data: {
        ...rest,
        dueDate:   toDate(dueDate) ?? undefined,
        userId:    uid(req),
        projectId: projectId ?? undefined,
        parentId:  parentId  ?? undefined,
        labels:    labelIds?.length ? { connect: labelIds.map(id => ({ id })) } : undefined,
      },
      include: TASK_INCLUDE,
    });

    res.status(201).json({ data: task });
  } catch (err) { next(err); }
}

// ── GET ONE ───────────────────────────────────────────────────────────────────
export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id   = parseId(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Task ID must be a positive integer' } });
      return;
    }
    const task = await prisma.task.findUnique({ where: { id }, include: TASK_INCLUDE });
    if (!task) {
      res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
      return;
    }
    if (task.userId !== uid(req)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }
    res.status(200).json({ data: task });
  } catch (err) { next(err); }
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id   = parseId(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Task ID must be a positive integer' } });
      return;
    }
    const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
    if (!task) {
      res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
      return;
    }
    if (task.userId !== uid(req)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    const body = updateTaskSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { labelIds, dueDate, ...rest } = body.data;

    if (labelIds !== undefined && labelIds !== null && labelIds.length > 0) {
      const owned = await prisma.label.findMany({
        where: { id: { in: labelIds }, userId: uid(req) },
        select: { id: true },
      });
      if (owned.length !== labelIds.length) {
        res.status(403).json({ error: { code: 'FORBIDDEN', message: 'One or more label IDs do not belong to you' } });
        return;
      }
    }

    const updated = await prisma.task.update({
      where: { id },
      data: {
        ...rest,
        dueDate: toDate(dueDate),
        labels:  labelIds !== undefined && labelIds !== null
          ? { set: labelIds.map(lid => ({ id: lid })) }
          : undefined,
      },
      include: TASK_INCLUDE,
    });

    res.status(200).json({ data: updated });
  } catch (err) { next(err); }
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id   = parseId(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Task ID must be a positive integer' } });
      return;
    }
    const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
    if (!task) {
      res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
      return;
    }
    if (task.userId !== uid(req)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }
    await prisma.task.delete({ where: { id } });
    res.status(204).send();
  } catch (err) { next(err); }
}

// ── COMPLETE ──────────────────────────────────────────────────────────────────
export async function complete(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id   = parseId(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Task ID must be a positive integer' } });
      return;
    }
    const task = await prisma.task.findUnique({ where: { id } });
    if (!task) {
      res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
      return;
    }
    if (task.userId !== uid(req)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    const body = completeSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { completed } = body.data;

    const updated = await prisma.task.update({
      where: { id },
      data: {
        completed,
        completedAt: completed ? new Date() : null,
        // Only reset to BACKLOG when actually un-completing (was true → false).
        // If completed is not changing (false → false), preserve the current status.
        status: completed ? 'DONE' : (task.completed ? 'BACKLOG' : undefined),
      },
      include: TASK_INCLUDE,
    });

    res.status(200).json({ data: updated });
  } catch (err) { next(err); }
}

// ── UPDATE STATUS (Kanban) ────────────────────────────────────────────────────
export async function updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id   = parseId(req.params.id);
    if (isNaN(id)) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Task ID must be a positive integer' } });
      return;
    }
    const task = await prisma.task.findUnique({ where: { id }, select: { userId: true } });
    if (!task) {
      res.status(404).json({ error: { code: 'TASK_NOT_FOUND', message: 'Task not found' } });
      return;
    }
    if (task.userId !== uid(req)) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Access denied' } });
      return;
    }

    const body = statusSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { status } = body.data;

    const updated = await prisma.task.update({
      where: { id },
      data: {
        status,
        completed:   status === 'DONE',
        completedAt: status === 'DONE' ? new Date() : null,
      },
      include: TASK_INCLUDE,
    });

    res.status(200).json({ data: updated });
  } catch (err) { next(err); }
}

// ── REORDER ───────────────────────────────────────────────────────────────────
export async function reorder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const body = reorderSchema.safeParse(req.body);
    if (!body.success) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: body.error.flatten() } });
      return;
    }
    const { ids } = body.data;

    const owned = await prisma.task.findMany({
      where: { id: { in: ids }, userId: uid(req) },
      select: { id: true },
    });
    if (owned.length !== ids.length) {
      res.status(403).json({ error: { code: 'FORBIDDEN', message: 'One or more tasks not owned by user' } });
      return;
    }

    await prisma.$transaction(
      ids.map((id, index) => prisma.task.update({ where: { id }, data: { orderIndex: index } })),
    );

    res.status(204).send();
  } catch (err) { next(err); }
}
