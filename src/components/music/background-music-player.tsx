"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Music2, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX, X } from "lucide-react";
import { MUSIC_CREDITS, STUDY_TRACKS, type MusicTrack } from "@/lib/music/tracks";
import { cn } from "@/lib/utils";

const STORAGE_KEY = "studyos-music";
const PREFS_CHANGE_EVENT = "studyos:music-prefs";
const PREFS_VERSION = 4;

type MusicPrefs = {
  version: number;
  enabled: boolean;
  volume: number;
  trackId: string;
};

const DEFAULT_PREFS: MusicPrefs = {
  version: PREFS_VERSION,
  enabled: false,
  volume: 0.35,
  trackId: STUDY_TRACKS[0].id,
};

function loadPrefs(): MusicPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as {
      version?: unknown;
      enabled?: unknown;
      volume?: unknown;
      trackId?: unknown;
      trackIndex?: unknown;
    };
    const trackId = resolveTrackId(parsed);
    const volume = typeof parsed.volume === "number" ? Math.min(1, Math.max(0, parsed.volume)) : DEFAULT_PREFS.volume;
    const enabled = typeof parsed.enabled === "boolean" ? parsed.enabled : false;
    return { version: PREFS_VERSION, enabled, volume, trackId };
  } catch {
    return DEFAULT_PREFS;
  }
}

/** Version 3 stored an array index; migrate it once to the stable track id. */
function resolveTrackId(parsed: {
  version?: unknown;
  trackId?: unknown;
  trackIndex?: unknown;
}): string {
  if (parsed.version === PREFS_VERSION && typeof parsed.trackId === "string" && parsed.trackId.length > 0) {
    return parsed.trackId;
  }

  if (
    typeof parsed.trackIndex === "number"
    && Number.isInteger(parsed.trackIndex)
    && parsed.trackIndex >= 0
    && parsed.trackIndex < STUDY_TRACKS.length
  ) {
    return STUDY_TRACKS[parsed.trackIndex].id;
  }

  return DEFAULT_PREFS.trackId;
}

let cachedPrefs: MusicPrefs | null = null;
let cachedRaw: string | null | undefined;

function savePrefs(prefs: MusicPrefs): void {
  const raw = JSON.stringify(prefs);
  cachedPrefs = prefs;
  cachedRaw = raw;
  localStorage.setItem(STORAGE_KEY, raw);
  window.dispatchEvent(new Event(PREFS_CHANGE_EVENT));
}

function getServerSnapshot(): MusicPrefs {
  return DEFAULT_PREFS;
}

function getPrefsSnapshot(): MusicPrefs {
  if (typeof window === "undefined") return DEFAULT_PREFS;
  const raw = window.localStorage.getItem(STORAGE_KEY);

  if (cachedPrefs === null || raw !== cachedRaw) {
    cachedRaw = raw;
    cachedPrefs = loadPrefs();
  }

  return cachedPrefs;
}

function subscribePrefs(onStoreChange: () => void): () => void {
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) onStoreChange();
  };

  window.addEventListener("storage", onStorage);
  window.addEventListener(PREFS_CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(PREFS_CHANGE_EVENT, onStoreChange);
  };
}

