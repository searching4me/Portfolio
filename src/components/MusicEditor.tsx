"use client";

import { useCallback, useEffect, useState } from "react";

import type { AudioTrack } from "@typings/audio";

import styles from "@/styles/AdminPanel.module.css";

export function MusicEditor() {
  const [tracks, setTracks] = useState<AudioTrack[]>([]);
  const [message, setMessage] = useState("");
  const [working, setWorking] = useState(false);

  const loadTracks = useCallback(async () => {
    const response = await fetch(`/api/songs?admin=${Date.now()}`, { cache: "no-store" });
    if (!response.ok) return;
    setTracks((await response.json()) as AudioTrack[]);
  }, []);

  useEffect(() => {
    void loadTracks();
  }, [loadTracks]);

  const upload = async (files: FileList | null) => {
    if (!files?.length || working) return;
    setWorking(true);
    setMessage("UPLOADING");

    try {
      for (const file of Array.from(files)) {
        const form = new FormData();
        form.set("kind", "song");
        form.set("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body: form });
        if (!response.ok) throw new Error("Upload failed");
      }

      await loadTracks();
      setMessage("SONGS SAVED TO WEBSITE");
    } catch {
      setMessage("UPLOAD FAILED");
    } finally {
      setWorking(false);
    }
  };

  const remove = async (track: AudioTrack) => {
    if (working) return;
    setWorking(true);
    setMessage("REMOVING");

    try {
      const response = await fetch("/api/admin/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: track.src }),
      });
      if (!response.ok) throw new Error("Delete failed");
      await loadTracks();
      setMessage("SONG REMOVED");
    } catch {
      setMessage("REMOVE FAILED");
    } finally {
      setWorking(false);
    }
  };

  return (
    <div className={styles.musicEditor}>
      <label className={styles.uploadBox}>
        <span>ADD AUDIO FILES</span>
        <input
          type="file"
          accept="audio/*,.mp3,.wav,.ogg,.m4a,.aac,.flac,.opus"
          multiple
          disabled={working}
          onChange={(event) => void upload(event.target.files)}
        />
      </label>
      {message && <p className={styles.saveStatus}>{message}</p>}
      <div className={styles.trackList}>
        {tracks.map((track) => (
          <div key={track.src} className={styles.trackRow}>
            <div>
              <strong>{track.title}</strong>
              <span>{track.artist}</span>
            </div>
            <button type="button" disabled={working} onClick={() => void remove(track)}>REMOVE</button>
          </div>
        ))}
      </div>
    </div>
  );
}
