import { requireAdmin } from "@/server/adminRequest";
import { readPortfolioConfig, resetPortfolioConfig, writePortfolioConfig } from "@/server/configStore";
import type { PortfolioConfig } from "@typings/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(await readPortfolioConfig(), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function PUT(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const config = (await request.json().catch(() => null)) as PortfolioConfig | null;
  if (!config || typeof config !== "object") {
    return Response.json({ error: "Invalid website configuration" }, { status: 400 });
  }

  return Response.json(await writePortfolioConfig(config), {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function DELETE() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  return Response.json(await resetPortfolioConfig(), {
    headers: { "Cache-Control": "no-store" },
  });
}
