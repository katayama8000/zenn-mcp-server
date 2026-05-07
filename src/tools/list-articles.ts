import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { asTextResult } from "../lib/response.js";
import { listArticles } from "../zenn/articles.js";

export function registerListArticlesTool(server: McpServer): void {
  server.registerTool(
    "list_articles",
    {
      title: "List Zenn articles",
      description:
        "Zennの記事一覧を取得する。username / topicname / order / page で絞り込み可能。" +
        "いずれの引数も省略すると最新記事の先頭ページを返す。",
      inputSchema: {
        username: z
          .string()
          .min(1)
          .optional()
          .describe("Zennのユーザー名で絞り込み (例: catnose99)"),
        topicname: z
          .string()
          .min(1)
          .optional()
          .describe("トピック名で絞り込み (例: typescript, react)"),
        order: z
          .enum(["latest", "daily", "weekly", "monthly", "alltime"])
          .optional()
          .describe("並び順。省略時は latest"),
        page: z
          .number()
          .int()
          .positive()
          .optional()
          .describe("ページ番号 (1始まり)"),
      },
    },
    async (args) => asTextResult(await listArticles(args)),
  );
}
