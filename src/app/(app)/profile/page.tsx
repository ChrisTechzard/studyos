import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GraduationCap, LogOut, Mail, Settings2, ShieldCheck, UserRound } from "lucide-react";
import { signOutAction } from "@/app/login/actions";
import { AcademicProfileForm } from "@/components/profile/academic-profile-form";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { isAdminUser } from "@/lib/auth/admin";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

export default async function ProfilePage(): Promise<React.ReactNode> {
  const user = await getCurrentUser();

  if (user === null) {
    redirect("/login");
  }

  const institutionService = getInstitutionService();
  const [activeInstitution, memberships] = await Promise.all([
    institutionService.getActiveInstitutionForUser(user.id),
    institutionService.listMembershipsForUser(user.id).catch(() => []),
  ]);
  const activeMembership = activeInstitution
    ? memberships.find((m) => m.institutionId === activeInstitution.id) ?? null
    : null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Profile"
        title="Your academic identity"
        description="Identity comes from your verified session; study data is scoped to your account."
        action={
          <div className="flex flex-wrap gap-2">
            {isAdminUser(user) ? (
              <Link
                href="/admin"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Admin console
              </Link>
            ) : null}
            <Link
              href="/settings"
              className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              Preferences
            </Link>
          </div>
        }
      />
      <Card className="space-y-5">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
            <UserRound className="h-5 w-5 text-primary" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Account</h2>
            <p className="text-sm text-muted-foreground">Signed in with Supabase Auth</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 px-4 py-3">
          <Mail className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-sm">{user.email}</span>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 px-4 py-3">
          <GraduationCap className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <span className="text-sm">{activeInstitution ? `${activeInstitution.name}${activeInstitution.isDemo ? " (Demo)" : ""}` : "Independent learner / no active institution"}</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/onboarding" className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted">Change institution</Link>
          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium transition-colors hover:border-danger/40 hover:text-danger"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      </Card>

      {activeInstitution && activeMembership ? (
        <AcademicProfileForm institution={activeInstitution} membership={activeMembership} />
      ) : (
        <Card className="space-y-2">
          <h2 className="text-lg font-semibold">Academic profile</h2>
          <p className="text-sm text-muted-foreground">Select an institution to set your faculty, department, programme, level, year, and semester.</p>
          <Link href="/onboarding" className="inline-flex w-fit rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground">Go to onboarding</Link>
        </Card>
      )}
    </div>
  );
}
