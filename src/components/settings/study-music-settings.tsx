"use client";

import { Music2, Power } from "lucide-react";
import { MUSIC_CREDITS } from "@/lib/music/tracks";

function openPlayer(): void {
  window.dispatchEvent(new Event("studyos:music-open"));
}

function stopMusic(): void {
  window.dispatchEvent(new Event("studyos:music-stop"));
}

export function StudyMusicSettings({ trackCount }: { readonly trackCount: number }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
          <Music2 className="h-5 w-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-lg font-semibold">Study music</h2>
          <p className="text-sm text-muted-foreground">
            {trackCount} slow, soft instrumentals are available. Your track, volume and on/off choice are saved
            automatically.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={openPlayer}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Music2 className="h-4 w-4" aria-hidden="true" />
          Open music player
        </button>
        <button
          type="button"
          onClick={stopMusic}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:border-danger/40 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Power className="h-4 w-4" aria-hidden="true" />
          Turn music off
        </button>
      </div>

      <p className="text-xs text-muted-foreground">
        Music by{" "}
        {MUSIC_CREDITS.map((credit, index) => (
          <span key={credit.name}>
            {index > 0 ? " and " : null}
            <a
              href={credit.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-2 hover:underline"
            >
              {credit.name}
            </a>{" "}
            ({credit.license})
          </span>
        ))}
        .
      </p>
    </div>
  );
}
