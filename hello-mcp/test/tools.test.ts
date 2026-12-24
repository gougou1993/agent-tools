import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../src/server.js';

async function connectClient(): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test-client', version: '1.0.0' });
  await Promise.all([
    client.connect(clientTransport),
    createServer().connect(serverTransport),
  ]);
  return client;
}

function textOf(result: Awaited<ReturnType<Client['callTool']>>): string {
  return result.content
    .filter((item) => item.type === 'text')
    .map((item) => item.text)
    .join('');
}

describe('hello-mcp tools', () => {
  it('lists hello and text_stats', async () => {
    const client = await connectClient();
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual(['hello', 'text_stats']);
  });

  it('greets with the given name', async () => {
    const client = await connectClient();
    const result = await client.callTool({ name: 'hello', arguments: { name: 'Ada' } });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toBe('Hello, Ada!');
  });

  it('greets the world when name is omitted', async () => {
    const client = await connectClient();
    const result = await client.callTool({ name: 'hello', arguments: {} });
    expect(result.isError).toBeFalsy();
    expect(textOf(result)).toBe('Hello, world!');
  });

  it('counts characters, words and lines', async () => {
    const client = await connectClient();
    const result = await client.callTool({
      name: 'text_stats',
      arguments: { text: 'one two\nthree\n' },
    });
    expect(result.isError).toBeFalsy();
    expect(result.structuredContent).toEqual({ chars: 14, words: 3, lines: 2 });
    expect(textOf(result)).toContain('14');
  });

  it('rejects missing text for text_stats', async () => {
    const client = await connectClient();
    const result = await client.callTool({ name: 'text_stats', arguments: {} });
    expect(result.isError).toBe(true);
  });
});
