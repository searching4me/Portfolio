"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { AUDIO_FILE_PATTERN, SILENT_WAV_DATA_URI } from "@/lib/audio";
import { secureShuffle } from "@/lib/random";
import type { AudioController, AudioStatus, AudioTrack } from "@typings/audio";

const AudioContext = createContext<AudioController | null>(null);
const INITIAL_HISTORY_KEY = "search:audio-history-v3";
const DESKTOP_AUDIO_QUERY = "(min-width: 768px)";
const DEFAULT_VOLUME = 0.2;

function enforcePlaybackVolume(audio: HTMLAudioElement) {
  if (Math.abs(audio.volume - DEFAULT_VOLUME) > 0.001) {
    audio.volume = DEFAULT_VOLUME;
  }
}

function isAudioTrack(value: unknown): value is AudioTrack {
  if (!value || typeof value !== "object") return false;

  const track = value as Partial<AudioTrack>;
  return (
    typeof track.src === "string" &&
    AUDIO_FILE_PATTERN.test(track.src) &&
    typeof track.title === "string" &&
    typeof track.artist === "string"
  );
}

function normalizeTracks(value: unknown): AudioTrack[] {
  if (!Array.isArray(value)) return [];

  const unique = new Map<string, AudioTrack>();

  for (const item of value) {
    if (!isAudioTrack(item)) continue;

    unique.set(item.src, {
      src: item.src,
      title: item.title.trim() || "Unknown title",
      artist: item.artist.trim() || "Unknown artist",
      ...(typeof item.album === "string" && item.album.trim() ? { album: item.album.trim() } : {}),
    });
  }

  return [...unique.values()];
}

