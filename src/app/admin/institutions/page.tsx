import type { Metadata } from "next";
import { Building2 } from "lucide-react";
import { AdminEmptyState, AdminStatCard } from "@/components/admin/admin-ui";
import { AssignInstitutionAdminForm, CreateInstitutionForm, InstitutionStatusForm } from "@/components/admin/institution-actions";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { requireAdminPage } from "@/lib/auth/admin";
import { getInstitutionService } from "@/modules/institution/server/instance";

export const metadata: Metadata = { title: "Institutions" };
export const dynamic = "force-dynamic";

export default async function AdminInstitutionsPage() {
  const user = await requireAdminPage();
  const institutions = await getInstitutionService().listAllInstitutions({ id: user.id, email: user.email });

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Platform" title="Institutions" description="Register and manage institution tenants. Demo data must be clearly marked." />
      <div className="grid gap-3 sm:grid-cols-3">
        <AdminStatCard icon={Building2} label="Institutions" value={String(institutions.length)} />
        <AdminStatCard icon={Building2} label="Active" value={String(institutions.filter((i) => i.status === "active").length)} />
        <AdminStatCard icon={Building2} label="Demo" value={String(institutions.filter((i) => i.isDemo).length)} />
      </div>
      <CreateInstitutionForm />
      <Card className="space-y-4">
        <h2 className="text-lg font-semibold">All institutions</h2>
        {institutions.length === 0 ? (
          <AdminEmptyState title="No institutions yet" description="Create a demo or real institution to start multi-tenant onboarding." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Name</th>
                  <th className="pb-2 pr-4 font-semibold">Slug</th>
                  <th className="pb-2 pr-4 font-semibold">Status</th>
                  <th className="pb-2 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {institutions.map((institution) => (
                  <tr key={institution.id}>
                    <td className="py-3 pr-4">
                      <div className="font-medium">{institution.name}</div>
                      <div className="text-xs text-muted-foreground">{institution.shortName ?? "—"} {institution.isDemo ? "· DEMO" : ""}</div>
                    </td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted-foreground">{institution.slug}</td>
                    <td className="py-3 pr-4 text-xs">{institution.status}</td>
                    <td className="py-3">
                      <InstitutionStatusForm institutionId={institution.id} status={institution.status} />
                      <AssignInstitutionAdminForm institutionId={institution.id} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
