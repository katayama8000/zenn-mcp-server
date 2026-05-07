import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createServer } from "../src/server.js";

interface TextContentBlock {
  type: "text";
  text: string;
}

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), { status: 200 });
}

async function connectClient(): Promise<Client> {
  const server = createServer();
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: "test-client", version: "1.0.0" });
  await Promise.all([
    server.connect(serverTransport),
    client.connect(clientTransport),
  ]);
  return client;
}

function firstTextBlock(content: unknown): string {
  const blocks = content as TextContentBlock[];
  expect(Array.isArray(blocks)).toBe(true);
  expect(blocks[0]?.type).toBe("text");
  return blocks[0]!.text;
}

describe("MCP server (in-memory transport)", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("exposes list_articles and get_article tools", async () => {
    const client = await connectClient();
    const { tools } = await client.listTools();
    const names = tools.map((t) => t.name).sort();
    expect(names).toEqual(["get_article", "list_articles"]);
  });

  it("calls list_articles end-to-end with mocked fetch", async () => {
    const sample = { articles: [{ id: 1, title: "テスト記事" }], next_page: 2 };
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      jsonResponse(sample),
    );

    const client = await connectClient();
    const result = await client.callTool({
      name: "list_articles",
      arguments: { username: "foo", order: "latest" },
    });

    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    const [url] = mockFetch.mock.calls[0]!;
    expect(url).toContain("username=foo");
    expect(url).toContain("order=latest");

    const text = firstTextBlock(result.content);
    expect(JSON.parse(text)).toEqual(sample);
  });

  it("calls get_article end-to-end with mocked fetch", async () => {
    const sample = { article: { id: 99, slug: "abcd1234", title: "詳細" } };
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      jsonResponse(sample),
    );

    const client = await connectClient();
    const result = await client.callTool({
      name: "get_article",
      arguments: { slug: "abcd1234" },
    });

    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    const [url] = mockFetch.mock.calls[0]!;
    expect(url).toBe("https://zenn.dev/api/articles/abcd1234");

    const text = firstTextBlock(result.content);
    expect(JSON.parse(text)).toEqual(sample);
  });

  it("returns a validation error when get_article is called without a slug", async () => {
    const client = await connectClient();
    const result = await client.callTool({
      name: "get_article",
      arguments: {},
    });
    expect(result.isError).toBe(true);
    const text = firstTextBlock(result.content);
    expect(text).toMatch(/Input validation error/);
    expect(text).toMatch(/slug/);
  });

  it("returns an error result when upstream Zenn API fails", async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      new Response("boom", { status: 500, statusText: "Internal Server Error" }),
    );

    const client = await connectClient();
    const result = await client.callTool({
      name: "list_articles",
      arguments: {},
    });

    expect(result.isError).toBe(true);
    const text = firstTextBlock(result.content);
    expect(text).toMatch(/Zenn API 500/);
  });
});
