/**
 * MCP Server spec tests — Phase N (not yet built).
 *
 * The MCP server at server/src/mcp/index.ts does not exist yet.
 * These tests document the expected contract so the implementation
 * can be verified against them once Phase N is complete.
 *
 * Run: npm test -- mcp
 * Expected result today: all 'it.todo' entries are skipped.
 *
 * Reference spec: DESIGN_ALIGNMENT_PLAN.md § MCP Server
 * SDK: @modelcontextprotocol/sdk (already installed)
 */

describe('MCP Server contract (Phase N — not yet built)', () => {

  // ── Transport ──────────────────────────────────────────────────────────────

  describe('Transport', () => {
    it.todo('exports a startMcpServer() function from server/src/mcp/index.ts');
    it.todo('stdio transport: starts without error when DATABASE_URL is set');
    it.todo('closes cleanly on SIGTERM without leaking Prisma connections');
  });

  // ── Authentication ─────────────────────────────────────────────────────────

  describe('Authentication', () => {
    it.todo('requires a valid JWT in the MCP session context before any tool call');
    it.todo('returns a structured "UNAUTHORIZED" error for unauthenticated calls');
    it.todo('scopes all data access to the authenticated userId');
  });

  // ── Tool: list_tasks ───────────────────────────────────────────────────────

  describe('Tool: list_tasks', () => {
    it.todo('returns all tasks for the authenticated user');
    it.todo('accepts optional filter: today (boolean)');
    it.todo('accepts optional filter: upcoming (boolean)');
    it.todo('accepts optional filter: projectId (number)');
    it.todo('accepts optional filter: completed (boolean)');
    it.todo('accepts optional filter: q (string, searches title + description)');
    it.todo('returns tasks with project, labels and subtasks nested');
    it.todo('returns an empty list when user has no tasks (not an error)');
  });

  // ── Tool: create_task ─────────────────────────────────────────────────────

  describe('Tool: create_task', () => {
    it.todo('creates a task with only a title');
    it.todo('creates a task with all optional fields (priority, status, projectId, dueDate, labelIds)');
    it.todo('returns the full task object including nested relations');
    it.todo('returns a structured error when title is empty');
    it.todo('returns a structured error when projectId does not belong to the user');
  });

  // ── Tool: update_task ─────────────────────────────────────────────────────

  describe('Tool: update_task', () => {
    it.todo('updates individual fields without clobbering others');
    it.todo('marking completed=true sets completedAt and status=DONE');
    it.todo('marking completed=false clears completedAt and sets status=BACKLOG');
    it.todo('updating labels replaces the set (not appends)');
    it.todo('returns TASK_NOT_FOUND when id does not exist');
    it.todo('returns FORBIDDEN when task belongs to a different user');
  });

  // ── Tool: delete_task ─────────────────────────────────────────────────────

  describe('Tool: delete_task', () => {
    it.todo('deletes a task and all its subtasks');
    it.todo('returns TASK_NOT_FOUND for unknown id');
    it.todo('returns FORBIDDEN when task belongs to a different user');
  });

  // ── Tool: list_projects ────────────────────────────────────────────────────

  describe('Tool: list_projects', () => {
    it.todo('returns all projects for the authenticated user ordered by orderIndex');
    it.todo('includes _count.tasks (incomplete tasks only)');
  });

  // ── Tool: create_project ──────────────────────────────────────────────────

  describe('Tool: create_project', () => {
    it.todo('creates a project with name and color');
    it.todo('returns LIMIT_REACHED when user already has 50 projects');
    it.todo('returns VALIDATION_ERROR for invalid hex color');
  });

  // ── Tool: list_labels ─────────────────────────────────────────────────────

  describe('Tool: list_labels', () => {
    it.todo('returns all labels for the authenticated user ordered by name');
  });

  // ── Resource: task://{id} ─────────────────────────────────────────────────

  describe('Resource: task://{id}', () => {
    it.todo('reads a single task by id when the user owns it');
    it.todo('returns an error for unknown task id');
  });

  // ── Resource: project://{id} ──────────────────────────────────────────────

  describe('Resource: project://{id}', () => {
    it.todo('reads a single project with its tasks');
    it.todo('returns an error for unknown project id');
  });

  // ── Prompt templates ───────────────────────────────────────────────────────

  describe('Prompt templates', () => {
    it.todo('summarize_today returns a Markdown summary of today\'s tasks');
    it.todo('weekly_review returns this week\'s completed and upcoming tasks');
  });

});
