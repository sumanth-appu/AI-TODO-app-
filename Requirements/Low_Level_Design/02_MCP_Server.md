# 02 — MCP Server Design (Low Level Design)

**Project:** Todo App (AI Training by CodeEasyLabs)  
**Date:** June 2026

---

## 1. What is the MCP Server?

The **Todo MCP Server** is a [Model Context Protocol](https://modelcontextprotocol.io) server that exposes the Todo App's functionality as tools for AI assistants (Claude). It enables Claude to:

- Create, read, update, and complete tasks via natural language
- Manage projects and labels
- Query tasks intelligently (e.g. "what's overdue?", "what do I have due this week?")

This server bridges the gap between the user's AI assistant and the Todo App backend — making the app AI-native without modifying the core REST API.

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                         CLAUDE (AI assistant)                        │
│                    (or any MCP-compatible client)                    │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │  MCP Protocol (stdio / SSE)
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                       TODO MCP SERVER                                │
│                   (Node.js + @modelcontextprotocol/sdk)              │
│                                                                      │
│  Tools:                           Resources:                         │
│  ├─ create_task                   ├─ todo://tasks/today              │
│  ├─ list_tasks                    ├─ todo://tasks/overdue            │
│  ├─ update_task                   └─ todo://projects/all            │
│  ├─ complete_task                                                    │
│  ├─ delete_task                   Prompts:                           │
│  ├─ create_project                ├─ daily_review                   │
│  ├─ list_projects                 └─ plan_my_week                   │
│  └─ search_tasks                                                    │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │  HTTP REST calls (Axios)
                                  ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     EXPRESS.JS REST API                              │
│                   (existing backend server)                          │
└─────────────────────────────────┬───────────────────────────────────┘
                                  │  Prisma ORM
                                  ▼
                        ┌─────────────────┐
                        │   PostgreSQL DB  │
                        └─────────────────┘
```

**Design choice:** The MCP server calls the existing REST API (not the DB directly). This:
- Reuses existing auth and validation logic
- Keeps the MCP server thin and focused
- Allows the REST API and MCP server to evolve independently

---

## 3. Tool Definitions

### 3.1 `create_task`

Creates a new task for the authenticated user.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "title":       { "type": "string", "description": "Task title (required)" },
    "description": { "type": "string", "description": "Optional task notes" },
    "due_date":    { "type": "string", "format": "date", "description": "Due date in YYYY-MM-DD format" },
    "priority":    { "type": "string", "enum": ["P1", "P2", "P3", "NONE"], "description": "Task priority" },
    "project_id":  { "type": "number", "description": "Assign to a project by ID" }
  },
  "required": ["title"]
}
```

**Returns:** The created task object as JSON.

**Example Claude prompt → tool call:**
> "Add a task to buy milk tomorrow at P2"
```json
{ "title": "Buy milk", "due_date": "2026-06-28", "priority": "P2" }
```

---

### 3.2 `list_tasks`

Lists tasks with optional filters.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "filter": {
      "type": "string",
      "enum": ["all", "today", "overdue", "upcoming", "completed"],
      "description": "Which tasks to return"
    },
    "project_id": { "type": "number", "description": "Filter by project" },
    "priority":   { "type": "string", "enum": ["P1", "P2", "P3", "NONE"] },
    "limit":      { "type": "number", "default": 20, "maximum": 100 }
  }
}
```

**Returns:** Array of task objects.

**Example:**
> "What do I have due today?"
```json
{ "filter": "today" }
```

---

### 3.3 `update_task`

Updates fields on an existing task.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "task_id":     { "type": "number", "description": "ID of the task to update" },
    "title":       { "type": "string" },
    "description": { "type": "string" },
    "due_date":    { "type": "string", "format": "date" },
    "priority":    { "type": "string", "enum": ["P1", "P2", "P3", "NONE"] },
    "project_id":  { "type": "number" }
  },
  "required": ["task_id"]
}
```

