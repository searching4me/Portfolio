import "server-only";

import { cookies } from "next/headers";

import {
  ADMIN_COOKIE_NAME,
  readAuthData,
  resolveSessionSecret,
  verifyAdminSessionToken,
} from "@/server/authStore";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const auth = await readAuthData();
  return verifyAdminSessionToken(token, resolveSessionSecret(auth));
}

export async function requireAdmin(): Promise<Response | null> {
  return (await isAdminAuthenticated())
    ? null
    : Response.json({ error: "Unauthorized" }, { status: 401 });
}
