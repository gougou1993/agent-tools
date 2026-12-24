# @gougou1993/hello-mcp

一个用 `npx` 启动的入门 MCP server（stdio 传输），用于验证 MCP 客户端接入并演示工具定义、参数校验与结构化输出。

## 直接使用

```bash
npx -y @gougou1993/hello-mcp
```

服务端通过 stdin/stdout 说话，直接运行会安静等待 JSON-RPC 消息，属正常行为。

## 工具

| 工具 | 入参 | 输出 | 说明 |
| --- | --- | --- | --- |
| `hello` | `{ name?: string }` | 文本 `Hello, <name>!` | 未传 `name` 时问候 `world` |
| `text_stats` | `{ text: string }` | `chars` / `words` / `lines` | 统计字符数、词数和行数，同时返回文本与 `structuredContent` |

`lines` 的计算规则：空文本为 0，否则去掉末尾一个换行后按 `\n` 分段计数。

## 客户端配置

通用 stdio MCP 配置（Claude Desktop / Cursor 等）：

```json
{
  "mcpServers": {
    "hello": {
      "command": "npx",
      "args": ["-y", "@gougou1993/hello-mcp"]
    }
  }
}
```

DSH 的配置式 bundle 片段：

```yaml
- insert:
    - id: hello-mcp
      name: '@deepseek-ai/dsh-mcp-client'
      config:
        serverName: hello
        transport: stdio
        command: npx
        args: ['-y', '@gougou1993/hello-mcp']
        failOnStartupError: true
```

接入后工具名为 `mcp__hello__hello` 和 `mcp__hello__text_stats`。

## 本地开发

在仓库根目录：

```bash
npm install
npm test          # 构建 dist 并运行 vitest
npm run build     # 仅构建
```

或在本目录运行 `npm run dev` 启动 stdio 服务。发布前可用 `npx -y ./hello-mcp` 验证本地 npx 启动路径，发布用 `npm publish --access public`。

注意：stdio 协议的 stdout 只用于 JSON-RPC，日志必须写 stderr（`console.error`）。
