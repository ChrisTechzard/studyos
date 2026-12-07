"use client";

import { useActionState } from "react";
import { Building2 } from "lucide-react";
import { assignInstitutionAdminAction, createInstitutionAction, setInstitutionStatusAction } from "@/app/admin/institutions/actions";
import { ActionFeedback } from "@/components/study/action-feedback";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { Card } from "@/components/ui/card";

export function CreateInstitutionForm() {
  const [state, action, isPending] = useActionState(createInstitutionAction, INITIAL_ADMIN_ACTION_STATE);
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Create institution</h2>
        <p className="text-sm text-muted-foreground">Platform operator only. Demo institutions are clearly marked.</p>
      </div>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Name</span>
          <input name="name" required className="w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Slug</span>
          <input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="demo-university" className="w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="space-y-1.5 text-sm">
          <span className="font-medium">Short name</span>
          <input name="shortName" className="w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        </label>
        <label className="flex items-center gap-2 pt-7 text-sm">
          <input type="checkbox" name="isDemo" className="h-4 w-4" />
          <span>Demo institution</span>
        </label>
        <div className="sm:col-span-2">
          <ActionFeedback state={state} />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={isPending} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            <Building2 className="h-4 w-4" aria-hidden="true" />
            {isPending ? "Creating..." : "Create institution"}
          </button>
        </div>
      </form>
    </Card>
  );
}

export function InstitutionStatusForm({ institutionId, status }: { institutionId: string; status: string }) {
  const [state, action, isPending] = useActionState(setInstitutionStatusAction, INITIAL_ADMIN_ACTION_STATE);
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="institutionId" value={institutionId} />
      <select name="status" defaultValue={status} className="rounded-lg border border-border bg-background px-2 py-1.5 text-xs">
        <option value="pending">pending</option>
        <option value="active">active</option>
        <option value="suspended">suspended</option>
        <option value="rejected">rejected</option>
      </select>
      <button type="submit" disabled={isPending} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60">
        {isPending ? "Saving..." : "Update"}
      </button>
      {state.status === "error" ? <span className="text-xs text-danger">{state.message}</span> : null}
      {state.status === "success" ? <span className="text-xs text-success">{state.message}</span> : null}
    </form>
  );
}

export function AssignInstitutionAdminForm({ institutionId }: { institutionId: string }) {
  const [state, action, isPending] = useActionState(assignInstitutionAdminAction, INITIAL_ADMIN_ACTION_STATE);
  return (
    <form action={action} className="mt-2 flex flex-wrap items-center gap-2">
      <input type="hidden" name="institutionId" value={institutionId} />
      <input name="userId" required placeholder="User ID (UUID)" className="w-72 rounded-lg border border-border bg-background px-2 py-1.5 text-xs" />
      <button type="submit" disabled={isPending} className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-muted disabled:opacity-60">
        {isPending ? "Assigning..." : "Assign admin"}
      </button>
      {state.status === "error" ? <span className="text-xs text-danger">{state.message}</span> : null}
      {state.status === "success" ? <span className="text-xs text-success">{state.message}</span> : null}
    </form>
  );
}

