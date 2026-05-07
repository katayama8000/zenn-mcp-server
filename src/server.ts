import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { registerGetArticleTool } from "./tools/get-article.js";
import { registerListArticlesTool } from "./tools/list-articles.js";

export function createServer(): McpServer {
  const server = new McpServer({
    name: "zenn-mcp-server",
    version: "1.0.0",
  });

  registerListArticlesTool(server);
  registerGetArticleTool(server);

  return server;
}
