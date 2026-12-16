import { cookies } from "next/headers";

import {
  ADMIN_COOKIE_MAX_AGE,
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  createSessionSecret,
  readAuthData,
  resolveSessionSecret,
  writeAuthData,
} from "@/server/authStore";
import { verifyTotp } from "@/server/totp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await readAuthData();
    if (!auth.totpSecret) {
      return Response.json({ error: "Admin login is not configured" }, { status: 409 });
    }

    const body = (await request.json().catch(() => null)) as { code?: string } | null;
    if (!body?.code || !verifyTotp(auth.totpSecret, body.code)) {
      return Response.json({ error: "Invalid authenticator code" }, { status: 401 });
    }

    let sessionSecret = resolveSessionSecret(auth);
    if (!sessionSecret) {
      sessionSecret = createSessionSecret();
      await writeAuthData({ ...auth, sessionSecret });
    }

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_COOKIE_NAME, createAdminSessionToken(sessionSecret), {
      httpOnly: true,
      sameSite: "strict",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ADMIN_COOKIE_MAX_AGE,
    });

    return Response.json({ ok: true });
  } catch (cause) {
    console.error("Unable to sign in to admin", cause);
    return Response.json({ error: "Unable to sign in to admin" }, { status: 500 });
  }
}
