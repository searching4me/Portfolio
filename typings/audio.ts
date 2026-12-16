export type AudioStatus = "idle" | "loading" | "playing" | "paused" | "error";

export type AudioTrack = {
  src: string;
  title: string;
  artist: string;
  album?: string;
};

export type AudioController = {
  status: AudioStatus;
  trackTitle: string;
  trackArtist: string;
  trackCount: number;
  muted: boolean;
  initialized: boolean;
  initialize: () => Promise<void>;
  togglePause: () => Promise<void>;
  toggleMute: () => void;
  next: () => Promise<void>;
};
