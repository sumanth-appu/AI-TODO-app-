/**
 * Tasks API integration tests — all CRUD + filters + kanban + reorder.
 */
import request from 'supertest';
import app from '../../index.js';
import {
  cleanDb, createTestUser, createTestProject,
  createTestLabel, createTestTask, bearer,
} from '../helpers.js';
import { prisma } from '../../lib/prisma.js';

const api = request(app);

beforeEach(cleanDb);
afterAll(cleanDb);

// ── GET /api/tasks ────────────────────────────────────────────────────────────

describe('GET /api/tasks', () => {
  test('401 — unauthenticated', async () => {
    const res = await api.get('/api/tasks');
    expect(res.status).toBe(401);
  });

  test('200 — returns empty array when user has no tasks', async () => {
    const { token } = await createTestUser();
    const res = await api.get('/api/tasks').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  test('200 — returns only the authenticated user\'s tasks', async () => {
    const { user: u1, token: t1 } = await createTestUser();
    const { user: u2 } = await createTestUser();
    await createTestTask(u1.id, { title: 'Alice task' });
    await createTestTask(u2.id, { title: 'Bob task' });

    const res = await api.get('/api/tasks').set(bearer(t1));
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Alice task');
  });

  test('task response includes project, labels, subtasks, _count', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);
    const label   = await createTestLabel(user.id);
    await prisma.task.create({
      data: {
        title: 'Wired task', userId: user.id,
        projectId: project.id, labels: { connect: { id: label.id } },
      },
    });

    const res = await api.get('/api/tasks').set(bearer(token));
    expect(res.status).toBe(200);
    const t = res.body.data[0];
    expect(t.project.id).toBe(project.id);
    expect(t.labels).toHaveLength(1);
    expect(t.subtasks).toBeDefined();
    expect(t._count).toBeDefined();
  });

  test('?completed=false — returns only incomplete tasks', async () => {
    const { user, token } = await createTestUser();
    await createTestTask(user.id, { completed: false });
    await createTestTask(user.id, { completed: false });
    await createTestTask(user.id, { completed: true });

    const res = await api.get('/api/tasks?completed=false').set(bearer(token));
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.every((t: { completed: boolean }) => !t.completed)).toBe(true);
  });

  test('?completed=true — returns only completed tasks', async () => {
    const { user, token } = await createTestUser();
    await createTestTask(user.id, { completed: false });
    await createTestTask(user.id, { completed: true });

    const res = await api.get('/api/tasks?completed=true').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].completed).toBe(true);
  });

  test('?today=true — includes tasks due today, excludes future', async () => {
    const { user, token } = await createTestUser();
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    await createTestTask(user.id, { dueDate: today });
    await createTestTask(user.id, { dueDate: tomorrow });
    await createTestTask(user.id); // no due date

    const res = await api.get('/api/tasks?today=true').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
  });

  test('?today=true — excludes tasks due before today (lower-bound fix BUG-01)', async () => {
    const { user, token } = await createTestUser();
    const yesterday = new Date(); yesterday.setDate(yesterday.getDate() - 1); yesterday.setHours(12, 0, 0, 0);
    const todayNoon = new Date(); todayNoon.setHours(12, 0, 0, 0);

    await createTestTask(user.id, { dueDate: yesterday });
    await createTestTask(user.id, { dueDate: todayNoon });

    const res = await api.get('/api/tasks?today=true').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
    expect(new Date(res.body.data[0].dueDate).toDateString()).toBe(todayNoon.toDateString());
  });

  test('?upcoming=true — tasks due within 7 days (not today)', async () => {
    const { user, token } = await createTestUser();
    const in3 = new Date(); in3.setDate(in3.getDate() + 3);
    const in8 = new Date(); in8.setDate(in8.getDate() + 8);

    await createTestTask(user.id, { dueDate: in3 });
    await createTestTask(user.id, { dueDate: in8 });

    const res = await api.get('/api/tasks?upcoming=true').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
  });

  test('?upcoming=true — excludes tasks due today (lower bound is startOfTomorrow, BUG-02)', async () => {
    const { user, token } = await createTestUser();
    const todayNoon = new Date(); todayNoon.setHours(12, 0, 0, 0);
    await createTestTask(user.id, { dueDate: todayNoon });

    const res = await api.get('/api/tasks?upcoming=true').set(bearer(token));
    expect(res.body.data).toHaveLength(0);
  });

  test('?q= — case-insensitive title search', async () => {
    const { user, token } = await createTestUser();
    await createTestTask(user.id, { title: 'Write unit tests' });
    await createTestTask(user.id, { title: 'Deploy to staging' });

    const res = await api.get('/api/tasks?q=unit').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Write unit tests');
  });

  test('?q= — searches description as well', async () => {
    const { user, token } = await createTestUser();
    await prisma.task.create({
      data: { title: 'Task A', description: 'Includes postgres migration', userId: user.id },
    });
    await createTestTask(user.id, { title: 'Unrelated' });

    const res = await api.get('/api/tasks?q=postgres').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
  });

  test('?limit= — caps results', async () => {
    const { user, token } = await createTestUser();
    for (let i = 0; i < 5; i++) await createTestTask(user.id);

    const res = await api.get('/api/tasks?limit=3').set(bearer(token));
    expect(res.body.data).toHaveLength(3);
  });

  test('?limit= max capped at 200', async () => {
    const { token } = await createTestUser();
    const res = await api.get('/api/tasks?limit=9999').set(bearer(token));
    expect(res.status).toBe(200); // does not 400
  });

  test('?cursor= — cursor-based pagination excludes cursor id and below', async () => {
    const { user, token } = await createTestUser();
    const t1 = await createTestTask(user.id);
    await createTestTask(user.id);
    await createTestTask(user.id);

    const res = await api.get(`/api/tasks?cursor=${t1.id}`).set(bearer(token));
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.some((t: { id: number }) => t.id === t1.id)).toBe(false);
  });

  test('?projectId= — filters by project', async () => {
    const { user, token } = await createTestUser();
    const p1 = await createTestProject(user.id);
    const p2 = await createTestProject(user.id);
    await createTestTask(user.id, { projectId: p1.id });
    await createTestTask(user.id, { projectId: p2.id });
    await createTestTask(user.id); // no project

    const res = await api.get(`/api/tasks?projectId=${p1.id}`).set(bearer(token));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].project.id).toBe(p1.id);
  });

  test('?priority=P1 — filters by priority', async () => {
    const { user, token } = await createTestUser();
    await createTestTask(user.id, { priority: 'P1' });
    await createTestTask(user.id, { priority: 'P2' });
    await createTestTask(user.id, { priority: 'NONE' });

    const res = await api.get('/api/tasks?priority=P1').set(bearer(token));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].priority).toBe('P1');
  });
});

