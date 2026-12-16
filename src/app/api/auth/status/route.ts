import { isAdminAuthenticated } from "@/server/adminRequest";
import { readAuthData } from "@/server/authStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await readAuthData();

    return Response.json(
      {
        configured: Boolean(auth.totpSecret),
        authenticated: await isAdminAuthenticated(),
        setupAvailable: false,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (cause) {
    console.error("Unable to read admin status", cause);
    return Response.json({ error: "Unable to read admin status" }, { status: 500 });
  }
}
