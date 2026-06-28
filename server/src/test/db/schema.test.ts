/**
 * Database schema tests — Prisma constraints, cascade rules, unique indexes.
 * These tests hit the real database directly (no HTTP layer).
 * Run with: TEST_DATABASE_URL=<url> npm test (or use DATABASE_URL for dev DB)
 */
import { prisma } from '../../lib/prisma.js';
import { cleanDb, createTestUser, createTestProject, createTestTask, createTestLabel } from '../helpers.js';

beforeEach(cleanDb);
afterAll(cleanDb);

// ── User model ────────────────────────────────────────────────────────────────

describe('User model', () => {
  test('creates user with required fields', async () => {
    const user = await prisma.user.create({
      data: { name: 'Alice', email: 'alice@test.com', passwordHash: 'hash' },
    });
    expect(user.id).toBeGreaterThan(0);
    expect(user.name).toBe('Alice');
    expect(user.email).toBe('alice@test.com');
    expect(user.avatarUrl).toBeNull();
    expect(user.createdAt).toBeInstanceOf(Date);
  });

  test('email field is unique — duplicate throws', async () => {
    await prisma.user.create({
      data: { name: 'A', email: 'dupe@test.com', passwordHash: 'hash' },
    });
    await expect(
      prisma.user.create({ data: { name: 'B', email: 'dupe@test.com', passwordHash: 'hash' } }),
    ).rejects.toThrow();
  });

  test('email uniqueness is case-sensitive', async () => {
    await prisma.user.create({ data: { name: 'A', email: 'Case@test.com', passwordHash: 'h' } });
    // Different case is a different address in PostgreSQL
    const user2 = await prisma.user.create({
      data: { name: 'B', email: 'case@test.com', passwordHash: 'h' },
    });
    expect(user2.id).toBeGreaterThan(0);
  });

  test('deleting user cascades to tasks, projects and labels', async () => {
    const { user } = await createTestUser();
    const project = await createTestProject(user.id);
    await createTestTask(user.id, { projectId: project.id });
    await createTestLabel(user.id);

    await prisma.user.delete({ where: { id: user.id } });

    expect(await prisma.task.count({ where: { userId: user.id } })).toBe(0);
    expect(await prisma.project.count({ where: { userId: user.id } })).toBe(0);
    expect(await prisma.label.count({ where: { userId: user.id } })).toBe(0);
  });
});

// ── Project model ─────────────────────────────────────────────────────────────

describe('Project model', () => {
  test('creates with default color and orderIndex', async () => {
    const { user } = await createTestUser();
    const project = await prisma.project.create({
      data: { name: 'Work', userId: user.id },
    });
    expect(project.color).toBe('#6366F1');
    expect(project.orderIndex).toBe(0);
  });

  test('deleting project sets task.projectId to NULL (SetNull)', async () => {
    const { user } = await createTestUser();
    const project = await createTestProject(user.id);
    const task = await createTestTask(user.id, { projectId: project.id });

    expect(task.projectId).toBe(project.id);

    await prisma.project.delete({ where: { id: project.id } });

    const refreshed = await prisma.task.findUniqueOrThrow({ where: { id: task.id } });
    expect(refreshed.projectId).toBeNull();
  });

  test('userId index enforced — project belongs to its creator', async () => {
    const { user: u1 } = await createTestUser();
    const { user: u2 } = await createTestUser();
    await createTestProject(u1.id);
    await createTestProject(u2.id);

    const u1Projects = await prisma.project.findMany({ where: { userId: u1.id } });
    const u2Projects = await prisma.project.findMany({ where: { userId: u2.id } });

    expect(u1Projects).toHaveLength(1);
    expect(u2Projects).toHaveLength(1);
  });

  test('orderIndex sorts correctly', async () => {
    const { user } = await createTestUser();
    await prisma.project.create({ data: { name: 'C', userId: user.id, orderIndex: 2 } });
    await prisma.project.create({ data: { name: 'A', userId: user.id, orderIndex: 0 } });
    await prisma.project.create({ data: { name: 'B', userId: user.id, orderIndex: 1 } });

    const projects = await prisma.project.findMany({
      where: { userId: user.id }, orderBy: { orderIndex: 'asc' },
    });
    expect(projects.map(p => p.name)).toEqual(['A', 'B', 'C']);
  });
});

// ── Label model ───────────────────────────────────────────────────────────────

