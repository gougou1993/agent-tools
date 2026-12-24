import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const entry = fileURLToPath(new URL('../dist/index.js', import.meta.url));

type JsonRpcResponse = {
  id: number;
  result?: any;
  error?: any;
};

function startServer() {
  const child = spawn(process.execPath, [entry], {
    stdio: ['pipe', 'pipe', 'pipe'],
  });
  let stdout = '';
  let stderr = '';
  const buffered = new Map<number, JsonRpcResponse>();
  const waiters = new Map<number, (value: JsonRpcResponse) => void>();

  child.stdout.on('data', (chunk: Buffer) => {
    stdout += chunk.toString();
    let index: number;
    while ((index = stdout.indexOf('\n')) !== -1) {
      const line = stdout.slice(0, index).trim();
      stdout = stdout.slice(index + 1);
      if (!line) continue;
      const message = JSON.parse(line) as JsonRpcResponse;
      if (typeof message.id !== 'number') continue;
      const waiter = waiters.get(message.id);
      if (waiter) {
        waiters.delete(message.id);
        waiter(message);
      } else {
        buffered.set(message.id, message);
      }
    }
  });
  child.stderr.on('data', (chunk: Buffer) => {
    stderr += chunk.toString();
  });

  return {
    send(message: unknown) {
      child.stdin.write(`${JSON.stringify(message)}\n`);
    },
    response(id: number, timeoutMs = 5000): Promise<JsonRpcResponse> {
      const ready = buffered.get(id);
      if (ready) {
        buffered.delete(id);
        return Promise.resolve(ready);
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(
          () => reject(new Error(`timeout waiting for response ${id}; stderr=${stderr}`)),
          timeoutMs,
        );
        waiters.set(id, (value) => {
          clearTimeout(timer);
          resolve(value);
        });
      });
    },
    getStderr() {
      return stderr;
    },
    close(): Promise<void> {
      return new Promise((resolve) => {
        if (child.exitCode !== null) {
          resolve();
          return;
        }
        child.once('exit', () => resolve());
        child.stdin.end();
      });
    },
  };
}

describe('hello-mcp stdio entry', () => {
  it('answers initialize, tools/list and tools/call over stdio without stderr noise', async () => {
    const server = startServer();
    try {
      server.send({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'stdio-test', version: '1.0.0' },
        },
      });
      const init = await server.response(1);
      expect(init.result.serverInfo.name).toBe('agent-tools');

      server.send({ jsonrpc: '2.0', method: 'notifications/initialized' });
      server.send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
      const list = await server.response(2);
      expect(list.result.tools.map((tool: { name: string }) => tool.name)).toEqual([
        'hello',
        'text_stats',
      ]);

      server.send({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'hello', arguments: { name: 'stdio' } },
      });
      const call = await server.response(3);
      expect(call.result.content[0].text).toBe('Hello, stdio!');
      expect(server.getStderr()).toBe('');
    } finally {
      await server.close();
    }
  });
});
