import { ZENN_API_BASE, fetchJson } from "./client.js";

export type ArticleOrder = "latest" | "daily" | "weekly" | "monthly" | "alltime";

export interface ListArticlesParams {
  username?: string | undefined;
  topicname?: string | undefined;
  order?: ArticleOrder | undefined;
  page?: number | undefined;
}

export function listArticles(params: ListArticlesParams): Promise<unknown> {
  const query = new URLSearchParams();
  if (params.username) query.set("username", params.username);
  if (params.topicname) query.set("topicname", params.topicname);
  query.set("order", params.order ?? "latest");
  if (params.page) query.set("page", String(params.page));
  return fetchJson(`${ZENN_API_BASE}/articles?${query.toString()}`);
}

export function getArticle(slug: string): Promise<unknown> {
  return fetchJson(`${ZENN_API_BASE}/articles/${encodeURIComponent(slug)}`);
}
