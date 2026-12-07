"use client";
import { useActionState } from "react";
import { createAcademicUnitAction } from "@/app/institution/actions";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { ActionFeedback } from "@/components/study/action-feedback";

export function AcademicUnitForm({ institutionId }: { institutionId: string }) {
  const [state, action, isPending] = useActionState(createAcademicUnitAction, INITIAL_ADMIN_ACTION_STATE);
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <input type="hidden" name="institutionId" value={institutionId} />
      <label className="space-y-1 text-sm"><span className="font-medium">Type</span>
        <select name="kind" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm">
          <option value="faculty">Faculty / School</option>
          <option value="department">Department</option>
          <option value="programme">Programme</option>
        </select>
      </label>
      <label className="space-y-1 text-sm"><span className="font-medium">Name</span>
        <input name="name" required className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm" />
      </label>
      <label className="space-y-1 text-sm"><span className="font-medium">Faculty ID (for department)</span>
        <input name="facultyId" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm" placeholder="optional" />
      </label>
      <label className="space-y-1 text-sm"><span className="font-medium">Department ID (for programme)</span>
        <input name="departmentId" className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm" placeholder="optional" />
      </label>
      <div className="sm:col-span-2"><ActionFeedback state={state} /></div>
      <div className="sm:col-span-2"><button type="submit" disabled={isPending} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">{isPending ? "Saving..." : "Add academic unit"}</button></div>
    </form>
  );
}
