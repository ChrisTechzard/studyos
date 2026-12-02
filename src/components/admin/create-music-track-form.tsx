"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createMusicTrackAction } from "@/app/admin/actions";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { ActionFeedback } from "@/components/study/action-feedback";
import { Card } from "@/components/ui/card";

const inputClass =
  "w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function CreateMusicTrackForm() {
  const [state, action, isPending] = useActionState(
    createMusicTrackAction,
    INITIAL_ADMIN_ACTION_STATE,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Add a music track</h2>
        <p className="text-sm text-muted-foreground">
          Active tracks appear in the student player and settings.
        </p>
      </div>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Track id</span>
          <input
            name="id"
            required
            maxLength={64}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            placeholder="calm-focus"
            className={inputClass}
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Title</span>
          <input name="title" required maxLength={120} className={inputClass} />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Artist</span>
          <input name="artist" required maxLength={80} className={inputClass} />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Mood</span>
          <input name="mood" required maxLength={40} placeholder="Soft piano" className={inputClass} />
        </label>
        <label className="space-y-1.5 text-sm sm:col-span-2">
          <span className="font-medium">Audio URL</span>
          <input
            name="src"
            type="url"
            required
            maxLength={500}
            placeholder="https://example.com/track.mp3"
            className={inputClass}
          />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Sort order</span>
          <input name="sortOrder" type="number" defaultValue={0} min={-1000} max={10000} className={inputClass} />
        </label>
        <div className="flex items-end sm:col-span-2">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Adding..." : "Add track"}
          </button>
        </div>
        <div className="sm:col-span-2">
          <ActionFeedback state={state} />
        </div>
      </form>
    </Card>
  );
}
