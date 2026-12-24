import type { Server } from 'node:http';
import { afterEach, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createHttpServer } from '../src/http.js';

const servers: Server[] = [];
const clients: Client[] = [];

async function start(options?: { token?: string }): Promise<URL> {
  const server = createHttpServer(options);
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('unexpected address');
  return new URL(`http://127.0.0.1:${address.port}/mcp`);
}

async function connect(url: URL, token?: string): Promise<Client> {
  const transport = new StreamableHTTPClientTransport(
    url,
    token
      ? { requestInit: { headers: { Authorization: `Bearer ${token}` } } }
      : undefined,
  );
  const client = new Client({ name: 'test-client', version: '1.0.0' });
  await client.connect(transport);
  clients.push(client);
  return client;
}

function textOf(result: Awaited<ReturnType<Client['callTool']>>): string {
  return result.content
    .filter((item) => item.type === 'text')
    .map((item) => item.text)
    .join('');
}

afterEach(async () => {
  await Promise.all(clients.splice(0).map((client) => client.close()));
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.closeAllConnections();
          server.close(() => resolve());
        }),
    ),
  );
});

describe('http-mcp over Streamable HTTP', () => {
  it('lists hello and text_stats', async () => {
    const client = await connect(await start());
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual(['hello', 'text_stats']);
  });

  it('greets with the given name', async () => {
    const client = await connect(await start());
    const result = await client.callTool({ name: 'hello', arguments: { name: 'HTTP' } });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toBe('Hello, HTTP!');
  });

  it('greets the world when name is omitted', async () => {
    const client = await connect(await start());
    const result = await client.callTool({ name: 'hello', arguments: {} });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toBe('Hello, world!');
  });

  it('counts characters, words and lines', async () => {
    const client = await connect(await start());
    const result = await client.callTool({
      name: 'text_stats',
      arguments: { text: 'one two\nthree\n' },
    });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ chars: 14, words: 3, lines: 2 });
    expect(textOf(result)).toContain('14');
  });

  it('rejects missing text for text_stats', async () => {
    const client = await connect(await start());
    const result = await client.callTool({ name: 'text_stats', arguments: {} });
    expect(result.isError).toBe(true);
  });

  it('requires the configured bearer token', async () => {
    const url = await start({ token: 'secret-token' });
    await expect(connect(url)).rejects.toThrow();
    const client = await connect(url, 'secret-token');
    const result = await client.callTool({ name: 'hello', arguments: {} });
    expect(textOf(result)).toBe('Hello, world!');
  });
});
