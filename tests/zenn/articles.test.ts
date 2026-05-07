import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getArticle, listArticles } from "../../src/zenn/articles.js";

function mockJsonResponse(data: unknown) {
  return new Response(JSON.stringify(data), { status: 200 });
}

describe("listArticles", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockJsonResponse({ articles: [] })));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function calledUrl(): string {
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    const [url] = mockFetch.mock.calls[0]!;
    return url as string;
  }

  it("defaults to order=latest when no params given", async () => {
    await listArticles({});
    expect(calledUrl()).toBe("https://zenn.dev/api/articles?order=latest");
  });

  it("includes username when provided", async () => {
    await listArticles({ username: "catnose99" });
    expect(calledUrl()).toBe(
      "https://zenn.dev/api/articles?username=catnose99&order=latest",
    );
  });

  it("includes topicname and respects custom order/page", async () => {
    await listArticles({ topicname: "typescript", order: "weekly", page: 3 });
    const url = new URL(calledUrl());
    expect(url.searchParams.get("topicname")).toBe("typescript");
    expect(url.searchParams.get("order")).toBe("weekly");
    expect(url.searchParams.get("page")).toBe("3");
  });

  it("returns the parsed JSON body", async () => {
    const sample = { articles: [{ id: 1, title: "hi" }], next_page: 2 };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockJsonResponse(sample)));
    await expect(listArticles({})).resolves.toEqual(sample);
  });
});

describe("getArticle", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(mockJsonResponse({ article: {} })));
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls /articles/{slug} and url-encodes special characters", async () => {
    await getArticle("abc/def?weird");
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    const [url] = mockFetch.mock.calls[0]!;
    expect(url).toBe(
      `https://zenn.dev/api/articles/${encodeURIComponent("abc/def?weird")}`,
    );
  });
});