**Returns:** Updated task object.

---

### 3.4 `complete_task`

Marks a task as complete or incomplete.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "task_id":   { "type": "number" },
    "completed": { "type": "boolean", "default": true }
  },
  "required": ["task_id"]
}
```

---

### 3.5 `delete_task`

Permanently deletes a task.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "task_id": { "type": "number" }
  },
  "required": ["task_id"]
}
```

---

### 3.6 `create_project`

Creates a new project (list).

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "name":  { "type": "string" },
    "color": { "type": "string", "description": "Hex color, e.g. #6366F1" }
  },
  "required": ["name"]
}
```

---

### 3.7 `list_projects`

Returns all projects for the user.

**Input Schema:** (no required params)
```json
{ "type": "object", "properties": {} }
```

---

### 3.8 `search_tasks`

Full-text search across task titles and descriptions.

**Input Schema:**
```json
{
  "type": "object",
  "properties": {
    "query": { "type": "string", "description": "Search query" },
    "limit": { "type": "number", "default": 10 }
  },
  "required": ["query"]
}
```

---

## 4. Resources

MCP Resources expose read-only data that Claude can include in context automatically.

| URI | Description | MIME Type |
|---|---|---|
| `todo://tasks/today` | All tasks due today + overdue | `application/json` |
| `todo://tasks/overdue` | Only overdue tasks | `application/json` |
| `todo://tasks/upcoming` | Tasks due in next 7 days | `application/json` |
| `todo://projects/all` | All user projects with task counts | `application/json` |

**Example resource content (`todo://tasks/today`):**
```json
{
  "date": "2026-06-27",
  "overdue": [
    { "id": 1, "title": "Fix login bug", "priority": "P1", "due_date": "2026-06-25", "project": "Work" }
  ],
  "today": [
    { "id": 2, "title": "Write unit tests", "priority": "P2", "due_date": "2026-06-27", "project": "Work" }
  ]
}
```

---

## 5. Prompts

MCP Prompts are pre-written prompt templates that users can invoke via Claude.

### `daily_review`

> "Run my daily review"

**Prompt template:**
```
You are helping the user do their daily task review.

Here are today's tasks:
{{resource: todo://tasks/today}}

Here are upcoming tasks for the week:
{{resource: todo://tasks/upcoming}}

Please:
1. Summarize what's overdue and needs immediate attention
2. List today's priority tasks in order
3. Suggest 3 tasks to focus on right now based on priority and due date
4. Ask if the user wants to reschedule, complete, or add any tasks
```

### `plan_my_week`

> "Help me plan my week"

**Prompt template:**
```
You are helping the user plan their upcoming week.

Current projects:
{{resource: todo://projects/all}}

Upcoming tasks:
{{resource: todo://tasks/upcoming}}

Please:
1. Group tasks by project
2. Identify any days that look overloaded
3. Suggest which tasks could be rescheduled
4. Ask if there are new tasks to add for the week
```

---

## 6. Server Implementation

### 6.1 Project Structure

```
server/
└── src/
    └── mcp/
        ├── index.ts              # MCP server entry point
        ├── tools/
        │   ├── tasks.tools.ts    # create_task, list_tasks, update_task, complete_task, delete_task
        │   ├── projects.tools.ts # create_project, list_projects
        │   └── search.tools.ts   # search_tasks
        ├── resources/
        │   └── tasks.resources.ts
        ├── prompts/
        │   └── daily.prompts.ts
        └── api-client.ts         # Axios client → REST API
```

### 6.2 MCP Server Entry Point

```typescript
// server/src/mcp/index.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTaskTools } from "./tools/tasks.tools.js";
import { registerProjectTools } from "./tools/projects.tools.js";
import { registerTaskResources } from "./resources/tasks.resources.js";
import { registerPrompts } from "./prompts/daily.prompts.js";

const server = new McpServer({
  name: "todo-app",
  version: "1.0.0",
});

registerTaskTools(server);
registerProjectTools(server);
registerTaskResources(server);
registerPrompts(server);

const transport = new StdioServerTransport();
await server.connect(transport);
```

