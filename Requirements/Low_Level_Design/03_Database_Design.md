# 03 — Database Design (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Database Engine

**PostgreSQL 16** — chosen for:
- ACID compliance (no data loss on crash)
- Strong support for relational constraints (foreign keys, unique, check)
- Native JSON support (for future metadata fields)
- Excellent performance with indexes on large datasets
- Free, open-source, production-proven

---

## 2. Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────┐
│                                                                         │
│   ┌──────────────┐    1      N   ┌──────────────┐                      │
│   │    users     │──────────────▶│   projects   │                      │
│   │──────────────│               │──────────────│                      │
│   │ id (PK)      │               │ id (PK)      │                      │
│   │ email        │               │ name         │                      │
│   │ name         │               │ color        │                      │
│   │ password_hash│               │ order_index  │                      │
│   │ avatar_url   │               │ user_id (FK) │                      │
│   │ created_at   │               │ created_at   │                      │
│   │ updated_at   │               │ updated_at   │                      │
│   └──────┬───────┘               └──────┬───────┘                      │
│          │                              │                               │
│          │ 1                            │ 1                             │
│          │                              │                               │
│          ▼ N                            ▼ N                             │
│   ┌──────────────────────────────────────────────────────┐             │
│   │                        tasks                          │             │
│   │──────────────────────────────────────────────────────│             │
│   │ id (PK)                                               │             │
│   │ title                                                 │             │
│   │ description                                           │             │
│   │ completed         (boolean, default false)            │             │
│   │ completed_at      (nullable timestamp)                │             │
│   │ priority          (enum: P1, P2, P3, NONE)            │             │
│   │ due_date          (nullable date)                     │             │
│   │ order_index       (integer for manual sort)           │             │
│   │ recurring         (enum: DAILY, WEEKLY, MONTHLY, YEARLY, null)     │
│   │ user_id (FK)      → users.id                         │             │
│   │ project_id (FK)   → projects.id  (nullable)          │             │
│   │ parent_id (FK)    → tasks.id     (nullable, subtasks) │             │
│   │ created_at                                            │             │
│   │ updated_at                                            │             │
│   └──────────────────────────────┬───────────────────────┘             │
│                                  │                                      │
│                    N             │             N                        │
│                    └─────────────┘                                      │
│                     (self-join: subtasks)                               │
│                                                                         │
│   ┌──────────────┐    N      N   ┌──────────────────────┐              │
│   │    labels    │◀─────────────▶│   _task_label (M:N)  │              │
│   │──────────────│               │──────────────────────│              │
│   │ id (PK)      │               │ task_id (FK)         │              │
│   │ name         │               │ label_id (FK)        │              │
│   │ color        │               └──────────────────────┘              │
│   │ user_id (FK) │                                                      │
│   └──────────────┘                                                      │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Table Definitions (PostgreSQL DDL)

### 3.1 `users`

```sql
CREATE TABLE users (
    id            SERIAL          PRIMARY KEY,
    email         VARCHAR(255)    NOT NULL UNIQUE,
    name          VARCHAR(100)    NOT NULL,
    password_hash VARCHAR(60)     NOT NULL,  -- bcrypt always produces 60-char hash
    avatar_url    VARCHAR(500),
    created_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at    TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);
```

### 3.2 `projects`

```sql
CREATE TABLE projects (
    id          SERIAL          PRIMARY KEY,
    name        VARCHAR(100)    NOT NULL,
    color       VARCHAR(7)      NOT NULL DEFAULT '#6366F1',  -- hex color
    order_index INTEGER         NOT NULL DEFAULT 0,
    user_id     INTEGER         NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_projects_user_id ON projects (user_id);
```

### 3.3 `tasks`

```sql
CREATE TYPE priority_enum  AS ENUM ('P1', 'P2', 'P3', 'NONE');
CREATE TYPE recurring_enum AS ENUM ('DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY');

CREATE TABLE tasks (
    id          SERIAL          PRIMARY KEY,
    title       VARCHAR(500)    NOT NULL,
    description TEXT,
    completed   BOOLEAN         NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMPTZ,
    priority    priority_enum   NOT NULL DEFAULT 'NONE',
    due_date    DATE,
    order_index INTEGER         NOT NULL DEFAULT 0,
    recurring   recurring_enum,
    user_id     INTEGER         NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
    project_id  INTEGER                  REFERENCES projects(id) ON DELETE SET NULL,
    parent_id   INTEGER                  REFERENCES tasks(id)    ON DELETE CASCADE,
    created_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ     NOT NULL DEFAULT NOW(),

    CONSTRAINT chk_completed_at CHECK (
        (completed = FALSE AND completed_at IS NULL) OR
        (completed = TRUE  AND completed_at IS NOT NULL)
    )
);

CREATE INDEX idx_tasks_user_id   ON tasks (user_id);
CREATE INDEX idx_tasks_project_id ON tasks (project_id);
CREATE INDEX idx_tasks_parent_id  ON tasks (parent_id);
CREATE INDEX idx_tasks_due_date   ON tasks (due_date);
CREATE INDEX idx_tasks_completed  ON tasks (completed);

-- Composite index for the most common query: "tasks for this user, not completed, by due date"
CREATE INDEX idx_tasks_user_active ON tasks (user_id, completed, due_date)
    WHERE completed = FALSE;
```

