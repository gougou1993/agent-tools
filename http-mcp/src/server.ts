import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { helloText, textStats } from './tools.js';

export function createMcpServer(): McpServer {
  const server = new McpServer({ name: 'agent-tools-http', version: '0.1.0' });

  server.registerTool(
    'hello',
    {
      title: 'Hello',
      description: 'Greet someone and confirm the MCP server is reachable',
      inputSchema: { name: z.string().optional() },
    },
    async ({ name }) => ({
      content: [{ type: 'text', text: helloText(name) }],
    }),
  );

  server.registerTool(
    'text_stats',
    {
      title: 'Text Stats',
      description: 'Count characters, words and lines in a piece of text',
      inputSchema: { text: z.string() },
      outputSchema: { chars: z.number(), words: z.number(), lines: z.number() },
    },
    async ({ text }) => {
      const stats = textStats(text);
      return {
        content: [
          {
            type: 'text',
            text: `chars=${stats.chars} words=${stats.words} lines=${stats.lines}`,
          },
        ],
        structuredContent: stats,
      };
    },
  );

  return server;
}
