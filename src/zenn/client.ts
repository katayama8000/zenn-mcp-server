export const ZENN_API_BASE = "https://zenn.dev/api";
const USER_AGENT = "zenn-mcp-server/1.0.0";

export async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(
      `Zenn API ${res.status} ${res.statusText} for ${url}${body ? `: ${body.slice(0, 200)}` : ""}`,
    );
  }
  return res.json();
}
