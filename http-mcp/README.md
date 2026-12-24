# @oakzhong/http-mcp

通过 Streamable HTTP（URL 方式）接入的入门 MCP server，工具与 [hello-mcp](../hello-mcp) 一致：`hello`、`text_stats`。

## 启动

```bash
npm run build
npm start          # 或 npm run dev
```

默认监听 `http://127.0.0.1:3000/mcp`。可用环境变量：

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `PORT` | `3000` | 监听端口 |
| `HOST` | `127.0.0.1` | 监听地址；上公网时配合 HTTPS 反向代理使用 |
| `MCP_PATH` | `/mcp` | MCP 端点路径 |
| `MCP_TOKEN` | 空 | 设置后要求 `Authorization: Bearer <MCP_TOKEN>` |

## 客户端配置

DSH「连接器 → 添加 MCP 服务器」：

- 名称：`http-hello`
- 连接方式：URL
- URL：`http://127.0.0.1:3000/mcp`
- 认证：无（若设置了 `MCP_TOKEN`，选 Bearer 令牌并填入同一值）

通用配置：

```json
{
  "mcpServers": {
    "http-hello": {
      "type": "http",
      "url": "http://127.0.0.1:3000/mcp"
    }
  }
}
```

## 工具

| 工具 | 入参 | 输出 |
| --- | --- | --- |
| `hello` | `{ name?: string }` | `Hello, <name>!` |
| `text_stats` | `{ text: string }` | `chars` / `words` / `lines`（文本 + `structuredContent`） |

## 实现要点

- 使用 `StreamableHTTPServerTransport` 的无状态模式（`sessionIdGenerator: undefined`），每个 HTTP 请求创建新的 `McpServer` 与 transport。
- 端点只接受 `POST`（JSON-RPC）；`Accept` / `Content-Type` 与 Host 防 DNS rebinding 校验由 SDK 处理。
- 上公网请使用 HTTPS + Bearer 令牌或 OAuth，不要直接把裸 HTTP 暴露到公网。

## 测试

```bash
npm test    # 构建并运行 vitest（真实 HTTP + 官方 Client 的端到端测试）
```
