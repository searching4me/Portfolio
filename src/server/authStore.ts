import "server-only";

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export const ADMIN_COOKIE_NAME = "search_portfolio_admin";
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 14;

const DATA_DIRECTORY = path.join(process.cwd(), "src", "server-data");
const AUTH_FILE = path.join(DATA_DIRECTORY, "auth.json");

export type AuthData = {
  totpSecret?: string;
  sessionSecret?: string;
};

export function createSessionSecret(): string {
  return randomBytes(48).toString("base64url");
}

export function resolveSessionSecret(auth: AuthData): string | null {
  return process.env.SESSION_SECRET?.trim() || auth.sessionSecret?.trim() || null;
}

export async function readAuthData(): Promise<AuthData> {
  try {
    return JSON.parse(await readFile(AUTH_FILE, "utf8")) as AuthData;
  } catch {
    return {};
  }
}

export async function writeAuthData(data: AuthData): Promise<void> {
  await mkdir(DATA_DIRECTORY, { recursive: true });
  const temporaryFile = `${AUTH_FILE}.${process.pid}.${Date.now()}.tmp`;
  await writeFile(temporaryFile, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  await rename(temporaryFile, AUTH_FILE);
}

function signPayload(payload: string, sessionSecret: string): string {
  return createHmac("sha256", sessionSecret).update(payload).digest("base64url");
}

export function createAdminSessionToken(sessionSecret: string): string {
  const payload = Buffer.from(
    JSON.stringify({ exp: Math.floor(Date.now() / 1000) + ADMIN_COOKIE_MAX_AGE }),
  ).toString("base64url");

  return `${payload}.${signPayload(payload, sessionSecret)}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
  sessionSecret: string | null,
): boolean {
  if (!token || !sessionSecret) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  try {
    const expected = Buffer.from(signPayload(payload, sessionSecret));
    const actual = Buffer.from(signature);

    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;

    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp?: number };
    return typeof parsed.exp === "number" && parsed.exp > Math.floor(Date.now() / 1000);
  } catch {
    return false;
  }
}
