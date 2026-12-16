"use client";

import { useAudioController } from "@/components/AudioProvider";

import styles from "@/styles/AudioDock.module.css";

export function AudioDock({ visible }: { visible: boolean }) {
  const { status, trackTitle, trackArtist, muted, togglePause, toggleMute, next } = useAudioController();

  return (
    <aside className={`${styles.dock} ${visible ? styles.visible : ""}`} aria-label="Audio controls">
      <div className={styles.visualizer} data-playing={status === "playing"} aria-hidden="true">
        {Array.from({ length: 8 }).map((_, index) => (
          <span key={index} style={{ animationDelay: `${index * -0.12}s` }} />
        ))}
      </div>
      <div className={styles.track}>
        <span>{status === "loading" ? "LOADING AUDIO" : status.toUpperCase()}</span>
        <strong title={trackTitle}>{trackTitle}</strong>
        <small title={trackArtist}>{trackArtist}</small>
      </div>
      <div className={styles.actions}>
        <button type="button" onClick={() => void togglePause()} disabled={status === "idle" || status === "loading" || status === "error"}>
          {status === "paused" ? "PLAY" : "PAUSE"}
        </button>
        <button type="button" onClick={() => void next()} disabled={status === "idle" || status === "loading" || status === "error"}>
          NEXT
        </button>
        <button type="button" onClick={toggleMute} disabled={status === "idle" || status === "loading"}>
          {muted ? "UNMUTE" : "MUTE"}
        </button>
      </div>
    </aside>
  );
}
