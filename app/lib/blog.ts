import { cache } from "react";
import { API_URL } from "./api-url";

export type BlogCard = {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  coverImage: string | null;
  publishedAt: string | null;
};

export type BlogPage = { items: BlogCard[]; page: number; totalPages: number };

export type BlogDownload = { name: string; url: string; size: number };

export type BlogPostDetail = BlogCard & { content: string; updatedAt: string; downloads: BlogDownload[] };

export const fileSize = (bytes: number) =>
  bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

/** One page of published posts; null when the API can't be reached. */
export async function fetchBlogPosts(page = 1, q?: string): Promise<BlogPage | null> {
  try {
    const params = new URLSearchParams({ page: String(page) });
    if (q) params.set("q", q);
    const res = await fetch(`${API_URL}/catalog/blog?${params}`, { cache: "no-store" });
    return res.ok ? ((await res.json()) as BlogPage) : null;
  } catch {
    return null;
  }
}

/** A published post, "missing" when there is none with that address, null when the API is unreachable. */
export const fetchBlogPost = cache(async (slug: string): Promise<BlogPostDetail | "missing" | null> => {
  try {
    const res = await fetch(`${API_URL}/catalog/blog/${encodeURIComponent(slug)}`, { cache: "no-store" });
    if (res.status === 404) return "missing";
    return res.ok ? ((await res.json()) as BlogPostDetail) : null;
  } catch {
    return null;
  }
});

export const blogDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
