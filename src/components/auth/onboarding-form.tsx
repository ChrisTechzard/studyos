"use client";

import { useActionState } from "react";
import { GraduationCap, School } from "lucide-react";
import { independentLearnerAction, joinInstitutionAction } from "@/app/onboarding/actions";
import { Card } from "@/components/ui/card";
import type { Institution } from "@/modules/institution/domain";

type OnboardingState = { status: "idle" | "error"; message?: string };
const INITIAL_ONBOARDING_STATE: OnboardingState = { status: "idle" };

export function OnboardingForm({ institutions }: { institutions: readonly Institution[] }) {
  const [state, action, isPending] = useActionState(joinInstitutionAction, INITIAL_ONBOARDING_STATE);
  return (
    <div className="space-y-6">
      <Card className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">Select your institution</h2>
          <p className="text-sm text-muted-foreground">This personalizes StudyOS for your school. You can change it later.</p>
        </div>
        {institutions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active institutions are available yet. You can continue as an independent learner.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {institutions.map((inst) => (
              <form key={inst.id} action={action}>
                <input type="hidden" name="institutionId" value={inst.id} />
                <button type="submit" disabled={isPending} className="w-full rounded-2xl border border-border bg-surface/50 p-4 text-left transition-colors hover:bg-muted/40 disabled:opacity-60">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><School className="h-5 w-5" /></div>
                    <div>
                      <p className="font-medium">{inst.name}</p>
                      <p className="text-xs text-muted-foreground">{inst.shortName ?? inst.slug}{inst.isDemo ? " · Demo" : ""}</p>
                    </div>
                  </div>
                </button>
              </form>
            ))}
          </div>
        )}
        {state.status === "error" ? <p className="text-sm text-danger">{state.message}</p> : null}
      </Card>
      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-semibold">Not affiliated with an institution?</h2>
          <p className="text-sm text-muted-foreground">Use StudyOS as an independent learner.</p>
        </div>
        <form action={independentLearnerAction}>
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted">
            <GraduationCap className="h-4 w-4" /> Continue independently
          </button>
        </form>
      </Card>
    </div>
  );
}
