export type Priority   = 'P1' | 'P2' | 'P3' | 'NONE';
export type Recurring  = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
export type TaskStatus = 'BACKLOG' | 'IN_PROGRESS' | 'DONE';
export type Theme      = 'dark' | 'light';
export type ViewMode   = 'list' | 'kanban';

export interface User {
  id:        number;
  name:      string;
  email:     string;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Project {
  id:         number;
  name:       string;
  color:      string;
  orderIndex: number;
  _count?:    { tasks: number };
}

export interface Label {
  id:     number;
  name:   string;
  color:  string;
  _count?: { tasks: number };
}

export interface Task {
  id:          number;
  title:       string;
  description: string | null;
  completed:   boolean;
  completedAt: string | null;
  priority:    Priority;
  status:      TaskStatus;
  dueDate:     string | null;
  orderIndex:  number;
  recurring:   Recurring | null;
  projectId:   number | null;
  parentId:    number | null;
  project:     Pick<Project, 'id' | 'name' | 'color'> | null;
  labels:      Pick<Label, 'id' | 'name' | 'color'>[];
  subtasks:    SubTask[];
  _count?:     { subtasks: number };
  createdAt:   string;
  updatedAt:   string;
}

export interface SubTask {
  id:        number;
  title:     string;
  completed: boolean;
  priority:  Priority;
  status:    TaskStatus;
  dueDate:   string | null;
}

export interface CreateTaskInput {
  title:       string;
  description?: string;
  dueDate?:    string | null;
  priority?:   Priority;
  status?:     TaskStatus;
  projectId?:  number | null;
  parentId?:   number | null;
  labelIds?:   number[];
  recurring?:  Recurring | null;
}

export interface TaskFilters {
  today?:     boolean;
  upcoming?:  boolean;
  completed?: boolean;
  projectId?: number;
  labelId?:   number;
  priority?:  Priority;
  q?:         string;
}

export interface AuthResponse {
  user:        User;
  accessToken: string;
}
