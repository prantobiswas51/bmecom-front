import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { api } from "../../lib/api";
import { cookieOptions } from "../../lib/session";
import { GOOGLE_COOKIE } from "./state";

/** "Continue with Google": remember that this browser started it, then hand over to Google. */
export async function GET(request: NextRequest) {
  const state = randomBytes(24).toString("base64url");
  const next = request.nextUrl.searchParams.get("next") ?? "";
  const res = await api<{ url: string }>(`/auth/google?state=${state}`, { method: "GET" });
  if (!res.ok) redirect("/auth/login?google=unavailable");

  (await cookies()).set(GOOGLE_COOKIE, JSON.stringify({ state, next }), { ...cookieOptions, maxAge: 600 });
  redirect(res.data.url);
}