// ── POST /api/tasks ───────────────────────────────────────────────────────────

describe('POST /api/tasks', () => {
  test('201 — creates task with title only', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: 'New Task' });
    expect(res.status).toBe(201);
    expect(res.body.data.title).toBe('New Task');
    expect(res.body.data.completed).toBe(false);
    expect(res.body.data.priority).toBe('NONE');
    expect(res.body.data.status).toBe('BACKLOG');
  });

  test('201 — creates task with all optional fields', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);
    const label   = await createTestLabel(user.id);

    const res = await api.post('/api/tasks').set(bearer(token)).send({
      title:       'Full Task',
      description: 'with description',
      priority:    'P1',
      status:      'IN_PROGRESS',
      projectId:   project.id,
      labelIds:    [label.id],
      dueDate:     '2026-12-31',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.priority).toBe('P1');
    expect(res.body.data.project.id).toBe(project.id);
    expect(res.body.data.labels).toHaveLength(1);
  });

  test('400 — empty title rejected', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: '' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('400 — title over 500 chars rejected', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: 'x'.repeat(501) });
    expect(res.status).toBe(400);
  });

  test('400 — invalid priority enum', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: 'T', priority: 'URGENT' });
    expect(res.status).toBe(400);
  });

  test('404 — projectId that does not exist', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: 'T', projectId: 99999 });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('PROJECT_NOT_FOUND');
  });

  test("404 — cannot use another user's project", async () => {
    const { token }      = await createTestUser();
    const { user: u2 } = await createTestUser();
    const project        = await createTestProject(u2.id);

    const res = await api.post('/api/tasks').set(bearer(token)).send({ title: 'T', projectId: project.id });
    expect(res.status).toBe(404);
  });

  test('401 — unauthenticated', async () => {
    const res = await api.post('/api/tasks').send({ title: 'T' });
    expect(res.status).toBe(401);
  });
});

