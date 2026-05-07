import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { asTextResult } from "../lib/response.js";
import { getArticle } from "../zenn/articles.js";

export function registerGetArticleTool(server: McpServer): void {
  server.registerTool(
    "get_article",
    {
      title: "Get Zenn article detail",
      description:
        "Zennの記事詳細(本文HTML/Markdown含む)を取得する。slugは記事URL末尾の識別子。" +
        "例: https://zenn.dev/catnose99/articles/abcd1234 の場合 slug=abcd1234",
      inputSchema: {
        slug: z
          .string()
          .min(1)
          .describe("記事のslug (URL末尾の識別子)"),
      },
    },
    async ({ slug }) => asTextResult(await getArticle(slug)),
  );
}
