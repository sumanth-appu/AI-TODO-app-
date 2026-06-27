# 07 — Frontend Components (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026  
**Source:** DESIGN_DOCUMENT.md §5.3, §4

---

## 1. Component Tree

```
App
├── ErrorBoundary
├── QueryClientProvider  (TanStack Query)
├── Router
│   ├── /auth/login       → LoginPage
│   ├── /auth/register    → RegisterPage
│   └── ProtectedRoute    → Layout
│       ├── Sidebar
│       │   ├── SearchBar
│       │   ├── SidebarItem  (×4 views)
│       │   ├── ProjectList
│       │   │   └── ProjectItem  (×N)
│       │   ├── LabelList        (×N)  [P2]
│       │   └── SidebarFooter
│       └── MainContent
│           ├── /inbox          → InboxPage
│           ├── /today          → TodayPage
│           ├── /upcoming       → UpcomingPage     [P2]
│           ├── /completed      → CompletedPage    [P2]
│           └── /project/:id    → ProjectViewPage
│               └── (all views share)
│                   ├── ViewHeader
│                   ├── AddTaskForm
│                   ├── TaskGroup  (×N groups: Overdue / Today / Tomorrow / Later)
│                   │   └── TaskItem  (×N)
│                   │       └── SubtaskItem  (×N)  [P2]
│                   ├── TaskDetailPanel  [P2]
│                   └── EmptyState
├── SearchOverlay  [P2]
└── ToastContainer
    └── Toast  (×N)
```

---

## 2. Page Components

### `LoginPage` — `pages/auth/Login.tsx`

**State (local):** `{ email, password, loading, error }`

**Logic:**
1. On submit → validate with Zod client-side
2. Call `api/auth.login({ email, password })`
3. On success → `authStore.setAuth(user, token)` → navigate('/inbox')
4. On error → display "Invalid email or password"

**Props:** none (standalone page)

---

### `RegisterPage` — `pages/auth/Register.tsx`

**State (local):** `{ name, email, password, loading, error }`

**Logic:**
1. Password strength computed from `password.length` + character variety
2. On submit → `api/auth.register(...)` → auto-login → navigate('/inbox')

---

### `InboxPage` — `pages/Inbox.tsx`

**State (server):** tasks from `useTasks({ inbox: true })` (no project assigned)

**Renders:** `<ViewHeader>` + `<AddTaskForm>` + `<TaskList tasks={...} />`

---

### `TodayPage` — `pages/Today.tsx`

**State (server):** `useTasks({ today: true })` — returns overdue + today tasks

**Renders:** Task list grouped into Overdue / Today sections. Overdue group header styled in red.

---

### `ProjectViewPage` — `pages/ProjectView.tsx`

**Params:** `projectId` from React Router

**State (server):** `useTasks({ projectId })` + `useProject(projectId)`

---

## 3. Layout Components

### `Layout` — `components/layout/Layout.tsx`

**Props:** none

**Renders:**
```tsx
<div className="flex h-screen">
  <Sidebar />
  <main className="flex-1 overflow-auto">
    <Outlet />     {/* React Router nested routes */}
  </main>
  <TaskDetailPanel />   {/* conditionally rendered, [P2] */}
  <ToastContainer />
  <SearchOverlay />     {/* conditionally rendered, [P2] */}
</div>
```

**Sidebar visibility:** Hidden on mobile (`< 768px`), toggled by hamburger button stored in `uiStore.sidebarOpen`.

---

### `Sidebar` — `components/layout/Sidebar.tsx`

**State (server):** `useProjects()` for project list

**State (global):** `uiStore` for active view, sidebar open state

**Key interactions:**
- Clicking a nav item calls `navigate(path)` and sets active item
- "Add project" triggers an inline name input inline in the list
- Project item right-click / `⋯` click opens a `DropdownMenu` (Edit, Delete)

---

## 4. Task Components

### `TaskItem` — `components/tasks/TaskItem.tsx`

**Props:**
```typescript
interface TaskItemProps {
  task: Task;
  onComplete: (id: number, completed: boolean) => void;
  onDelete:   (id: number) => void;
  onOpen:     (id: number) => void;  // opens detail panel
}
```

**State (local):** `isHovered` (controls visibility of `⋯` menu button)

**Renders:**
```
[checkbox]  [title]  [priority chip]  [due date]  [⋯ menu]
            [label chips]
```

**Checkbox click:** calls `onComplete` → parent mutation fires → optimistic update

**Title click:** calls `onOpen` → opens `TaskDetailPanel`

**Priority chip colors:**
- P1 → `text-danger` + `bg-danger/10`
- P2 → `text-warning` + `bg-warning/10`
- P3 → `text-accent` + `bg-accent/10`
- NONE → hidden

