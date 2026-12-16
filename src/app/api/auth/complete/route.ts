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
    const current = await readAuthData();
    if (current.totpSecret) return Response.json({ error: "Already configured" }, { status: 409 });

    const body = (await request.json().catch(() => null)) as {
      secret?: string;
      code?: string;
    } | null;

    if (!body?.secret || !body.code || !verifyTotp(body.secret, body.code)) {
      return Response.json({ error: "Invalid authenticator code" }, { status: 401 });
    }

    const persistedSessionSecret = current.sessionSecret || createSessionSecret();
    const nextAuth = {
      ...current,
      totpSecret: body.secret,
      sessionSecret: persistedSessionSecret,
    };

    await writeAuthData(nextAuth);

    const sessionSecret = resolveSessionSecret(nextAuth) || persistedSessionSecret;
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
    console.error("Unable to complete admin setup", cause);
    return Response.json({ error: "Unable to complete admin setup" }, { status: 500 });
  }
}
