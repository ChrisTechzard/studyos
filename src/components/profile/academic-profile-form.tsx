"use client";

import { useActionState } from "react";
import { INITIAL_ADMIN_ACTION_STATE } from "@/components/admin/action-state";
import { updateAcademicProfileAction } from "@/app/(app)/profile/actions";
import { ActionFeedback } from "@/components/study/action-feedback";
import { Card } from "@/components/ui/card";
import type { Institution, InstitutionMembership } from "@/modules/institution/domain";

const FIELDS = [
  { name: "faculty", label: "Faculty / School" },
  { name: "department", label: "Department" },
  { name: "programme", label: "Programme" },
  { name: "academicLevel", label: "Level (e.g. 100, 200)" },
  { name: "academicYear", label: "Academic year" },
  { name: "semester", label: "Semester" },
] as const;

export function AcademicProfileForm({ institution, membership }: { institution: Institution; membership: InstitutionMembership }) {
  const [state, action, isPending] = useActionState(updateAcademicProfileAction, INITIAL_ADMIN_ACTION_STATE);
  const values = membership as unknown as Record<string, string | null>;
  return (
    <Card className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Academic profile</h2>
        <p className="text-sm text-muted-foreground">{institution.name} {institution.isDemo ? "(Demo)" : ""} · membership: {membership.status}</p>
      </div>
      <form action={action} className="grid gap-3 sm:grid-cols-2">
        <input type="hidden" name="institutionId" value={institution.id} />
        {FIELDS.map((field) => (
          <label key={field.name} className="space-y-1.5 text-sm">
            <span className="font-medium">{field.label}</span>
            <input name={field.name} defaultValue={(values[field.name] as string | null) ?? ""} className="w-full rounded-xl border border-border bg-background/60 px-3 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          </label>
        ))}
        <div className="sm:col-span-2"><ActionFeedback state={state} /></div>
        <div className="sm:col-span-2">
          <button type="submit" disabled={isPending} className="rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-60">
            {isPending ? "Saving..." : "Save academic profile"}
          </button>
        </div>
      </form>
    </Card>
  );
}
