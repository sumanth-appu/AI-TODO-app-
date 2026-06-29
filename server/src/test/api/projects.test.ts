/**
 * Projects API integration tests — CRUD, 50-project limit, cascade to tasks.
 */
import request from 'supertest';
import app from '../../index.js';
import { cleanDb, createTestUser, createTestProject, createTestTask, bearer } from '../helpers.js';
import { prisma } from '../../lib/prisma.js';

const api = request(app);

beforeEach(cleanDb);
afterAll(cleanDb);

// ── GET /api/projects ─────────────────────────────────────────────────────────

describe('GET /api/projects', () => {
  test('401 — unauthenticated', async () => {
    const res = await api.get('/api/projects');
    expect(res.status).toBe(401);
  });

  test('200 — empty list when user has no projects', async () => {
    const { token } = await createTestUser();
    const res = await api.get('/api/projects').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  test('200 — returns only the authenticated user\'s projects', async () => {
    const { user: u1, token: t1 } = await createTestUser();
    const { user: u2 }            = await createTestUser();
    await createTestProject(u1.id, { name: 'Work' });
    await createTestProject(u2.id, { name: 'Personal' });

    const res = await api.get('/api/projects').set(bearer(t1));
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe('Work');
  });

  test('200 — includes _count.tasks (incomplete tasks only)', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);
    await createTestTask(user.id, { projectId: project.id, completed: false });
    await createTestTask(user.id, { projectId: project.id, completed: false });
    await createTestTask(user.id, { projectId: project.id, completed: true });

    const res = await api.get('/api/projects').set(bearer(token));
    expect(res.body.data[0]._count.tasks).toBe(2);
  });

  test('200 — ordered by orderIndex ascending', async () => {
    const { user, token } = await createTestUser();
    await prisma.project.create({ data: { name: 'C', color: '#000000', userId: user.id, orderIndex: 2 } });
    await prisma.project.create({ data: { name: 'A', color: '#000000', userId: user.id, orderIndex: 0 } });
    await prisma.project.create({ data: { name: 'B', color: '#000000', userId: user.id, orderIndex: 1 } });

    const res = await api.get('/api/projects').set(bearer(token));
    expect(res.body.data.map((p: { name: string }) => p.name)).toEqual(['A', 'B', 'C']);
  });
});

// ── POST /api/projects ────────────────────────────────────────────────────────

describe('POST /api/projects', () => {
  const valid = { name: 'Work', color: '#6366F1' };

  test('201 — creates project', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/projects').set(bearer(token)).send(valid);
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Work');
    expect(res.body.data.color).toBe('#6366F1');
  });

  test('201 — orderIndex defaults to current project count', async () => {
    const { user, token } = await createTestUser();
    await createTestProject(user.id);
    await createTestProject(user.id);

    const res = await api.post('/api/projects').set(bearer(token)).send(valid);
    expect(res.body.data.orderIndex).toBe(2);
  });

  test('400 — name shorter than 2 chars', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/projects').set(bearer(token)).send({ name: 'X', color: '#6366F1' });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  test('400 — name longer than 100 chars', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/projects')
      .set(bearer(token))
      .send({ name: 'a'.repeat(101), color: '#6366F1' });
    expect(res.status).toBe(400);
  });

  test('400 — color must be a valid hex code', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/projects')
      .set(bearer(token))
      .send({ name: 'Work', color: 'red' });
    expect(res.status).toBe(400);
  });

  test('400 — color shorthand (#RGB) is rejected (must be 6-digit hex)', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/projects')
      .set(bearer(token))
      .send({ name: 'Work', color: '#fff' });
    expect(res.status).toBe(400);
  });

  test('400 — LIMIT_REACHED when user has 50 projects', async () => {
    const { user, token } = await createTestUser();
    // Create 50 projects directly in DB (avoid 50 HTTP round-trips)
    await prisma.project.createMany({
      data: Array.from({ length: 50 }, (_, i) => ({
        name: `Project ${i}`, color: '#6366F1', userId: user.id, orderIndex: i,
      })),
    });

    const res = await api.post('/api/projects').set(bearer(token)).send(valid);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('LIMIT_REACHED');
  });

  test('401 — unauthenticated', async () => {
    const res = await api.post('/api/projects').send(valid);
    expect(res.status).toBe(401);
  });
});

// ── PATCH /api/projects/:id ───────────────────────────────────────────────────

