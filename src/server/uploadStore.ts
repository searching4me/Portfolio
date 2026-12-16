import "server-only";

import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
const AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac", ".opus"]);

function safeBaseName(name: string): string {
  const extension = path.extname(name).toLowerCase();
  const stem = path.basename(name, extension).replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return `${stem || "file"}${extension}`;
}

export async function saveUploadedFile(file: File, kind: "project" | "song"): Promise<string> {
  const originalName = safeBaseName(file.name);
  const extension = path.extname(originalName).toLowerCase();
  const allowed = kind === "song" ? AUDIO_EXTENSIONS : IMAGE_EXTENSIONS;

  if (!allowed.has(extension)) throw new Error("Unsupported file type");
  if (file.size <= 0 || file.size > 100 * 1024 * 1024) throw new Error("Invalid file size");

  const relativeDirectory = kind === "song" ? path.join("public", "songs") : path.join("public", "uploads", "projects");
  const diskDirectory = path.join(process.cwd(), relativeDirectory);
  await mkdir(diskDirectory, { recursive: true });

  const targetName = `${Date.now()}-${originalName}`;
  await writeFile(path.join(diskDirectory, targetName), Buffer.from(await file.arrayBuffer()));

  return kind === "song" ? `/songs/${encodeURIComponent(targetName)}` : `/uploads/projects/${encodeURIComponent(targetName)}`;
}

export async function deleteUploadedFile(publicPath: string): Promise<void> {
  const isSong = publicPath.startsWith("/songs/");
  const isProjectImage = publicPath.startsWith("/uploads/projects/");

  if (!isSong && !isProjectImage) throw new Error("Invalid uploaded file path");

  const publicPrefix = isSong ? "/songs/" : "/uploads/projects/";
  const diskDirectory = isSong
    ? path.join(process.cwd(), "public", "songs")
    : path.join(process.cwd(), "public", "uploads", "projects");

  const decodedName = decodeURIComponent(publicPath.slice(publicPrefix.length));
  const safeName = path.basename(decodedName);
  await unlink(path.join(diskDirectory, safeName));
}
