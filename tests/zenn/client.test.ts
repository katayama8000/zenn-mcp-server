import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchJson } from "../../src/zenn/client.js";

describe("fetchJson", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns parsed JSON on 2xx response", async () => {
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true, n: 1 }), { status: 200 }),
    );

    const data = await fetchJson("https://example.com/x");
    expect(data).toEqual({ ok: true, n: 1 });
  });

  it("sends User-Agent and Accept headers", async () => {
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValueOnce(
      new Response("{}", { status: 200 }),
    );

    await fetchJson("https://example.com/x");

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const [, init] = mockFetch.mock.calls[0]!;
    expect(init.headers).toMatchObject({
      "User-Agent": expect.stringContaining("zenn-mcp-server"),
      Accept: "application/json",
    });
  });

  it("throws with status info on non-2xx response", async () => {
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValueOnce(
      new Response("not found", { status: 404, statusText: "Not Found" }),
    );

    await expect(fetchJson("https://example.com/missing")).rejects.toThrow(
      /Zenn API 404 Not Found.*missing/,
    );
  });

  it("includes response body excerpt in error message", async () => {
    const mockFetch = globalThis.fetch as ReturnType<typeof vi.fn>;
    mockFetch.mockResolvedValueOnce(
      new Response("rate limited", { status: 429, statusText: "Too Many Requests" }),
    );

    await expect(fetchJson("https://example.com/x")).rejects.toThrow(
      /rate limited/,
    );
  });
});