// ── GET /api/tasks/:id ────────────────────────────────────────────────────────

describe('GET /api/tasks/:id', () => {
  test('200 — returns task for owner', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id, { title: 'Specific task' });

    const res = await api.get(`/api/tasks/${task.id}`).set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(task.id);
    expect(res.body.data.title).toBe('Specific task');
  });

  test('404 — task does not exist', async () => {
    const { token } = await createTestUser();
    const res = await api.get('/api/tasks/99999').set(bearer(token));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TASK_NOT_FOUND');
  });

  test('404 — another user\'s task is not found (no ownership side-channel)', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task            = await createTestTask(u1.id);

    const res = await api.get(`/api/tasks/${task.id}`).set(bearer(t2));
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TASK_NOT_FOUND');
  });
});

// ── PATCH /api/tasks/:id ──────────────────────────────────────────────────────

describe('PATCH /api/tasks/:id', () => {
  test('200 — updates title', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id, { title: 'Old title' });

    const res = await api.patch(`/api/tasks/${task.id}`).set(bearer(token)).send({ title: 'New title' });
    expect(res.status).toBe(200);
    expect(res.body.data.title).toBe('New title');
  });

  test('200 — replaces all labels (set semantics)', async () => {
    const { user, token } = await createTestUser();
    const l1 = await createTestLabel(user.id);
    const l2 = await createTestLabel(user.id);
    const l3 = await createTestLabel(user.id);

    const task = await prisma.task.create({
      data: { title: 'T', userId: user.id, labels: { connect: [{ id: l1.id }, { id: l2.id }] } },
    });

    // Replace with only l3
    const res = await api.patch(`/api/tasks/${task.id}`).set(bearer(token)).send({ labelIds: [l3.id] });
    expect(res.status).toBe(200);
    expect(res.body.data.labels).toHaveLength(1);
    expect(res.body.data.labels[0].id).toBe(l3.id);
  });

  test('404 — task not found', async () => {
    const { token } = await createTestUser();
    const res = await api.patch('/api/tasks/99999').set(bearer(token)).send({ title: 'X' });
    expect(res.status).toBe(404);
  });

  test('404 — another user\'s task is not found on update (no ownership side-channel)', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task            = await createTestTask(u1.id);

    const res = await api.patch(`/api/tasks/${task.id}`).set(bearer(t2)).send({ title: 'Hijack' });
    expect(res.status).toBe(404);
  });
});

// ── PATCH /api/tasks/:id/complete ─────────────────────────────────────────────

describe('PATCH /api/tasks/:id/complete', () => {
  test('200 — marks task complete and sets completedAt + status DONE', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);

    const res = await api.patch(`/api/tasks/${task.id}/complete`)
      .set(bearer(token)).send({ completed: true });

    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(true);
    expect(res.body.data.completedAt).not.toBeNull();
    expect(res.body.data.status).toBe('DONE');
  });

  test('200 — unmarking sets completedAt null + status BACKLOG', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id, { completed: true });
    await prisma.task.update({ where: { id: task.id }, data: { completedAt: new Date(), status: 'DONE' } });

    const res = await api.patch(`/api/tasks/${task.id}/complete`)
      .set(bearer(token)).send({ completed: false });

    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(false);
    expect(res.body.data.completedAt).toBeNull();
    expect(res.body.data.status).toBe('BACKLOG');
  });

  test('400 — completed field must be boolean', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);
    const res = await api.patch(`/api/tasks/${task.id}/complete`)
      .set(bearer(token)).send({ completed: 'yes' });
    expect(res.status).toBe(400);
  });

  test('404 — another user\'s task is not found on complete (no ownership side-channel)', async () => {
    const { user: u1 }  = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task          = await createTestTask(u1.id);

    const res = await api.patch(`/api/tasks/${task.id}/complete`)
      .set(bearer(t2)).send({ completed: true });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TASK_NOT_FOUND');
  });
});

// ── PATCH /api/tasks/:id/status ───────────────────────────────────────────────

