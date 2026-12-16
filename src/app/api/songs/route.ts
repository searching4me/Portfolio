import { readdir } from "node:fs/promises";
import path from "node:path";

import { AUDIO_FILE_PATTERN } from "@/lib/audio";
import type { AudioTrack } from "@typings/audio";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DiscoveredAudioFile = {
  diskPath: string;
  publicPath: string;
};

async function findAudioFiles(directory: string, publicPrefix: string): Promise<DiscoveredAudioFile[]> {
  let entries;

  try {
    entries = await readdir(directory, { withFileTypes: true });
  } catch {
    return [];
  }

  const discovered = await Promise.all(
    entries.map(async (entry) => {
      if (entry.name.startsWith(".")) return [];

      const diskPath = path.join(directory, entry.name);
      const publicPath = `${publicPrefix}/${encodeURIComponent(entry.name)}`;

      if (entry.isDirectory()) return findAudioFiles(diskPath, publicPath);
      if (!entry.isFile() || !AUDIO_FILE_PATTERN.test(entry.name)) return [];

      return [{ diskPath, publicPath }];
    }),
  );

  return discovered.flat();
}

function cleanTag(value: string | undefined): string | undefined {
  const cleaned = value?.replace(/\s+/g, " ").trim();
  return cleaned || undefined;
}

export async function GET() {
  const songsDirectory = path.join(process.cwd(), "public", "songs");
  const files = await findAudioFiles(songsDirectory, "/songs");
  const { parseFile } = await import("music-metadata");

  const songs: AudioTrack[] = await Promise.all(
    files.map(async ({ diskPath, publicPath }) => {
      try {
        const metadata = await parseFile(diskPath, {
          duration: false,
          skipCovers: true,
        });

        const title = cleanTag(metadata.common.title) ?? "Unknown title";
        const artist =
          cleanTag(metadata.common.artists?.join(", ")) ??
          cleanTag(metadata.common.artist) ??
          cleanTag(metadata.common.albumartist) ??
          "Unknown artist";
        const album = cleanTag(metadata.common.album);

        return {
          src: publicPath,
          title,
          artist,
          ...(album ? { album } : {}),
        };
      } catch (error) {
        console.warn(`Could not read metadata for ${diskPath}`, error);

        return {
          src: publicPath,
          title: "Unknown title",
          artist: "Unknown artist",
        };
      }
    }),
  );

  return Response.json(songs, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