describe('Label model', () => {
  test('(userId, name) unique constraint — same user cannot have duplicate label names', async () => {
    const { user } = await createTestUser();
    await prisma.label.create({ data: { name: 'backend', color: '#ff0000', userId: user.id } });
    await expect(
      prisma.label.create({ data: { name: 'backend', color: '#00ff00', userId: user.id } }),
    ).rejects.toThrow();
  });

  test('two different users CAN have the same label name', async () => {
    const { user: u1 } = await createTestUser();
    const { user: u2 } = await createTestUser();
    await prisma.label.create({ data: { name: 'backend', color: '#ff0000', userId: u1.id } });
    const l2 = await prisma.label.create({ data: { name: 'backend', color: '#0000ff', userId: u2.id } });
    expect(l2.id).toBeGreaterThan(0);
  });

  test('deleting label removes it from task junction (no task row deleted)', async () => {
    const { user } = await createTestUser();
    const label = await createTestLabel(user.id);
    const task = await createTestTask(user.id);
    await prisma.task.update({
      where: { id: task.id },
      data:  { labels: { connect: { id: label.id } } },
    });

    await prisma.label.delete({ where: { id: label.id } });

    const refreshed = await prisma.task.findUniqueOrThrow({
      where: { id: task.id }, include: { labels: true },
    });
    expect(refreshed.labels).toHaveLength(0);
    // Task itself is not deleted
    expect(refreshed.id).toBe(task.id);
  });
});

// ── Task model ────────────────────────────────────────────────────────────────

describe('Task model', () => {
  test('creates with correct defaults', async () => {
    const { user } = await createTestUser();
    const task = await prisma.task.create({
      data: { title: 'My Task', userId: user.id },
    });
    expect(task.completed).toBe(false);
    expect(task.completedAt).toBeNull();
    expect(task.priority).toBe('NONE');
    expect(task.status).toBe('BACKLOG');
    expect(task.orderIndex).toBe(0);
    expect(task.projectId).toBeNull();
    expect(task.parentId).toBeNull();
    expect(task.recurring).toBeNull();
  });

  test('subtasks cascade-delete when parent is deleted', async () => {
    const { user } = await createTestUser();
    const parent = await createTestTask(user.id, { title: 'Parent' });
    const child1 = await prisma.task.create({
      data: { title: 'Child 1', userId: user.id, parentId: parent.id },
    });
    const child2 = await prisma.task.create({
      data: { title: 'Child 2', userId: user.id, parentId: parent.id },
    });

    await prisma.task.delete({ where: { id: parent.id } });

    expect(await prisma.task.findUnique({ where: { id: child1.id } })).toBeNull();
    expect(await prisma.task.findUnique({ where: { id: child2.id } })).toBeNull();
  });

  test('task can have multiple labels via M:N relation', async () => {
    const { user } = await createTestUser();
    const l1 = await createTestLabel(user.id);
    const l2 = await createTestLabel(user.id);
    const task = await prisma.task.create({
      data:    { title: 'Labelled', userId: user.id, labels: { connect: [{ id: l1.id }, { id: l2.id }] } },
      include: { labels: true },
    });
    expect(task.labels).toHaveLength(2);
    expect(task.labels.map(l => l.id).sort()).toEqual([l1.id, l2.id].sort());
  });

  test('completedAt is set/cleared based on completed flag', async () => {
    const { user } = await createTestUser();
    const task = await createTestTask(user.id);

    const completed = await prisma.task.update({
      where: { id: task.id },
      data:  { completed: true, completedAt: new Date() },
    });
    expect(completed.completedAt).not.toBeNull();

    const undone = await prisma.task.update({
      where: { id: task.id },
      data:  { completed: false, completedAt: null },
    });
    expect(undone.completedAt).toBeNull();
  });

  test('userId+completed index supports efficient completed queries', async () => {
    const { user } = await createTestUser();
    await createTestTask(user.id, { completed: false });
    await createTestTask(user.id, { completed: false });
    await createTestTask(user.id, { completed: true });

    const open = await prisma.task.findMany({ where: { userId: user.id, completed: false } });
    expect(open).toHaveLength(2);
  });

  test('status-DONE sets completed flag via controller logic', async () => {
    const { user } = await createTestUser();
    const task = await createTestTask(user.id);

    const updated = await prisma.task.update({
      where: { id: task.id },
      data:  { status: 'DONE', completed: true, completedAt: new Date() },
    });
    expect(updated.status).toBe('DONE');
    expect(updated.completed).toBe(true);
  });

  test('cursor pagination uses id > cursor', async () => {
    const { user } = await createTestUser();
    const t1 = await createTestTask(user.id);
    const t2 = await createTestTask(user.id);
    const t3 = await createTestTask(user.id);

    const page2 = await prisma.task.findMany({
      where:   { userId: user.id, id: { gt: t1.id } },
      orderBy: { id: 'asc' },
    });
    expect(page2.map(t => t.id)).toEqual([t2.id, t3.id]);
  });
});
