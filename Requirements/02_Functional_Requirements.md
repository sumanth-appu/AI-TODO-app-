# 02 — Functional Requirements

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. Scope

This document defines all functional requirements for the Todo App — what the system must do. Requirements are organized by feature area and tagged with a phase: **[MVP]**, **[P2]**, or **[P3]**.

---

## 2. User Authentication

### FR-AUTH-01 — Registration `[MVP]`
- A new user can register with a name, email address, and password.
- Email must be unique across the system.
- Password must be at least 8 characters.
- On successful registration, the user is automatically logged in.

### FR-AUTH-02 — Login `[MVP]`
- A registered user can log in with email and password.
- On successful login, a session is established and the user is redirected to their Inbox.
- On failed login, a clear error message is shown (invalid credentials).

### FR-AUTH-03 — Logout `[MVP]`
- A logged-in user can log out from any screen.
- Logout clears the session and redirects to the login page.

### FR-AUTH-04 — Persistent Session `[MVP]`
- A logged-in user who closes and reopens the browser remains logged in (via refresh token).
- Session expires after 7 days of inactivity.

---

## 3. Tasks

### FR-TASK-01 — Create Task `[MVP]`
- A user can create a task with a title (required) and optionally:
  - Description (rich text, max 2000 characters)
  - Due date (date and optional time)
  - Priority (P1 Urgent / P2 High / P3 Medium / No Priority)
  - Project assignment
- A task can be created from:
  - The global "Add Task" button in the sidebar
  - The inline add-task input at the top of any task list
  - Keyboard shortcut `Q`

### FR-TASK-02 — View Tasks `[MVP]`
- All tasks belonging to the logged-in user are displayed in the relevant view.
- Tasks are grouped by: Overdue / Today / Tomorrow / This Week / Later.
- Completed tasks are hidden by default; accessible via "Show completed" toggle.

### FR-TASK-03 — Edit Task `[MVP]`
- A user can edit any field of an existing task inline (click to edit).
- Changes are saved on blur or pressing `Enter`.
- Pressing `Esc` cancels the edit without saving.

### FR-TASK-04 — Delete Task `[MVP]`
- A user can delete a task via the task context menu (three-dot or right-click).
- A confirmation is shown before deleting a task that has subtasks.
- Deletion is permanent; deleted tasks cannot be recovered.

### FR-TASK-05 — Complete Task `[MVP]`
- A user can mark a task as complete by clicking the checkbox.
- The task is visually struck-through and faded immediately (optimistic UI).
- Completing a parent task does NOT auto-complete its subtasks.
- A user can undo completion within 5 seconds via a toast notification.

### FR-TASK-06 — Subtasks `[P2]`
- A user can add one or more subtasks to any task.
- Subtasks have their own title, due date, and priority.
- Subtasks are displayed indented below the parent task, collapsible.
- Maximum nesting depth: 2 levels (task → subtask → subtask).

### FR-TASK-07 — Recurring Tasks `[P3]`
- A user can set a task to recur: daily / weekly / monthly / yearly.
- When a recurring task is completed, a new instance is automatically created with the next due date.
- The recurrence can be removed by editing the task.

---

## 4. Projects

### FR-PROJ-01 — Create Project `[MVP]`
- A user can create a named project with a color label.
- Default color: Indigo (#6366F1).
- A user can have up to 50 projects.

### FR-PROJ-02 — View Project `[MVP]`
- Clicking a project in the sidebar displays all non-completed tasks in that project.
- The project name and task count are shown in the header.

### FR-PROJ-03 — Edit Project `[P2]`
- A user can rename a project or change its color.
- Changes are reflected immediately across the app.

### FR-PROJ-04 — Delete Project `[P2]`
- A user can delete a project from the sidebar context menu.
- Deleting a project also deletes all tasks within it (with a warning).

### FR-PROJ-05 — Reorder Projects `[P3]`
- A user can drag and drop projects in the sidebar to change their order.

---

## 5. Labels

### FR-LABEL-01 — Create Label `[P2]`
- A user can create custom labels with a name and color.

### FR-LABEL-02 — Assign Labels `[P2]`
- A user can assign one or more labels to a task during creation or editing.

### FR-LABEL-03 — Filter by Label `[P2]`
- Clicking a label in the sidebar shows all tasks tagged with that label, across all projects.

### FR-LABEL-04 — Manage Labels `[P2]`
- A user can rename or delete a label from a Labels settings screen.
- Deleting a label removes it from all tasks (tasks are not deleted).

---

## 6. Views

### FR-VIEW-01 — Inbox `[MVP]`
- Shows all tasks that have no project assigned.
- Default landing view after login.

### FR-VIEW-02 — Today `[MVP]`
- Shows all tasks due today, across all projects.
- Also shows overdue tasks (past due date, not completed).
- Overdue tasks are highlighted in red.

### FR-VIEW-03 — Upcoming `[P2]`
- Shows tasks due in the next 7 days, grouped by day.
- Empty days show a placeholder "No tasks" row.

### FR-VIEW-04 — Completed `[P2]`
- Shows all completed tasks grouped by completion date (Today, Yesterday, This Week, etc.).
- Tasks can be un-completed ("mark as incomplete") from this view.

---

## 7. Search

### FR-SEARCH-01 — Global Search `[P2]`
- A search bar accessible via the sidebar header (`Ctrl+K` or `/`).
- Searches across task title and description text.
- Results appear as the user types (debounced, 300ms).
- Results show the task's project name and due date.
- Clicking a result opens the task for editing.

---

## 8. Drag and Drop

### FR-DND-01 — Reorder Tasks `[P3]`
- A user can drag and drop tasks within a list to change their order.
- Order is persisted to the server immediately on drop.

---

## 9. Notifications (Future / Out of Scope for Training)

Due date reminders, push notifications, and email reminders are **out of scope** for this training project but noted as potential extensions.

---

## 10. User Stories Summary

| ID | As a… | I want to… | So that… |
|---|---|---|---|
| US-01 | new user | register with email and password | I can start using the app |
| US-02 | returning user | log in and have my session persist | I don't re-login every time |
| US-03 | user | add a task in under 2 clicks | capturing ideas is frictionless |
| US-04 | user | set a due date and priority on a task | I know what to work on first |
| US-05 | user | see all tasks due today in one view | I can plan my day efficiently |
| US-06 | user | organize tasks into projects | I can separate work from personal |
| US-07 | user | add subtasks | I can break big tasks into steps |
| US-08 | user | tag tasks with labels | I can group related tasks across projects |
| US-09 | user | search all my tasks | I can find anything quickly |
| US-10 | user | use the app in dark mode | it's comfortable to use at night |
