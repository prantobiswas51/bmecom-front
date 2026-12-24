"use client";

import { useEffect } from "react";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3034").replace(/\/$/, "");
const KEY = "bm_visitor";

function visitorId() {
  // getRandomValues also works on plain http, where randomUUID does not exist.
  const fresh = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join("-");
  try {
    let id = localStorage.getItem(KEY);
    if (!id) localStorage.setItem(KEY, (id = fresh()));
    return id;
  } catch {
    return fresh(); // storage blocked: each page load counts on its own
  }
}

/** Tells the shop this visitor is here, for the live count in the admin dashboard. Silent when the tab is hidden. */
export function Heartbeat() {
  useEffect(() => {
    const id = visitorId();
    const ping = () => {
      if (document.visibilityState !== "visible") return;
      fetch(`${API_URL}/presence`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
        keepalive: true,
      }).catch(() => {}); // the count is a nicety; never bother the visitor
    };
    ping();
    const timer = setInterval(ping, 30_000);
    document.addEventListener("visibilitychange", ping);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", ping);
    };
  }, []);

  return null;
}