export function BackgroundMusicPlayer({
  tracks = STUDY_TRACKS,
}: {
  readonly tracks?: readonly MusicTrack[];
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const failedTracksRef = useRef(0);
  const prefs = useSyncExternalStore(subscribePrefs, getPrefsSnapshot, getServerSnapshot);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const library = tracks.length > 0 ? tracks : STUDY_TRACKS;
  const storedIndex = library.findIndex((item) => item.id === prefs.trackId);
  const trackIndex = storedIndex >= 0 ? storedIndex : 0;
  const track = library[trackIndex] ?? library[0];

  function updatePrefs(patch: Partial<MusicPrefs>): void {
    savePrefs({ ...getPrefsSnapshot(), ...patch });
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = prefs.volume;
  }, [prefs.volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!prefs.enabled) {
      audio.pause();
      audio.currentTime = 0;
    }
  }, [prefs.enabled]);

  useEffect(() => {
    const openPlayer = () => setIsOpen(true);
    const stopMusic = () => {
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
      setIsPlaying(false);
      updatePrefs({ enabled: false });
    };

    window.addEventListener("studyos:music-open", openPlayer);
    window.addEventListener("studyos:music-stop", stopMusic);
    return () => {
      window.removeEventListener("studyos:music-open", openPlayer);
      window.removeEventListener("studyos:music-stop", stopMusic);
    };
  }, []);

  async function playTrack(index: number, autoplay: boolean): Promise<void> {
    const audio = audioRef.current;
    if (!audio) return;
    const safeIndex = (index + library.length) % library.length;
    const next = library[safeIndex];
    if (!next) return;
    updatePrefs({ trackId: next.id, enabled: true });
    setError(null);
    if (audio.src !== next.src) {
      audio.pause();
      audio.src = next.src;
      audio.load();
    }
    if (autoplay) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  }

  async function togglePlay(): Promise<void> {
    const audio = audioRef.current;
    if (!audio) return;
    setError(null);
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      return;
    }
    if (!prefs.enabled) {
      updatePrefs({ enabled: true });
    }
    if (!audio.src) {
      audio.src = track.src;
      audio.load();
    }
    try {
      await audio.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
      setError("Playback blocked. Press play again.");
    }
  }

  function stopMusic(): void {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setIsPlaying(false);
    updatePrefs({ enabled: false });
  }

  function setVolume(volume: number): void {
    const value = Math.min(1, Math.max(0, volume));
    updatePrefs({ volume: value });
  }

  function handleError(): void {
    setIsPlaying(false);
    if (failedTracksRef.current >= library.length - 1) {
      failedTracksRef.current = 0;
      setError("Study music is unavailable right now. Please try again later.");
      updatePrefs({ enabled: false });
      return;
    }
    failedTracksRef.current += 1;
    setError("Track unavailable, skipping.");
    void playTrack(trackIndex + 1, prefs.enabled);
  }

  const muted = prefs.volume === 0;

  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        onEnded={() => void playTrack(trackIndex + 1, true)}
        onError={handleError}
        onPlaying={() => {
          failedTracksRef.current = 0;
        }}
      />

      <div className="fixed bottom-[5.5rem] right-4 z-50 sm:right-6">
        {isOpen ? (
          <div className="w-[min(22rem,calc(100vw-2rem))] rounded-2xl border border-border/80 bg-surface/90 p-4 shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-xl">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">Study Music</p>
                <p className="truncate text-sm font-semibold text-foreground">{track.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {track.artist} · {track.mood}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label="Close music player"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => void playTrack(trackIndex - 1, true)}
                className={iconBtnClass}
                aria-label="Previous track"
              >
                <SkipBack className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void togglePlay()}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={isPlaying ? "Pause music" : "Play music"}
              >
                {isPlaying ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="h-4 w-4" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => void playTrack(trackIndex + 1, true)}
                className={iconBtnClass}
                aria-label="Next track"
              >
                <SkipForward className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={stopMusic}
                className="ml-auto rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Turn off
              </button>
            </div>

            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVolume(muted ? 0.35 : 0)}
                className="rounded text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={muted ? "Unmute" : "Mute"}
              >
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(prefs.volume * 100)}
                onChange={(event) => setVolume(Number(event.target.value) / 100)}
                className="w-full accent-primary"
                aria-label="Volume"
              />
              <span className="w-9 text-right text-xs text-muted-foreground">{Math.round(prefs.volume * 100)}%</span>
            </div>

            {error ? (
              <p className="mb-2 text-xs text-warning" role="status">
                {error}
              </p>
            ) : null}

            <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
              {library.map((item, index) => {
                const active = index === trackIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => void playTrack(index, true)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                    )}
                  >
                    <span className="truncate">
                      <span className="font-medium">{item.title}</span>{" "}
                      <span className="opacity-70">· {item.mood}</span>
                    </span>
                    {active && isPlaying ? <span className="ml-2 shrink-0">Playing</span> : null}
                  </button>
                );
              })}
            </div>

            <p className="mt-3 border-t border-border/60 pt-2 text-[10px] leading-relaxed text-muted-foreground">
              Music by{" "}
              <a
                href={MUSIC_CREDITS[0].sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                {MUSIC_CREDITS[0].name}
              </a>{" "}
              ({MUSIC_CREDITS[0].license}) and{" "}
              <a
                href={MUSIC_CREDITS[1].sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-foreground"
              >
                {MUSIC_CREDITS[1].name}
              </a>
            </p>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border/80 bg-surface/90 px-4 text-sm font-medium text-foreground shadow-[0_8px_24px_rgba(0,0,0,0.18)] backdrop-blur-xl transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Open study music player"
          >
            <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline">{isPlaying ? "Music on" : "Study music"}</span>
          </button>
        )}
      </div>
    </>
  );
}

const iconBtnClass =
  "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface/50 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";
