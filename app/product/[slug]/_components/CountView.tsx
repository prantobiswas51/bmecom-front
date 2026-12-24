"use client";

import { useEffect } from "react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3034").replace(/\/$/, "");

/** Counts one view per browser per product per day, so reloads do not pile up. Runs only in real browsers. */
export function CountView({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `bm_seen:${slug}`;
    const today = new Date().toDateString();
    try {
      if (localStorage.getItem(key) === today) return;
      localStorage.setItem(key, today);
    } catch {
      // storage blocked: count every visit
    }
    fetch(`${API_URL}/catalog/products/${encodeURIComponent(slug)}/view`, { method: "POST", keepalive: true }).catch(() => {});
  }, [slug]);

  return null;
}