### 3.4 `labels`

```sql
CREATE TABLE labels (
    id      SERIAL       PRIMARY KEY,
    name    VARCHAR(50)  NOT NULL,
    color   VARCHAR(7)   NOT NULL DEFAULT '#6366F1',
    user_id INTEGER      NOT NULL REFERENCES users(id) ON DELETE CASCADE,

    UNIQUE (user_id, name)  -- Each user's label names must be unique
);

CREATE INDEX idx_labels_user_id ON labels (user_id);
```

### 3.5 `_task_labels` (Many-to-Many Junction)

```sql
CREATE TABLE _task_labels (
    task_id  INTEGER NOT NULL REFERENCES tasks(id)  ON DELETE CASCADE,
    label_id INTEGER NOT NULL REFERENCES labels(id) ON DELETE CASCADE,

    PRIMARY KEY (task_id, label_id)
);

CREATE INDEX idx_task_labels_label_id ON _task_labels (label_id);
```

### 3.6 Auto-update `updated_at` Trigger

```sql
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_users_updated_at    BEFORE UPDATE ON users    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_projects_updated_at BEFORE UPDATE ON projects FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trg_tasks_updated_at    BEFORE UPDATE ON tasks    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
```

---

## 4. Prisma Schema (ORM Layer)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id           Int       @id @default(autoincrement())
  email        String    @unique @db.VarChar(255)
  name         String    @db.VarChar(100)
  passwordHash String    @map("password_hash") @db.VarChar(60)
  avatarUrl    String?   @map("avatar_url") @db.VarChar(500)
  createdAt    DateTime  @default(now()) @map("created_at") @db.Timestamptz
  updatedAt    DateTime  @updatedAt @map("updated_at") @db.Timestamptz
  projects     Project[]
  tasks        Task[]
  labels       Label[]

  @@map("users")
}

model Project {
  id         Int      @id @default(autoincrement())
  name       String   @db.VarChar(100)
  color      String   @default("#6366F1") @db.VarChar(7)
  orderIndex Int      @default(0) @map("order_index")
  userId     Int      @map("user_id")
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks      Task[]
  createdAt  DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt  DateTime @updatedAt @map("updated_at") @db.Timestamptz

  @@index([userId])
  @@map("projects")
}

model Task {
  id          Int        @id @default(autoincrement())
  title       String     @db.VarChar(500)
  description String?    @db.Text
  completed   Boolean    @default(false)
  completedAt DateTime?  @map("completed_at") @db.Timestamptz
  priority    Priority   @default(NONE)
  dueDate     DateTime?  @map("due_date") @db.Date
  orderIndex  Int        @default(0) @map("order_index")
  recurring   Recurring?
  userId      Int        @map("user_id")
  projectId   Int?       @map("project_id")
  parentId    Int?       @map("parent_id")
  user        User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  project     Project?   @relation(fields: [projectId], references: [id], onDelete: SetNull)
  parent      Task?      @relation("Subtasks", fields: [parentId], references: [id], onDelete: Cascade)
  subtasks    Task[]     @relation("Subtasks")
  labels      Label[]    @relation("TaskLabels")
  createdAt   DateTime   @default(now()) @map("created_at") @db.Timestamptz
  updatedAt   DateTime   @updatedAt @map("updated_at") @db.Timestamptz

  @@index([userId])
  @@index([projectId])
  @@index([dueDate])
  @@index([completed])
  @@index([userId, completed, dueDate])
  @@map("tasks")
}

model Label {
  id      Int    @id @default(autoincrement())
  name    String @db.VarChar(50)
  color   String @default("#6366F1") @db.VarChar(7)
  userId  Int    @map("user_id")
  user    User   @relation(fields: [userId], references: [id], onDelete: Cascade)
  tasks   Task[] @relation("TaskLabels")

  @@unique([userId, name])
  @@index([userId])
  @@map("labels")
}

enum Priority {
  P1
  P2
  P3
  NONE
}

