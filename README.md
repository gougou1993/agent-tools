# agent-tools

MCP 工具集合。每个工具是一个独立子目录、独立 npm 包，通过 `npx` 以 stdio 方式启动。

## 目录约定

```
agent-tools/
├── package.json          # private workspaces 根配置，只用于批量构建/测试
└── <name>-mcp/           # 每个 tool 一个子目录，独立发包
    ├── package.json      # name / bin / files: ["dist"]
    ├── src/
    ├── test/
    └── README.md
```

## 工具索引

| 目录 | npm 包名 | 启动命令 | 说明 |
| --- | --- | --- | --- |
| [hello-mcp](./hello-mcp) | `@oakzhong/hello-mcp` | `npx -y @oakzhong/hello-mcp` | stdio 入门示例：`hello` 与 `text_stats` |
| [http-mcp](./http-mcp) | `@oakzhong/http-mcp` | `node http-mcp/dist/index.js` | URL（Streamable HTTP）方式，默认 `http://127.0.0.1:3000/mcp` |

## 开发与验证

```bash
npm install
npm test          # 构建并运行所有工具包的测试
npm run build     # 只构建所有工具包
```

## 新增一个工具

1. 新建 `<name>-mcp/` 子目录，按 [hello-mcp](./hello-mcp) 配置 `package.json`、`tsconfig.json`、`src/`、`test/`、`README.md`。
2. 包名用 `@oakzhong/<name>-mcp`，`bin` 指向 `dist/index.js`，`files` 仅含 `dist`。
3. 在根 `README.md` 的索引中补一行。
4. 从根目录 `npm test` 验证，再在子目录 `npm publish --access public`。
