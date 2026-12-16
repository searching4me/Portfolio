"use client";

import { useEffect, useState } from "react";

import { useAudioController } from "@/components/AudioProvider";

import styles from "@/styles/StartupScreen.module.css";

type StartupScreenProps = {
  onComplete: () => void;
};

export function StartupScreen({ onComplete }: StartupScreenProps) {
  const { initialize, status, trackCount } = useAudioController();
  const [starting, setStarting] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!starting) return;

    const startedAt = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const nextProgress = Math.min(100, ((now - startedAt) / 1000) * 100);
      setProgress(nextProgress);

      if (nextProgress < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        window.setTimeout(onComplete, 120);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onComplete, starting]);

  const handleInitialize = async () => {
    if (starting) return;
    setStarting(true);
    void initialize();
  };

  return (
    <section className={`${styles.screen} ${starting ? styles.starting : ""}`} aria-label="Startup">
      <div className={styles.grid} aria-hidden="true" />
      <div className={styles.scan} aria-hidden="true" />
      <div className={styles.cornerTop}>SEARCH / PORTFOLIO</div>
      <div className={styles.cornerBottom}>NORWAY / 60.4720° N</div>

      <div className={styles.core}>
        <div className={styles.orbit} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className={styles.eyebrow}>PERSONAL PORTFOLIO</p>
        <h1 className={styles.title} data-text="SEARCH"><span>SEARCH</span></h1>
        <div className={styles.signal} aria-hidden="true"><i /><i /><i /><i /><i /></div>
        <p className={styles.status}>
          {starting
            ? status === "error"
              ? "PORTFOLIO READY / AUDIO UNAVAILABLE"
              : trackCount > 0
                ? `${trackCount} AUDIO SOURCE${trackCount === 1 ? "" : "S"} DISCOVERED`
                : "LOADING PORTFOLIO"
            : "PRESS INITIALIZE TO ENTER"}
        </p>

        <button className={styles.initialize} type="button" onClick={handleInitialize} disabled={starting}>
          <span>{starting ? "INITIALIZING" : "INITIALIZE"}</span>
          <i aria-hidden="true" />
        </button>
      </div>

      <div className={styles.progress} aria-hidden={!starting}>
        <div className={styles.progressMeta}>
          <span>LOADING</span>
          <span>{String(Math.floor(progress)).padStart(3, "0")}%</span>
        </div>
        <div className={styles.progressTrack}>
          <span style={{ width: `${progress}%` }} />
        </div>
      </div>
    </section>
  );
}