**Due date display logic:**
```typescript
const label = isOverdue(task.dueDate) ? 'overdue text in red'
            : isToday(task.dueDate)   ? 'Today'
            : isTomorrow(task.dueDate)? 'Tomorrow'
            : format(task.dueDate, 'MMM d');
```

---

### `TaskList` — `components/tasks/TaskList.tsx`

**Props:**
```typescript
interface TaskListProps {
  tasks: Task[];
  emptyMessage?: string;
}
```

**Logic:** Groups `tasks` into sections using `groupTasksByDate(tasks)`:
```typescript
function groupTasksByDate(tasks: Task[]) {
  return {
    overdue:   tasks.filter(t => isOverdue(t.dueDate)),
    today:     tasks.filter(t => isToday(t.dueDate)),
    tomorrow:  tasks.filter(t => isTomorrow(t.dueDate)),
    thisWeek:  tasks.filter(t => isThisWeek(t.dueDate) && !isToday(t.dueDate) && !isTomorrow(t.dueDate)),
    later:     tasks.filter(t => isAfter(t.dueDate, endOfWeek(new Date()))),
    noDueDate: tasks.filter(t => !t.dueDate),
  };
}
```

Empty groups are not rendered.

---

### `AddTaskForm` — `components/tasks/AddTaskForm.tsx`

**Props:**
```typescript
interface AddTaskFormProps {
  projectId?: number;   // pre-fill project if inside a ProjectView
  parentId?:  number;   // pre-fill parent if adding a subtask
  onSuccess?: () => void;
}
```

**State (local):** `{ expanded, title, description, dueDate, priority, projectId, labelIds }`

**Form library:** React Hook Form + Zod schema validation

**Submission:** calls `createTask` mutation from `useTasks()`. On success:
- Resets form to collapsed state
- TanStack Query invalidates `['tasks']` cache → list re-fetches

**Keyboard:** `Q` keydown on `document` → focuses hidden input → expands form

---

### `TaskDetailPanel` — `components/tasks/TaskDetailPanel.tsx`

**Props:** none (reads `uiStore.openTaskId`)

**State (server):** `useTask(openTaskId)` — fetches single task with subtasks

**State (global):** `uiStore.openTaskId` (null = panel closed)

**Renders:** Slide-in panel at right (380px). All fields are inline-editable. Subtask list with its own `<AddTaskForm parentId={task.id} />`.

---

## 5. Custom Hooks

### `useTasks(filters?)` — `hooks/useTasks.ts`

```typescript
export function useTasks(filters: TaskFilters = {}) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['tasks', filters],
    queryFn:  () => api.tasks.list(filters),
  });

  const createMutation = useMutation({
    mutationFn: api.tasks.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const completeMutation = useMutation({
    mutationFn: ({ id, completed }: { id: number; completed: boolean }) =>
      api.tasks.complete(id, completed),
    onMutate: async ({ id, completed }) => {
      // Optimistic update
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const prev = queryClient.getQueryData<Task[]>(['tasks', filters]);
      queryClient.setQueryData(['tasks', filters], (old: Task[]) =>
        old.map(t => t.id === id ? { ...t, completed } : t)
      );
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      queryClient.setQueryData(['tasks', filters], ctx?.prev);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: api.tasks.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['tasks'] }),
  });

  return { ...query, createMutation, completeMutation, deleteMutation };
}
```

### `useProjects()` — `hooks/useProjects.ts`

```typescript
export function useProjects() {
  const query = useQuery({ queryKey: ['projects'], queryFn: api.projects.list });
  const createMutation = useMutation({ mutationFn: api.projects.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }) });
  return { ...query, createMutation };
}
```

### `useAuth()` — `hooks/useAuth.ts`

```typescript
export function useAuth() {
  const { user, accessToken, setAuth, logout } = useAuthStore();
  const login    = (creds: LoginInput)    => api.auth.login(creds).then(d => setAuth(d.user, d.accessToken));
  const register = (data: RegisterInput)  => api.auth.register(data).then(d => setAuth(d.user, d.accessToken));
  return { user, accessToken, isAuthed: !!accessToken, login, register, logout };
}
```

---

## 6. Zustand Stores

### `authStore` — `store/authStore.ts`

```typescript
interface AuthState {
  user:         User | null;
  accessToken:  string | null;
  setAuth:      (user: User, token: string) => void;
  setAccessToken:(token: string) => void;
  logout:       () => void;
}
```

### `uiStore` — `store/uiStore.ts`

