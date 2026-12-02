import type { Metadata } from "next";
import {
  AdminEmptyState,
  AdminSearchForm,
  formatAdminDate,
} from "@/components/admin/admin-ui";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getAdminService } from "@/modules/admin/server/instance";

export const metadata: Metadata = { title: "Users" };
export const dynamic = "force-dynamic";

interface AdminUsersPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps): Promise<React.ReactNode> {
  const query = readSearchParam(await searchParams);
  const users = await getAdminService().listUsers(query);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Users"
        title="Support lookup"
        description="Search by email, display name, or user id. Counts are read-only."
      />

      <AdminSearchForm
        action="/admin/users"
        defaultValue={query}
        placeholder="student@studyos.app or user id"
      />

      <Card className="space-y-4">
        {users.length === 0 ? (
          <AdminEmptyState
            title="No users found"
            description={query.length > 0 ? "Try a different search term." : "No profiles exist yet."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Email</th>
                  <th className="pb-2 pr-4 font-semibold">Name</th>
                  <th className="pb-2 pr-4 font-semibold">Tasks</th>
                  <th className="pb-2 pr-4 font-semibold">Sessions</th>
                  <th className="pb-2 pr-4 font-semibold">Groups</th>
                  <th className="pb-2 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{user.email || "—"}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{user.id}</p>
                    </td>
                    <td className="py-3 pr-4 text-muted-foreground">{user.displayName ?? "—"}</td>
                    <td className="py-3 pr-4">{user.taskCount}</td>
                    <td className="py-3 pr-4">{user.sessionCount}</td>
                    <td className="py-3 pr-4">{user.groupCount}</td>
                    <td className="py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {formatAdminDate(user.createdAt)}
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

function readSearchParam(params: Record<string, string | string[] | undefined>): string {
  const value = params.q;
  return typeof value === "string" ? value : "";
}