describe('PATCH /api/tasks/:id/status (Kanban)', () => {
  test('200 — BACKLOG → IN_PROGRESS', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);

    const res = await api.patch(`/api/tasks/${task.id}/status`)
      .set(bearer(token)).send({ status: 'IN_PROGRESS' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('IN_PROGRESS');
    expect(res.body.data.completed).toBe(false);
  });

  test('200 — moving to DONE sets completed = true', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);

    const res = await api.patch(`/api/tasks/${task.id}/status`)
      .set(bearer(token)).send({ status: 'DONE' });

    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(true);
    expect(res.body.data.completedAt).not.toBeNull();
  });

  test('200 — moving from DONE to BACKLOG sets completed = false', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id, { status: 'DONE', completed: true });

    const res = await api.patch(`/api/tasks/${task.id}/status`)
      .set(bearer(token)).send({ status: 'BACKLOG' });

    expect(res.status).toBe(200);
    expect(res.body.data.completed).toBe(false);
    expect(res.body.data.completedAt).toBeNull();
  });

  test('400 — invalid status enum', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);
    const res = await api.patch(`/api/tasks/${task.id}/status`)
      .set(bearer(token)).send({ status: 'DOING' });
    expect(res.status).toBe(400);
  });

  test('404 — another user\'s task is not found on status update (no ownership side-channel)', async () => {
    const { user: u1 }  = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task          = await createTestTask(u1.id);

    const res = await api.patch(`/api/tasks/${task.id}/status`)
      .set(bearer(t2)).send({ status: 'IN_PROGRESS' });
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('TASK_NOT_FOUND');
  });
});

// ── DELETE /api/tasks/:id ─────────────────────────────────────────────────────

describe('DELETE /api/tasks/:id', () => {
  test('204 — deletes task', async () => {
    const { user, token } = await createTestUser();
    const task = await createTestTask(user.id);

    const res = await api.delete(`/api/tasks/${task.id}`).set(bearer(token));
    expect(res.status).toBe(204);
    expect(await prisma.task.findUnique({ where: { id: task.id } })).toBeNull();
  });

  test('204 — deletes task and its subtasks', async () => {
    const { user, token } = await createTestUser();
    const parent = await createTestTask(user.id);
    const child  = await prisma.task.create({
      data: { title: 'child', userId: user.id, parentId: parent.id },
    });

    await api.delete(`/api/tasks/${parent.id}`).set(bearer(token));

    expect(await prisma.task.findUnique({ where: { id: child.id } })).toBeNull();
  });

  test('404 — task not found', async () => {
    const { token } = await createTestUser();
    const res = await api.delete('/api/tasks/99999').set(bearer(token));
    expect(res.status).toBe(404);
  });

  test('404 — another user\'s task is not found on delete (no ownership side-channel)', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task            = await createTestTask(u1.id);

    const res = await api.delete(`/api/tasks/${task.id}`).set(bearer(t2));
    expect(res.status).toBe(404);
  });
});

// ── PATCH /api/tasks/reorder ──────────────────────────────────────────────────

describe('PATCH /api/tasks/reorder', () => {
  test('204 — updates orderIndex for all tasks in the given array order', async () => {
    const { user, token } = await createTestUser();
    const t1 = await createTestTask(user.id);
    const t2 = await createTestTask(user.id);
    const t3 = await createTestTask(user.id);

    // Reverse order: t3, t1, t2
    const res = await api.patch('/api/tasks/reorder')
      .set(bearer(token))
      .send({ ids: [t3.id, t1.id, t2.id] });

    expect(res.status).toBe(204);

    const [rt3, rt1, rt2] = await Promise.all([
      prisma.task.findUniqueOrThrow({ where: { id: t3.id } }),
      prisma.task.findUniqueOrThrow({ where: { id: t1.id } }),
      prisma.task.findUniqueOrThrow({ where: { id: t2.id } }),
    ]);
    expect(rt3.orderIndex).toBe(0);
    expect(rt1.orderIndex).toBe(1);
    expect(rt2.orderIndex).toBe(2);
  });

  test('403 — cannot reorder tasks belonging to another user', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const task            = await createTestTask(u1.id);

    const res = await api.patch('/api/tasks/reorder').set(bearer(t2)).send({ ids: [task.id] });
    expect(res.status).toBe(403);
  });

  test('400 — ids array must not be empty', async () => {
    const { token } = await createTestUser();
    const res = await api.patch('/api/tasks/reorder').set(bearer(token)).send({ ids: [] });
    expect(res.status).toBe(400);
  });
});
