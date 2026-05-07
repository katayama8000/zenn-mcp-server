# zenn-mcp-server

A [Model Context Protocol](https://modelcontextprotocol.io) server that exposes [Zenn](https://zenn.dev) articles to MCP-compatible clients such as Claude Desktop, Claude Code, and any other MCP host.

It wraps Zenn's public JSON endpoints and provides two tools: list/search articles and fetch a single article (including its body).

## Features

- `list_articles` — list articles, optionally filtered by username, topic, ranking, and page.
- `get_article` — fetch a single article by its slug, including the full body.
- Stateless stdio transport, ready to plug into any MCP client.
- Zero authentication required (read-only public API).

## Requirements

- Node.js 18+ (uses the global `fetch` API)
- pnpm (recommended) / npm / yarn

## Install & Build

```bash
pnpm install
pnpm build
```

The compiled entry point is written to `dist/index.js`.

## Run

```bash
pnpm start
# or
node dist/index.js
```

The server speaks JSON-RPC 2.0 over stdio. It is meant to be launched by an MCP client, not used standalone.

## Connect from an MCP client

### Claude Desktop / Claude Code

Add the following to your MCP configuration (e.g. `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS, or `.mcp.json` for Claude Code):

```json
{
  "mcpServers": {
    "zenn": {
      "command": "node",
      "args": ["/absolute/path/to/zenn-mcp-server/dist/index.js"]
    }
  }
}
```

Restart the client and the `list_articles` / `get_article` tools will appear.

### MCP Inspector (interactive debugging)

```bash
npx @modelcontextprotocol/inspector node dist/index.js
```

## Tools

### `list_articles`

List Zenn articles. All parameters are optional; with no arguments it returns the latest articles, page 1.

| Parameter   | Type                                                         | Description                                  |
| ----------- | ------------------------------------------------------------ | -------------------------------------------- |
| `username`  | `string`                                                     | Filter by Zenn username (e.g. `catnose99`).  |
| `topicname` | `string`                                                     | Filter by topic (e.g. `typescript`).         |
| `order`     | `"latest" \| "daily" \| "weekly" \| "monthly" \| "alltime"` | Sort order. Defaults to `latest`.            |
| `page`      | `number` (positive integer)                                  | 1-indexed page number.                       |

Returns the raw JSON payload from `https://zenn.dev/api/articles` as a text content block.

### `get_article`

Fetch a single article including its body.

| Parameter | Type     | Description                                                                                                       |
| --------- | -------- | ----------------------------------------------------------------------------------------------------------------- |
| `slug`    | `string` | Article slug — the trailing segment of the URL. For `https://zenn.dev/catnose99/articles/abcd1234`, use `abcd1234`. |

Returns the raw JSON payload from `https://zenn.dev/api/articles/{slug}` as a text content block.

## Project layout

```
src/
  index.ts               # entry: stdio transport bootstrap
  server.ts              # createServer() — registers all tools
  tools/
    list-articles.ts     # list_articles tool
    get-article.ts       # get_article tool
  zenn/
    client.ts            # fetch wrapper (UA, JSON parsing, errors)
    articles.ts          # typed Zenn API calls
  lib/
    response.ts          # MCP text-content helper
tests/
  zenn/                  # unit tests for the Zenn API client
  server.test.ts         # integration tests via InMemoryTransport
```

## Development

```bash
pnpm dev          # tsc --watch
pnpm test         # run vitest once
pnpm test:watch   # vitest in watch mode
```

### Testing strategy

- **Unit tests** (`tests/zenn/`) mock the global `fetch` and verify URL composition, headers, and error handling.
- **Integration tests** (`tests/server.test.ts`) connect a real MCP `Client` to the server through `InMemoryTransport`, then exercise `tools/list` and `tools/call` end-to-end. This catches Zod validation, MCP error envelopes, and tool wiring without spawning a child process.

## Notes on the Zenn API

This server consumes Zenn's public, undocumented JSON endpoints (`https://zenn.dev/api/...`). They power the website itself and may change without notice. If a request starts failing, inspect the response in your browser's network tab and update `src/zenn/articles.ts` accordingly.

Be considerate: avoid hammering the API with concurrent requests.

## License

ISC