```typescript
interface UIState {
  sidebarOpen:  boolean;
  openTaskId:   number | null;      // which task is open in detail panel
  searchOpen:   boolean;
  theme:        'light' | 'dark' | 'system';
  toggleSidebar: () => void;
  openTask:     (id: number) => void;
  closeTask:    () => void;
  openSearch:   () => void;
  closeSearch:  () => void;
  setTheme:     (t: 'light' | 'dark' | 'system') => void;
}
```

---

## 7. API Client Functions

```typescript
// client/src/api/tasks.ts
import apiClient from '../lib/axiosClient';
import type { Task, TaskFilters, CreateTaskInput } from '../types';

export const tasks = {
  list:     (filters: TaskFilters) =>
              apiClient.get<{ data: Task[] }>('/tasks', { params: filters }).then(r => r.data.data),
  getOne:   (id: number) =>
              apiClient.get<{ data: Task }>(`/tasks/${id}`).then(r => r.data.data),
  create:   (input: CreateTaskInput) =>
              apiClient.post<{ data: Task }>('/tasks', input).then(r => r.data.data),
  update:   ({ id, ...data }: Partial<Task> & { id: number }) =>
              apiClient.patch<{ data: Task }>(`/tasks/${id}`, data).then(r => r.data.data),
  complete: (id: number, completed: boolean) =>
              apiClient.patch<{ data: Task }>(`/tasks/${id}/complete`, { completed }).then(r => r.data.data),
  delete:   (id: number) =>
              apiClient.delete(`/tasks/${id}`),
  reorder:  (ids: number[]) =>
              apiClient.patch('/tasks/reorder', { ids }),
};
```

---

## 8. Routing Setup

```tsx
// client/src/App.tsx
import { createBrowserRouter, RouterProvider } from 'react-router-dom';

const router = createBrowserRouter([
  { path: '/auth/login',    element: <LoginPage /> },
  { path: '/auth/register', element: <RegisterPage /> },
  {
    element: <ProtectedRoute><Layout /></ProtectedRoute>,
    children: [
      { index: true,            element: <Navigate to="/inbox" /> },
      { path: '/inbox',         element: <InboxPage /> },
      { path: '/today',         element: <TodayPage /> },
      { path: '/upcoming',      element: <UpcomingPage /> },
      { path: '/completed',     element: <CompletedPage /> },
      { path: '/project/:id',   element: <ProjectViewPage /> },
    ],
  },
]);

export default function App() {
  return <QueryClientProvider client={queryClient}><RouterProvider router={router} /></QueryClientProvider>;
}
```

`ProtectedRoute` checks `authStore.accessToken`. If null, calls `POST /auth/refresh` once (using cookie). If that also fails, redirects to `/auth/login`.

---

## 9. Key TypeScript Types

```typescript
// client/src/types/index.ts

export type Priority  = 'P1' | 'P2' | 'P3' | 'NONE';
export type Recurring = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface User {
  id: number; email: string; name: string; avatarUrl?: string; createdAt: string;
}

export interface Project {
  id: number; name: string; color: string; orderIndex: number; taskCount?: number;
}

export interface Label {
  id: number; name: string; color: string;
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: string;
  priority: Priority;
  dueDate?: string;         // YYYY-MM-DD
  orderIndex: number;
  recurring?: Recurring;
  projectId?: number;
  parentId?: number;
  project?: Project;
  subtasks?: Task[];
  labels?: Label[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  today?:     boolean;
  upcoming?:  boolean;
  completed?: boolean;
  projectId?: number;
  labelId?:   number;
  priority?:  Priority;
  inbox?:     boolean;
}

export type CreateTaskInput = Pick<Task, 'title'> &
  Partial<Pick<Task, 'description' | 'dueDate' | 'priority' | 'projectId' | 'parentId' | 'recurring'>>;

---

## 10. New Components (Phase 1 additions)

### `Navbar` — `components/layout/Navbar.tsx`

**Props:** none (reads from stores)

**State (global):** `uiStore.theme`, `uiStore.sidebarOpen`, `uiStore.sidebarCollapsed`

```tsx
interface NavbarProps {} // no props — connected to stores

