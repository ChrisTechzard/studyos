"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";
import { createMotivationMessageAction } from "@/app/admin/actions";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { ActionFeedback } from "@/components/study/action-feedback";
import { Card } from "@/components/ui/card";

const inputClass =
  "w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function CreateMotivationMessageForm() {
  const [state, action, isPending] = useActionState(
    createMotivationMessageAction,
    INITIAL_ADMIN_ACTION_STATE,
  );

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Add a motivation message</h2>
        <p className="text-sm text-muted-foreground">
          Active messages rotate in the ticker on the student home page.
        </p>
      </div>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm sm:col-span-2">
          <span className="font-medium">Message</span>
          <input
            name="message"
            required
            minLength={3}
            maxLength={160}
            placeholder="Keep going, one page at a time."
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
            {isPending ? "Adding..." : "Add message"}
          </button>
        </div>
        <div className="sm:col-span-2">
          <ActionFeedback state={state} />
        </div>
      </form>
    </Card>
  );
}
