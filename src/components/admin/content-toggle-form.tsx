"use client";

import { useActionState } from "react";
import {
  setMotivationMessageActiveAction,
  setMusicTrackActiveAction,
} from "@/app/admin/actions";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { ActionFeedback } from "@/components/study/action-feedback";

export function ContentToggleForm({
  kind,
  id,
  active,
}: {
  readonly kind: "music" | "message";
  readonly id: string;
  readonly active: boolean;
}) {
  const [state, action, isPending] = useActionState(
    kind === "music" ? setMusicTrackActiveAction : setMotivationMessageActiveAction,
    INITIAL_ADMIN_ACTION_STATE,
  );

  return (
    <div className="space-y-1">
      <form action={action}>
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="active" value={String(!active)} />
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-60"
        >
          {isPending ? "Saving..." : active ? "Deactivate" : "Activate"}
        </button>
      </form>
      <ActionFeedback state={state} />
    </div>
  );
}
