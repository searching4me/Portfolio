import { requireAdmin } from "@/server/adminRequest";
import { deleteUploadedFile, saveUploadedFile } from "@/server/uploadStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const form = await request.formData();
  const file = form.get("file");
  const kind = form.get("kind");

  if (!(file instanceof File) || (kind !== "project" && kind !== "song")) {
    return Response.json({ error: "Invalid upload" }, { status: 400 });
  }

  try {
    return Response.json({ path: await saveUploadedFile(file, kind) });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Upload failed" },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  const body = (await request.json().catch(() => null)) as { path?: string } | null;
  if (!body?.path) return Response.json({ error: "Missing path" }, { status: 400 });

  try {
    await deleteUploadedFile(body.path);
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      { error: error instanceof Error ? error.message : "Delete failed" },
      { status: 400 },
    );
  }
}
