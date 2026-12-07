import { redirect } from "next/navigation";
import { OnboardingForm } from "@/components/auth/onboarding-form";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";
import type { Institution } from "@/modules/institution/domain";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  let institutions: readonly Institution[] = [];
  try {
    institutions = await getInstitutionService().listActiveInstitutions();
  } catch {
    institutions = [];
  }
  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Welcome to StudyOS</p>
          <h1 className="text-3xl font-bold tracking-tight">Set up your study environment</h1>
          <p className="text-sm text-muted-foreground">Choose your institution for a personalized experience, or continue as an independent learner.</p>
        </div>
        <OnboardingForm institutions={institutions} />
      </div>
    </main>
  );
}
