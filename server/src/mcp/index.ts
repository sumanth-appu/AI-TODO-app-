import 'dotenv/config';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerTools } from './tools.js';
import { registerResources } from './resources.js';
import { registerPrompts } from './prompts.js';

export const server = new McpServer({
  name: 'todo-app',
  version: '1.0.0',
});

registerTools(server);
registerResources(server);
registerPrompts(server);

export async function startMcpServer(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write('MCP todo-app server running on stdio\n');
}

startMcpServer().catch(err => {
  process.stderr.write(`MCP server error: ${String(err)}\n`);
  process.exit(1);
});
