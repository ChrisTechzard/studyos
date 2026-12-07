import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Building2, Users } from "lucide-react";
import { AcademicUnitForm } from "@/components/admin/academic-unit-form";
import { MembershipStatusForm } from "@/components/admin/membership-status-form";
import { AdminEmptyState, AdminStatCard } from "@/components/admin/admin-ui";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getCurrentUser } from "@/lib/auth/session";
import { getInstitutionService } from "@/modules/institution/server/instance";

export const metadata: Metadata = { title: "Institution Admin" };
export const dynamic = "force-dynamic";

export default async function InstitutionAdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const service = getInstitutionService();
  const managed = await service.getManagedInstitutionForUser({ id: user.id, email: user.email });
  if (!managed) notFound();

  const [memberships, structure] = await Promise.all([
    service.listInstitutionMemberships({ id: user.id, email: user.email }, managed.institution.id),
    service.listAcademicStructure(managed.institution.id),
  ]);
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
            <h2 className="text-lg font-semibold">Academic structure</h2>
            <p className="text-sm text-muted-foreground">Create faculties/schools, departments, and programmes for this institution.</p>
          </div>
          <AcademicUnitForm institutionId={managed.institution.id} />
          <div className="grid gap-4 md:grid-cols-3">
            <div><h3 className="mb-2 text-sm font-semibold">Faculties</h3><ul className="space-y-1 text-xs text-muted-foreground">{structure.faculties.map((f) => <li key={f.id} className="rounded border border-border px-2 py-1">{f.name}<div className="font-mono text-[10px]">{f.id}</div></li>)}{structure.faculties.length===0?<li>None yet</li>:null}</ul></div>
            <div><h3 className="mb-2 text-sm font-semibold">Departments</h3><ul className="space-y-1 text-xs text-muted-foreground">{structure.departments.map((d) => <li key={d.id} className="rounded border border-border px-2 py-1">{d.name}<div className="font-mono text-[10px]">{d.id}</div></li>)}{structure.departments.length===0?<li>None yet</li>:null}</ul></div>
            <div><h3 className="mb-2 text-sm font-semibold">Programmes</h3><ul className="space-y-1 text-xs text-muted-foreground">{structure.programmes.map((p) => <li key={p.id} className="rounded border border-border px-2 py-1">{p.name}<div className="font-mono text-[10px]">{p.id}</div></li>)}{structure.programmes.length===0?<li>None yet</li>:null}</ul></div>
          </div>
        </Card>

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