export function Navbar() {
  const { theme, setTheme, toggleSidebar } = useUIStore();
  const { user } = useAuthStore();
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="nb-left">
        <button onClick={toggleSidebar} aria-label="Toggle sidebar">
          <MenuIcon />
        </button>
        <Link to="/inbox" className="nb-brand">
          <CheckboxIcon /> <span>TodoApp</span>
        </Link>
      </div>
      <div className="nb-center">
        <span className="nb-view-title">{getViewTitle(location.pathname)}</span>
      </div>
      <div className="nb-right">
        <button onClick={() => uiStore.openSearch()} aria-label="Search (⌘K)">
          <SearchIcon />
        </button>
        <ThemeToggle />
        <UserAvatar user={user} />
      </div>
    </nav>
  );
}
```

---

### `ThemeToggle` — `components/ui/ThemeToggle.tsx`

```tsx
export function ThemeToggle() {
  const { theme, setTheme } = useUIStore();
  const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);

  function toggle() {
    setTheme(isDark ? 'light' : 'dark');
    document.documentElement.setAttribute('data-theme', isDark ? 'light' : 'dark');
    localStorage.setItem('theme', isDark ? 'light' : 'dark');
  }

  return (
    <button onClick={toggle} aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
```

**`uiStore` addition:**
```typescript
theme: 'light' | 'dark' | 'system';
setTheme: (t: 'light' | 'dark' | 'system') => void;
```

---

### `KanbanBoard` — `components/tasks/KanbanBoard.tsx`

**Props:**
```typescript
interface KanbanBoardProps {
  tasks: Task[];
}
```

**Renders:** Three `KanbanColumn` components inside a `DndContext` for drag-and-drop.

```tsx
const COLUMNS: { id: TaskStatus; label: string }[] = [
  { id: 'backlog',     label: 'Backlog' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'done',        label: 'Done' },
];

export function KanbanBoard({ tasks }: KanbanBoardProps) {
  const { updateMutation } = useTasks();
  const sensors = useSensors(useSensor(PointerSensor));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const newStatus = over.id as TaskStatus;
    updateMutation.mutate({ id: Number(active.id), status: newStatus });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="kanban-board">
        {COLUMNS.map(col => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            label={col.label}
            tasks={tasks.filter(t => t.status === col.id)}
          />
        ))}
      </div>
    </DndContext>
  );
}
```

---

### `KanbanColumn` — `components/tasks/KanbanColumn.tsx`

**Props:**
```typescript
interface KanbanColumnProps {
  id: TaskStatus;
  label: string;
  tasks: Task[];
}
```

Uses `useDroppable` from `@dnd-kit/core`. Renders a scrollable list of `KanbanCard` components.

---

### `KanbanCard` — `components/tasks/KanbanCard.tsx`

**Props:**
```typescript
interface KanbanCardProps {
  task: Task;
  onOpen: (id: number) => void;
}
```

Uses `useDraggable` from `@dnd-kit/core`. Renders task title, priority chip, due date, and project label.

---

### `BottomTabBar` — `components/layout/BottomTabBar.tsx`

Visible only on mobile (< 640px via Tailwind `sm:hidden`).

**Tabs:**
```typescript
const TABS = [
  { icon: InboxIcon,   label: 'Inbox',    to: '/inbox' },
  { icon: SunIcon,     label: 'Today',    to: '/today' },
  { icon: FolderIcon,  label: 'Projects', to: '/project/1' },
  { icon: ColumnsIcon, label: 'Board',    action: () => uiStore.setViewMode('kanban') },
  { icon: MenuIcon,    label: 'More',     action: () => uiStore.toggleSidebar() },
];
```

---

### Updated `Layout` — `components/layout/Layout.tsx`

```tsx
export function Layout() {
  const { sidebarOpen, sidebarCollapsed, viewMode } = useUIStore();

  return (
    <div className={cn('app-root', { 'sb-col': sidebarCollapsed, 'sb-open': sidebarOpen })}>
      <Navbar />
      {sidebarOpen && <div className="sb-overlay" onClick={uiStore.closeSidebar} />}
      <Sidebar />
      <main className="main-content">
        <Outlet />
      </main>
      <TaskDetailPanel />
      <ToastContainer />
      <SearchOverlay />
      <BottomTabBar />
    </div>
  );
}
```

---

### Updated `uiStore` — `store/uiStore.ts`

```typescript
interface UIState {
  sidebarOpen:      boolean;   // mobile drawer open
  sidebarCollapsed: boolean;   // desktop icon-only mode
  openTaskId:       number | null;
  searchOpen:       boolean;
  theme:            'light' | 'dark' | 'system';
  viewMode:         'list' | 'kanban';   // NEW

  toggleSidebar:    () => void;
  closeSidebar:     () => void;
  collapseSidebar:  () => void;
  openTask:         (id: number) => void;
  closeTask:        () => void;
  openSearch:       () => void;
  closeSearch:      () => void;
  setTheme:         (t: 'light' | 'dark' | 'system') => void;
  setViewMode:      (m: 'list' | 'kanban') => void;   // NEW
}
```

---

### Updated `Task` type — `types/index.ts`

```typescript
export type TaskStatus = 'backlog' | 'in-progress' | 'done';

export interface Task {
  // ... existing fields ...
  status: TaskStatus;   // NEW — replaces completed boolean for Kanban
}
```

`completed` is derived: `task.completed = task.status === 'done'`
```
