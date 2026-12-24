#!/usr/bin/env node
import { createHttpServer } from './http.js';

const port = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '127.0.0.1';
const path = process.env.MCP_PATH ?? '/mcp';
const token = process.env.MCP_TOKEN || undefined;

const server = createHttpServer({ token, path });
server.listen(port, host, () => {
  console.error(`MCP HTTP server listening on http://${host}:${port}${path}`);
});