describe('PATCH /api/projects/:id', () => {
  test('200 — updates name', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id, { name: 'Old' });

    const res = await api.patch(`/api/projects/${project.id}`)
      .set(bearer(token)).send({ name: 'New Name' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('New Name');
  });

  test('200 — updates color', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);

    const res = await api.patch(`/api/projects/${project.id}`)
      .set(bearer(token)).send({ color: '#FF0000' });

    expect(res.status).toBe(200);
    expect(res.body.data.color).toBe('#FF0000');
  });

  test('404 — project not found', async () => {
    const { token } = await createTestUser();
    const res = await api.patch('/api/projects/99999').set(bearer(token)).send({ name: 'X' });
    expect(res.status).toBe(404);
  });

  test('404 — cannot update another user\'s project', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const project         = await createTestProject(u1.id);

    const res = await api.patch(`/api/projects/${project.id}`)
      .set(bearer(t2)).send({ name: 'Hijack' });
    expect(res.status).toBe(404);
  });

  test('400 — invalid color on update', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);
    const res = await api.patch(`/api/projects/${project.id}`)
      .set(bearer(token)).send({ color: 'not-a-color' });
    expect(res.status).toBe(400);
  });
});

// ── DELETE /api/projects/:id ──────────────────────────────────────────────────

describe('DELETE /api/projects/:id', () => {
  test('204 — deletes project', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);

    const res = await api.delete(`/api/projects/${project.id}`).set(bearer(token));
    expect(res.status).toBe(204);
    expect(await prisma.project.findUnique({ where: { id: project.id } })).toBeNull();
  });

  test('deleting project nullifies task.projectId (SetNull cascade)', async () => {
    const { user, token } = await createTestUser();
    const project = await createTestProject(user.id);
    const task    = await createTestTask(user.id, { projectId: project.id });

    await api.delete(`/api/projects/${project.id}`).set(bearer(token));

    const refreshed = await prisma.task.findUniqueOrThrow({ where: { id: task.id } });
    expect(refreshed.projectId).toBeNull();
    // Task itself still exists
    expect(refreshed.id).toBe(task.id);
  });

  test('404 — project not found', async () => {
    const { token } = await createTestUser();
    const res = await api.delete('/api/projects/99999').set(bearer(token));
    expect(res.status).toBe(404);
  });

  test('404 — cannot delete another user\'s project', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const project         = await createTestProject(u1.id);

    const res = await api.delete(`/api/projects/${project.id}`).set(bearer(t2));
    expect(res.status).toBe(404);
  });
});

// ── Labels API (bundled here as it's small) ───────────────────────────────────

describe('Labels API', () => {
  test('GET /api/labels — 200 returns user labels ordered by name', async () => {
    const { user, token } = await createTestUser();
    await prisma.label.create({ data: { name: 'zeta', color: '#ff0000', userId: user.id } });
    await prisma.label.create({ data: { name: 'alpha', color: '#00ff00', userId: user.id } });

    const res = await api.get('/api/labels').set(bearer(token));
    expect(res.status).toBe(200);
    expect(res.body.data[0].name).toBe('alpha');
    expect(res.body.data[1].name).toBe('zeta');
  });

  test('POST /api/labels — 201 creates label', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/labels').set(bearer(token))
      .send({ name: 'backend', color: '#FF0000' });
    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('backend');
  });

  test('POST /api/labels — 400 on duplicate name for same user', async () => {
    const { user, token } = await createTestUser();
    await prisma.label.create({ data: { name: 'backend', color: '#000000', userId: user.id } });

    const res = await api.post('/api/labels').set(bearer(token))
      .send({ name: 'backend', color: '#FF0000' });
    expect(res.status).toBeGreaterThanOrEqual(400);
  });

  test('POST /api/labels — 400 on invalid color', async () => {
    const { token } = await createTestUser();
    const res = await api.post('/api/labels').set(bearer(token))
      .send({ name: 'ops', color: 'blue' });
    expect(res.status).toBe(400);
  });

  test('PATCH /api/labels/:id — 200 updates label name', async () => {
    const { user, token } = await createTestUser();
    const label = await prisma.label.create({ data: { name: 'old', color: '#000000', userId: user.id } });

    const res = await api.patch(`/api/labels/${label.id}`).set(bearer(token))
      .send({ name: 'new-name' });
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('new-name');
  });

  test('DELETE /api/labels/:id — 204 deletes label', async () => {
    const { user, token } = await createTestUser();
    const label = await prisma.label.create({ data: { name: 'temp', color: '#000000', userId: user.id } });

    const res = await api.delete(`/api/labels/${label.id}`).set(bearer(token));
    expect(res.status).toBe(204);
  });

  test('DELETE /api/labels/:id — 403 cannot delete another user\'s label', async () => {
    const { user: u1 }    = await createTestUser();
    const { token: t2 } = await createTestUser();
    const label           = await prisma.label.create({
      data: { name: 'private', color: '#000000', userId: u1.id },
    });

    const res = await api.delete(`/api/labels/${label.id}`).set(bearer(t2));
    expect(res.status).toBe(403);
  });
});