export function AudioProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const playlistRef = useRef<AudioTrack[]>([]);
  const queueRef = useRef<AudioTrack[]>([]);
  const currentRef = useRef<string | null>(null);
  const initializedRef = useRef(false);
  const startingRef = useRef(false);

  const [status, setStatus] = useState<AudioStatus>("idle");
  const [trackTitle, setTrackTitle] = useState("Waiting for initialization");
  const [trackArtist, setTrackArtist] = useState("Song metadata will appear here");
  const [trackCount, setTrackCount] = useState(0);
  const [muted, setMuted] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const rebuildQueue = useCallback(() => {
    const current = currentRef.current;
    const shuffled = secureShuffle(playlistRef.current);

    if (shuffled.length > 1 && shuffled[0]?.src === current) {
      const replacement = shuffled.findIndex((track) => track.src !== current);
      [shuffled[0], shuffled[replacement]] = [shuffled[replacement], shuffled[0]];
    }

    queueRef.current = shuffled;
  }, []);

  const takeNext = useCallback((): AudioTrack | null => {
    if (!playlistRef.current.length) return null;
    if (!queueRef.current.length) rebuildQueue();
    return queueRef.current.shift() ?? null;
  }, [rebuildQueue]);

  const playTrack = useCallback(
    async (track: AudioTrack) => {
      const audio = audioRef.current;
      if (!audio) return;

      currentRef.current = track.src;
      audio.src = track.src;
      enforcePlaybackVolume(audio);
      audio.muted = muted;
      audio.load();
      setTrackTitle(track.title);
      setTrackArtist(track.artist);

      try {
        const stored = JSON.parse(localStorage.getItem(INITIAL_HISTORY_KEY) ?? "[]");
        const history = Array.isArray(stored) ? stored.filter((item): item is string => typeof item === "string") : [];
        const nextHistory = [...history.filter((source) => source !== track.src), track.src]
          .slice(-Math.max(1, Math.min(6, playlistRef.current.length - 1)));
        localStorage.setItem(INITIAL_HISTORY_KEY, JSON.stringify(nextHistory));
      } catch {
        // Playback must not depend on browser storage.
      }

      await audio.play();
      enforcePlaybackVolume(audio);
      setStatus("playing");
    },
    [muted],
  );

  const next = useCallback(async () => {
    const nextTrack = takeNext();
    if (!nextTrack) return;

    try {
      await playTrack(nextTrack);
    } catch {
      playlistRef.current = playlistRef.current.filter((track) => track.src !== nextTrack.src);
      queueRef.current = queueRef.current.filter((track) => track.src !== nextTrack.src);
      setTrackCount(playlistRef.current.length);

      if (playlistRef.current.length) {
        await next();
      } else {
        setStatus("error");
        setTrackTitle("No playable audio files");
        setTrackArtist("Check the files in /public/songs");
      }
    }
  }, [playTrack, takeNext]);

  const initialize = useCallback(async () => {
    if (initializedRef.current || startingRef.current) return;

    if (!window.matchMedia(DESKTOP_AUDIO_QUERY).matches) {
      initializedRef.current = true;
      setInitialized(true);
      setStatus("idle");
      return;
    }

    startingRef.current = true;
    setStatus("loading");
    setTrackTitle("Reading song metadata");
    setTrackArtist("Scanning /public/songs");

    const audio = audioRef.current;

    try {
      if (audio) {
        audio.src = SILENT_WAV_DATA_URI;
        audio.volume = 0;
        audio.muted = true;
        await audio.play().catch(() => undefined);
      }

      const response = await fetch(`/api/songs?request=${crypto.randomUUID()}`, {
        method: "GET",
        cache: "no-store",
      });

      if (!response.ok) throw new Error(`Audio scan failed: ${response.status}`);

      const tracks = normalizeTracks(await response.json());
      playlistRef.current = tracks;
      setTrackCount(tracks.length);

      if (!tracks.length) {
        initializedRef.current = true;
        setInitialized(true);
        setStatus("error");
        setTrackTitle("No audio files found");
        setTrackArtist("Add tagged audio files to /public/songs");
        return;
      }

      const availableSources = new Set(tracks.map((track) => track.src));
      let initialHistory: string[] = [];

      try {
        const stored = JSON.parse(localStorage.getItem(INITIAL_HISTORY_KEY) ?? "[]");
        if (Array.isArray(stored)) {
          initialHistory = stored.filter((source): source is string => typeof source === "string" && availableSources.has(source));
        }
      } catch {
        initialHistory = [];
      }

      let initialCandidates = tracks.filter((track) => !initialHistory.includes(track.src));
      if (!initialCandidates.length) {
        initialHistory = [];
        initialCandidates = [...tracks];
      }

      const first = secureShuffle(initialCandidates)[0];
      if (!first) throw new Error("No playable audio file found");

      localStorage.setItem(
        INITIAL_HISTORY_KEY,
        JSON.stringify([...initialHistory, first.src].slice(-Math.max(1, Math.min(6, tracks.length - 1)))),
      );
      queueRef.current = secureShuffle(tracks.filter((track) => track.src !== first.src));
      initializedRef.current = true;
      setInitialized(true);

      if (audio) {
        audio.pause();
        enforcePlaybackVolume(audio);
        audio.muted = muted;
      }

      await playTrack(first);
    } catch (error) {
      console.error(error);
      setStatus("error");
      setTrackTitle("Audio unavailable");
      setTrackArtist("Unable to read the song library");
    } finally {
      startingRef.current = false;
    }
  }, [muted, playTrack, takeNext]);

  const togglePause = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !initializedRef.current) return;

    if (audio.paused) {
      try {
        enforcePlaybackVolume(audio);
        await audio.play();
        enforcePlaybackVolume(audio);
        setStatus("playing");
      } catch {
        setStatus("error");
      }
    } else {
      audio.pause();
      setStatus("paused");
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setMuted(nextMuted);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => void next();
    const handlePlay = () => {
      enforcePlaybackVolume(audio);
      setStatus("playing");
    };
    const handleVolumeChange = () => enforcePlaybackVolume(audio);
    const handleCanPlay = () => enforcePlaybackVolume(audio);
    const handlePause = () => {
      if (initializedRef.current && !audio.ended) setStatus("paused");
    };

    enforcePlaybackVolume(audio);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("play", handlePlay);
    audio.addEventListener("volumechange", handleVolumeChange);
    audio.addEventListener("canplay", handleCanPlay);
    audio.addEventListener("pause", handlePause);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("play", handlePlay);
      audio.removeEventListener("volumechange", handleVolumeChange);
      audio.removeEventListener("canplay", handleCanPlay);
      audio.removeEventListener("pause", handlePause);
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [next]);

  const value = useMemo<AudioController>(
    () => ({
      status,
      trackTitle,
      trackArtist,
      trackCount,
      muted,
      initialized,
      initialize,
      togglePause,
      toggleMute,
      next,
    }),
    [
      initialize,
      initialized,
      muted,
      next,
      status,
      toggleMute,
      togglePause,
      trackArtist,
      trackCount,
      trackTitle,
    ],
  );

  return (
    <AudioContext.Provider value={value}>
      {children}
      <audio ref={audioRef} preload="none" />
    </AudioContext.Provider>
  );
}

export function useAudioController() {
  const context = useContext(AudioContext);
  if (!context) throw new Error("useAudioController must be used inside AudioProvider");
  return context;
}
