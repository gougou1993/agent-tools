import { createServer, type Server } from 'node:http';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createMcpServer } from './server.js';

export type HttpServerOptions = {
  token?: string;
  path?: string;
};

export function createHttpServer(options: HttpServerOptions = {}): Server {
  const path = options.path ?? '/mcp';
  const token = options.token;

  return createServer(async (req, res) => {
    if (req.url !== path) {
      res.writeHead(404).end();
      return;
    }
    if (token && req.headers.authorization !== `Bearer ${token}`) {
      res
        .writeHead(401, { 'Content-Type': 'application/json' })
        .end(JSON.stringify({ error: 'Unauthorized' }));
      return;
    }

    // Stateless mode: a fresh McpServer and transport per HTTP request.
    const mcp = createMcpServer();
    const transport = new StreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    res.on('close', () => void transport.close());

    try {
      await mcp.connect(transport);
      await transport.handleRequest(req, res);
    } catch (error) {
      console.error('MCP HTTP request failed:', error);
      if (!res.headersSent) res.writeHead(500).end();
    }
  });
}
