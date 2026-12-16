import { readAuthData } from "@/server/authStore";
import { buildOtpAuthUri, generateTotpSecret } from "@/server/totp";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const auth = await readAuthData();
    if (auth.totpSecret) return Response.json({ error: "Already configured" }, { status: 409 });

    const body = (await request.json().catch(() => null)) as { accountName?: string } | null;
    const secret = generateTotpSecret();
    const accountName = body?.accountName?.trim() || "Search";

    return Response.json(
      { secret, otpUri: buildOtpAuthUri(secret, accountName) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (cause) {
    console.error("Unable to start admin setup", cause);
    return Response.json({ error: "Unable to start admin setup" }, { status: 500 });
  }
}
