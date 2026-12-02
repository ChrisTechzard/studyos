"use client";

import { useActionState } from "react";
import { Archive, RotateCcw } from "lucide-react";
import { archiveGroupAction, restoreGroupAction } from "@/app/admin/actions";
import {
  INITIAL_ADMIN_ACTION_STATE,
} from "@/components/admin/action-state";
import { ActionFeedback } from "@/components/study/action-feedback";

export function GroupModerationForm({
  groupId,
  archived,
}: {
  readonly groupId: string;
  readonly archived: boolean;
}) {
  const [state, action, isPending] = useActionState(
    archived ? restoreGroupAction : archiveGroupAction,
    INITIAL_ADMIN_ACTION_STATE,
  );
  const Icon = archived ? RotateCcw : Archive;

  return (
    <div className="space-y-2">
      <form action={action}>
        <input type="hidden" name="groupId" value={groupId} />
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:opacity-60"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {isPending
            ? "Saving..."
            : archived
              ? "Restore group"
              : "Archive group"}
        </button>
      </form>
      <ActionFeedback state={state} />
    </div>
  );
}
