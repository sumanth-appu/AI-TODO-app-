import { PrismaClient, Priority, TaskStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data
  await prisma.task.deleteMany();
  await prisma.label.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  // Create demo user
  const passwordHash = await bcrypt.hash('password123', 12);
  const user = await prisma.user.create({
    data: { name: 'Jane Smith', email: 'demo@test.com', passwordHash },
  });

  // Create projects
  const [work, personal, shopping] = await Promise.all([
    prisma.project.create({ data: { name: 'Work', color: '#8B5CF6', orderIndex: 0, userId: user.id } }),
    prisma.project.create({ data: { name: 'Personal', color: '#10B981', orderIndex: 1, userId: user.id } }),
    prisma.project.create({ data: { name: 'Shopping', color: '#F59E0B', orderIndex: 2, userId: user.id } }),
  ]);

  // Create labels
  const [backend, testing, docs, devops, errands] = await Promise.all([
    prisma.label.create({ data: { name: 'backend', color: '#EF4444', userId: user.id } }),
    prisma.label.create({ data: { name: 'testing', color: '#3B82F6', userId: user.id } }),
    prisma.label.create({ data: { name: 'docs', color: '#8B5CF6', userId: user.id } }),
    prisma.label.create({ data: { name: 'devops', color: '#F59E0B', userId: user.id } }),
    prisma.label.create({ data: { name: 'errands', color: '#10B981', userId: user.id } }),
  ]);

  const now = new Date();
  const today = new Date(now); today.setHours(23, 59, 59, 0);
  const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
  const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);
  const nextWeek = new Date(now); nextWeek.setDate(now.getDate() + 5);

  // Create tasks
  await Promise.all([
    prisma.task.create({ data: { title: 'Fix login bug', description: 'Token refresh crashes on mobile Safari. Investigate bcrypt timing on iOS 17.', priority: Priority.P1, status: TaskStatus.IN_PROGRESS, dueDate: yesterday, userId: user.id, projectId: work.id, labels: { connect: [{ id: backend.id }] } } }),
    prisma.task.create({ data: { title: 'Deploy to production', description: 'Run db migrations → deploy API → deploy client.', priority: Priority.P1, status: TaskStatus.IN_PROGRESS, dueDate: tomorrow, userId: user.id, projectId: work.id } }),
    prisma.task.create({ data: { title: 'Write unit tests', description: 'Cover auth controller, task CRUD, and project endpoints.', priority: Priority.P2, status: TaskStatus.BACKLOG, dueDate: today, userId: user.id, projectId: work.id, labels: { connect: [{ id: testing.id }] } } }),
    prisma.task.create({ data: { title: 'Update API documentation', description: 'Add new /tasks/reorder and /auth/refresh endpoints.', priority: Priority.P3, status: TaskStatus.BACKLOG, dueDate: nextWeek, userId: user.id, projectId: work.id, labels: { connect: [{ id: docs.id }] } } }),
    prisma.task.create({ data: { title: 'Set up CI/CD pipeline', description: 'Configure GitHub Actions for automated tests and deployment.', priority: Priority.P2, status: TaskStatus.DONE, completed: true, completedAt: now, dueDate: nextWeek, userId: user.id, projectId: work.id, labels: { connect: [{ id: devops.id }] } } }),
    prisma.task.create({ data: { title: 'Review pull request #42', description: 'Frontend auth interceptor refactor.', priority: Priority.P3, status: TaskStatus.DONE, completed: true, completedAt: now, dueDate: today, userId: user.id, projectId: work.id } }),
    prisma.task.create({ data: { title: 'Database indexing review', description: 'Check query plans for tasks and projects tables.', priority: Priority.P3, status: TaskStatus.IN_PROGRESS, dueDate: nextWeek, userId: user.id, projectId: work.id, labels: { connect: [{ id: backend.id }] } } }),
    // Personal project tasks
    prisma.task.create({ data: { title: 'Buy groceries', description: '- Milk, eggs, bread\n- Check if we need coffee', priority: Priority.P2, status: TaskStatus.BACKLOG, dueDate: today, userId: user.id, projectId: personal.id, labels: { connect: [{ id: errands.id }] } } }),
    prisma.task.create({ data: { title: 'Gym session', description: '', priority: Priority.NONE, status: TaskStatus.BACKLOG, dueDate: tomorrow, userId: user.id, projectId: personal.id } }),
    prisma.task.create({ data: { title: 'Read design patterns book', description: 'Chapter 4 onwards — Structural Patterns.', priority: Priority.P3, status: TaskStatus.BACKLOG, userId: user.id, projectId: personal.id } }),
    // Shopping tasks (inbox-like)
    prisma.task.create({ data: { title: 'Research mechanical keyboards', description: 'Check Amazon and r/MechanicalKeyboards.', priority: Priority.P2, status: TaskStatus.BACKLOG, userId: user.id, projectId: shopping.id } }),
    // Inbox tasks (no project)
    prisma.task.create({ data: { title: 'Update README documentation', description: 'Update the setup instructions and add usage examples.', priority: Priority.P3, status: TaskStatus.BACKLOG, userId: user.id } }),
    prisma.task.create({ data: { title: 'Call dentist for appointment', description: '', priority: Priority.NONE, status: TaskStatus.BACKLOG, userId: user.id } }),
    prisma.task.create({ data: { title: 'Buy new laptop charger', description: 'Check USB-C 65W options on Amazon.', priority: Priority.P2, status: TaskStatus.IN_PROGRESS, dueDate: today, userId: user.id } }),
  ]);

  console.log(`✓ Seeded: 1 user, 3 projects, 5 labels, 14 tasks`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