enum Recurring {
  DAILY
  WEEKLY
  MONTHLY
  YEARLY
}
```

---

## 5. Common Query Patterns

### 5.1 Get all active tasks for a user (Inbox)
```typescript
prisma.task.findMany({
  where:   { userId, parentId: null, completed: false },
  include: { project: true, labels: true, subtasks: { where: { completed: false } } },
  orderBy: [{ dueDate: "asc" }, { priority: "asc" }, { orderIndex: "asc" }],
});
```

### 5.2 Today view (due today + overdue)
```typescript
const today = new Date(); today.setHours(0, 0, 0, 0);

prisma.task.findMany({
  where: {
    userId,
    completed: false,
    parentId:  null,
    dueDate:   { lte: today },   // due today OR before (overdue)
  },
  include: { project: true, labels: true },
  orderBy: [{ dueDate: "asc" }, { priority: "asc" }],
});
```

### 5.3 Tasks by project
```typescript
prisma.task.findMany({
  where:   { userId, projectId, parentId: null, completed: false },
  include: { labels: true, subtasks: true },
  orderBy: { orderIndex: "asc" },
});
```

### 5.4 Full-text search
```typescript
prisma.task.findMany({
  where: {
    userId,
    OR: [
      { title:       { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
    ],
  },
  include: { project: true },
  take: 20,
});
```

### 5.5 Reorder tasks
```typescript
// When user drags task to new position, update all affected rows
await prisma.$transaction(
  orderedIds.map((id, index) =>
    prisma.task.update({ where: { id }, data: { orderIndex: index } })
  )
);
```

### 5.6 Complete a recurring task (create next occurrence)
```typescript
await prisma.$transaction(async (tx) => {
  // Mark current task complete
  await tx.task.update({
    where: { id: taskId },
    data:  { completed: true, completedAt: new Date() },
  });

  // Create next occurrence
  if (task.recurring) {
    const nextDue = calculateNextDueDate(task.dueDate, task.recurring);
    await tx.task.create({
      data: {
        title:     task.title,
        priority:  task.priority,
        recurring: task.recurring,
        projectId: task.projectId,
        userId:    task.userId,
        dueDate:   nextDue,
      },
    });
  }
});
```

---

## 6. Database Indexes Summary

| Table | Index | Columns | Reason |
|---|---|---|---|
| users | PK | id | Primary key |
| users | idx_users_email | email | Login lookup |
| projects | PK | id | Primary key |
| projects | idx_projects_user_id | user_id | List user's projects |
| tasks | PK | id | Primary key |
| tasks | idx_tasks_user_id | user_id | All queries filter by user |
| tasks | idx_tasks_project_id | project_id | Project view |
| tasks | idx_tasks_parent_id | parent_id | Load subtasks |
| tasks | idx_tasks_due_date | due_date | Today / Upcoming views |
| tasks | idx_tasks_completed | completed | Exclude completed from active views |
| tasks | idx_tasks_user_active | user_id, completed, due_date | Most common combined query |
| labels | PK | id | Primary key |
| labels | idx_labels_user_id | user_id | List user's labels |
| _task_labels | PK | task_id, label_id | Junction table key |
| _task_labels | idx_task_labels_label_id | label_id | Filter tasks by label |

---

## 7. Data Integrity Rules

| Rule | Enforcement |
|---|---|
| User deletion removes all their data | `ON DELETE CASCADE` on projects, tasks, labels |
| Project deletion nullifies tasks' project_id | `ON DELETE SET NULL` on tasks.project_id |
| Subtask deletion cascades from parent | `ON DELETE CASCADE` on tasks.parent_id |
| Label deletion removes junction rows | `ON DELETE CASCADE` on _task_labels |
| Label names unique per user | `UNIQUE (user_id, name)` on labels |
| completed_at set only when completed=true | CHECK constraint on tasks |
| Color fields are hex strings | Application-layer validation via Zod |

---

## 8. Seeding (Development)

```typescript
// server/prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const user = await prisma.user.create({
    data: {
      name:         "Jane Smith",
      email:        "jane@example.com",
      passwordHash: await bcrypt.hash("password123", 12),
    },
  });

  const workProject = await prisma.project.create({
    data: { name: "Work", color: "#6366F1", userId: user.id },
  });

  await prisma.task.createMany({
    data: [
      { title: "Fix login bug",      priority: "P1", dueDate: new Date("2026-06-25"), userId: user.id, projectId: workProject.id },
      { title: "Write unit tests",   priority: "P2", dueDate: new Date("2026-06-27"), userId: user.id, projectId: workProject.id },
      { title: "Deploy to production", priority: "P1", dueDate: new Date("2026-06-28"), userId: user.id, projectId: workProject.id },
    ],
  });

  console.log("Database seeded.");
}

main().finally(() => prisma.$disconnect());
```
