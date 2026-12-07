"use client";

import { useActionState } from "react";
import { setMembershipStatusAction } from "@/app/institution/actions";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";

export function MembershipStatusForm({ institutionId, userId, status }: { institutionId: string; userId: string; status: string }) {
  const [state, action, isPending] = useActionState(setMembershipStatusAction, INITIAL_ADMIN_ACTION_STATE);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="institutionId" value={institutionId} />
      <input type="hidden" name="userId" value={userId} />
      <select name="status" defaultValue={status} className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs">
        <option value="pending">pending</option>
        <option value="verified">verified</option>
        <option value="rejected">rejected</option>
        <option value="suspended">suspended</option>
      </select>
      <button type="submit" disabled={isPending} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60">
        {isPending ? "Saving..." : "Update"}
      </button>
      {state.status === "error" ? <span className="text-xs text-danger">{state.message}</span> : null}
      {state.status === "success" ? <span className="text-xs text-success">{state.message}</span> : null}
    </form>
  );
}
