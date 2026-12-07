import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { MembershipStatusForm } from "@/components/admin/membership-status-form";
import { AdminEmptyState, AdminStatCard } from "@/components/admin/admin-ui";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";
import { Building2, Users } from "lucide-react";

export const metadata: Metadata = { title: "Institution Admin" };
export const dynamic = "force-dynamic";

export default async function InstitutionAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const service = getInstitutionService();
  const managed = await service.getManagedInstitutionForUser({ id: user.id, email: user.email });
  if (!managed) notFound();

  const memberships = await service.listInstitutionMemberships({ id: user.id, email: user.email }, managed.institution.id);
  const pending = memberships.filter((m) => m.status === "pending").length;
  const verified = memberships.filter((m) => m.status === "verified").length;

  return (
    <main className="min-h-screen bg-background px-4 py-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <PageHeader
          eyebrow={managed.institution.shortName ?? "Institution"}
          title={managed.institution.name}
          description="Scoped institution administration. You can only manage this institution."
        />
        <div className="grid gap-3 sm:grid-cols-3">
          <AdminStatCard icon={Users} label="Members" value={String(memberships.length)} />
          <AdminStatCard icon={Users} label="Pending" value={String(pending)} />
          <AdminStatCard icon={Building2} label="Verified" value={String(verified)} />
        </div>
        <Card className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Memberships</h2>
            <p className="text-sm text-muted-foreground">Verify, reject, or suspend student memberships. Privileged role changes require platform admin.</p>
          </div>
          {memberships.length === 0 ? (
            <AdminEmptyState title="No memberships yet" description="Students who join this institution will appear here." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-2 pr-4 font-semibold">User</th>
                    <th className="pb-2 pr-4 font-semibold">Role</th>
                    <th className="pb-2 pr-4 font-semibold">Status</th>
                    <th className="pb-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {memberships.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-4 font-mono text-xs">{m.userId}</td>
                      <td className="py-3 pr-4 text-xs">{m.role}</td>
                      <td className="py-3 pr-4 text-xs">{m.status}</td>
                      <td className="py-3"><MembershipStatusForm institutionId={managed.institution.id} userId={m.userId} status={m.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </main>
  );
}
