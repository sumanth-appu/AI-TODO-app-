import { prisma } from '../lib/prisma.js';
import { hashPassword } from '../lib/bcrypt.js';
import { signAccessToken } from '../lib/jwt.js';

let _seq = 0;
const seq = () => ++_seq;

// ── User ──────────────────────────────────────────────────────────────────────

export async function createTestUser(overrides: {
  name?: string;
  email?: string;
  password?: string;
} = {}) {
  const password = overrides.password ?? 'password123';
  const user = await prisma.user.create({
    data: {
      name:         overrides.name  ?? `User ${seq()}`,
      email:        overrides.email ?? `user-${seq()}@test.com`,
      passwordHash: await hashPassword(password),
    },
  });
  const token = signAccessToken(user.id);
  return { user, token, password };
}

// ── Project ───────────────────────────────────────────────────────────────────

export async function createTestProject(
  userId: number,
  overrides: { name?: string; color?: string } = {},
) {
  return prisma.project.create({
    data: {
      name:   overrides.name  ?? `Project ${seq()}`,
      color:  overrides.color ?? '#6366F1',
      userId,
    },
  });
}

// ── Label ─────────────────────────────────────────────────────────────────────

export async function createTestLabel(
  userId: number,
  overrides: { name?: string; color?: string } = {},
) {
  return prisma.label.create({
    data: {
      name:   overrides.name  ?? `Label ${seq()}`,
      color:  overrides.color ?? '#6366F1',
      userId,
    },
  });
}

// ── Task ──────────────────────────────────────────────────────────────────────

export async function createTestTask(
  userId: number,
  overrides: {
    title?:     string;
    completed?: boolean;
    projectId?: number;
    dueDate?:   Date;
    priority?:  'P1' | 'P2' | 'P3' | 'NONE';
    status?:    'BACKLOG' | 'IN_PROGRESS' | 'DONE';
  } = {},
) {
  return prisma.task.create({
    data: {
      title:    overrides.title     ?? `Task ${seq()}`,
      userId,
      completed: overrides.completed ?? false,
      projectId: overrides.projectId ?? undefined,
      dueDate:   overrides.dueDate   ?? undefined,
      priority:  overrides.priority  ?? 'NONE',
      status:    overrides.status    ?? 'BACKLOG',
    },
  });
}

// ── Auth helpers ──────────────────────────────────────────────────────────────

export function bearer(token: string) {
  return { Authorization: `Bearer ${token}` };
}

// ── DB cleanup ────────────────────────────────────────────────────────────────

export async function cleanDb() {
  await prisma.task.deleteMany();
  await prisma.label.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
}
