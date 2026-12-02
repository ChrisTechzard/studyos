import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  AdminEmptyState,
  AdminSearchForm,
  formatAdminDate,
} from "@/components/admin/admin-ui";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getAdminService } from "@/modules/admin/server/instance";

export const metadata: Metadata = { title: "Groups" };
export const dynamic = "force-dynamic";

interface AdminGroupsPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminGroupsPage({
  searchParams,
}: AdminGroupsPageProps): Promise<React.ReactNode> {
  const query = readSearchParam(await searchParams);
  const groups = await getAdminService().listGroups(query);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Groups"
        title="Community moderation"
        description="Search by name, handle, owner email, or group id. Open a group to archive or restore it."
      />

      <AdminSearchForm
        action="/admin/groups"
        defaultValue={query}
        placeholder="algorithms-circle or owner@studyos.app"
      />

      <Card className="space-y-4">
        {groups.length === 0 ? (
          <AdminEmptyState
            title="No groups found"
            description={query.length > 0 ? "Try a different search term." : "No groups exist yet."}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Group</th>
                  <th className="pb-2 pr-4 font-semibold">Owner</th>
                  <th className="pb-2 pr-4 font-semibold">Members</th>
                  <th className="pb-2 pr-4 font-semibold">Status</th>
                  <th className="pb-2 pr-4 font-semibold">Created</th>
                  <th className="pb-2 font-semibold">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {groups.map((group) => (
                  <tr key={group.id}>
                    <td className="py-3 pr-4">
                      <Link href={`/admin/groups/${group.id}`} className="font-medium hover:text-primary">
                        {group.name}
                      </Link>
                      <p className="text-[10px] text-muted-foreground">@{group.handle}</p>
                    </td>
                    <td className="py-3 pr-4 text-xs text-muted-foreground">{group.ownerEmail || "—"}</td>
                    <td className="py-3 pr-4">{group.memberCount}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={
                          group.archivedAt === null
                            ? "rounded-full bg-success/10 px-2 py-1 text-[10px] font-semibold text-success"
                            : "rounded-full bg-danger/10 px-2 py-1 text-[10px] font-semibold text-danger"
                        }
                      >
                        {group.archivedAt === null ? "Active" : "Archived"}
                      </span>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatAdminDate(group.createdAt)}
                    </td>
                    <td className="py-3">
                      <Link
                        href={`/admin/groups/${group.id}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
                        aria-label={`Open ${group.name}`}
                      >
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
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