### 6.3 Example Tool Implementation

```typescript
// server/src/mcp/tools/tasks.tools.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { apiClient } from "../api-client.js";

export function registerTaskTools(server: McpServer) {

  server.tool(
    "create_task",
    "Create a new task",
    {
      title:       z.string().min(1).describe("Task title"),
      description: z.string().optional().describe("Optional notes"),
      due_date:    z.string().optional().describe("Due date YYYY-MM-DD"),
      priority:    z.enum(["P1","P2","P3","NONE"]).optional().default("NONE"),
      project_id:  z.number().optional(),
    },
    async (args) => {
      const { data } = await apiClient.post("/tasks", {
        title: args.title,
        description: args.description,
        dueDate: args.due_date,
        priority: args.priority,
        projectId: args.project_id,
      });
      return {
        content: [{ type: "text", text: JSON.stringify(data.data, null, 2) }],
      };
    }
  );

  server.tool(
    "list_tasks",
    "List tasks with optional filters",
    {
      filter:     z.enum(["all","today","overdue","upcoming","completed"]).optional().default("all"),
      project_id: z.number().optional(),
      priority:   z.enum(["P1","P2","P3","NONE"]).optional(),
      limit:      z.number().max(100).optional().default(20),
    },
    async (args) => {
      const params: Record<string, unknown> = { limit: args.limit };
      if (args.filter && args.filter !== "all") params[args.filter] = true;
      if (args.project_id) params.projectId = args.project_id;
      if (args.priority) params.priority = args.priority;

      const { data } = await apiClient.get("/tasks", { params });
      return {
        content: [{ type: "text", text: JSON.stringify(data.data, null, 2) }],
      };
    }
  );

  server.tool(
    "complete_task",
    "Mark a task as complete or incomplete",
    {
      task_id:   z.number(),
      completed: z.boolean().default(true),
    },
    async (args) => {
      const { data } = await apiClient.patch(`/tasks/${args.task_id}/complete`, {
        completed: args.completed,
      });
      return {
        content: [{ type: "text", text: JSON.stringify(data.data, null, 2) }],
      };
    }
  );
}
```

### 6.4 API Client (MCP → REST)

```typescript
// server/src/mcp/api-client.ts
import axios from "axios";

const API_BASE = process.env.TODO_API_BASE ?? "http://localhost:3001/api";
const API_TOKEN = process.env.TODO_API_TOKEN!;  // Service token or user token

export const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    Authorization: `Bearer ${API_TOKEN}`,
    "Content-Type": "application/json",
  },
});
```

---

## 7. Claude Desktop Config

To use this MCP server with Claude Desktop, add to `~/.config/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "todo-app": {
      "command": "node",
      "args": ["path/to/todo-app/server/dist/mcp/index.js"],
      "env": {
        "TODO_API_BASE": "http://localhost:3001/api",
        "TODO_API_TOKEN": "<your-jwt-token>"
      }
    }
  }
}
```

---

## 8. Example Claude Interactions

| User says | Tools called |
|---|---|
| "What do I have due today?" | `list_tasks({ filter: "today" })` |
| "Add a task: call dentist Thursday P2" | `create_task({ title: "Call dentist", due_date: "2026-07-02", priority: "P2" })` |
| "Mark the fix login bug task as done" | `search_tasks({ query: "fix login bug" })` → `complete_task({ task_id: 1 })` |
| "Create a project called Side Projects" | `create_project({ name: "Side Projects" })` |
| "What's overdue?" | `list_tasks({ filter: "overdue" })` |
| "Move the deploy task to next Monday" | `search_tasks(…)` → `update_task({ task_id: …, due_date: "2026-06-30" })` |
