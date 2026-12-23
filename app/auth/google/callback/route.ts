import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { api, type ApiSession } from "../../../lib/api";
import { setSession } from "../../../lib/session";
import { GOOGLE_COOKIE } from "../state";

/** Where Google sends the visitor back. */
export async function GET(request: NextRequest) {
  const jar = await cookies();
  const saved = readState(jar.get(GOOGLE_COOKIE)?.value);
  jar.delete(GOOGLE_COOKIE);

  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  // No code: they pressed cancel. A state we did not set: somebody else's link.
  if (!code || !saved || params.get("state") !== saved.state) redirect("/auth/login?google=cancelled");

  const res = await api<ApiSession>("/auth/google", { body: { code } });
  if (!res.ok) redirect(`/auth/login?google=${res.status === 409 ? "password" : "failed"}`);

  await setSession(res.data);
  // Only paths on this site.
  redirect(saved.next.startsWith("/") && !saved.next.startsWith("//") && !saved.next.startsWith("/\\") ? saved.next : "/account");
}

function readState(value?: string): { state: string; next: string } | null {
  try {
    const data = JSON.parse(value ?? "") as { state?: unknown; next?: unknown };
    return typeof data.state === "string" && typeof data.next === "string" ? { state: data.state, next: data.next } : null;
  } catch {
    return null;
  }
}
