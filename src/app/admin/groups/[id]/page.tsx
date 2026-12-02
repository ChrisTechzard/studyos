import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { formatAdminDate } from "@/components/admin/admin-ui";
import { GroupModerationForm } from "@/components/admin/group-moderation-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { AdminNotFoundError } from "@/modules/admin/errors";
import type { AdminGroupDetail } from "@/modules/admin/domain";
import { getAdminService } from "@/modules/admin/server/instance";

export const metadata: Metadata = { title: "Group detail" };
export const dynamic = "force-dynamic";

interface AdminGroupDetailPageProps {
  readonly params: Promise<{ readonly id: string }>;
}

export default async function AdminGroupDetailPage({
  params,
}: AdminGroupDetailPageProps): Promise<React.ReactNode> {
  const { id } = await params;
  let detail: AdminGroupDetail;

  try {
    detail = await getAdminService().getGroupDetail(id);
  } catch (error: unknown) {
    if (error instanceof AdminNotFoundError) {
      notFound();
    }
    throw error;
  }

  const { group, members } = detail;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Group detail"
        title={group.name}
        description={`@${group.handle} · owned by ${group.ownerEmail || group.ownerId}`}
        action={
          <Link
            href="/admin/groups"
            className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All groups
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <Card className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <DetailItem label="Status" value={group.archivedAt === null ? "Active" : "Archived"} />
            <DetailItem label="Members" value={String(group.memberCount)} />
            <DetailItem label="Created" value={formatAdminDate(group.createdAt)} />
            <DetailItem
              label="Archived"
              value={group.archivedAt === null ? "—" : formatAdminDate(group.archivedAt)}
            />
            <DetailItem label="Owner email" value={group.ownerEmail || "—"} />
            <DetailItem label="Group id" value={group.id} mono />
          </div>
        </Card>

        <Card className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Moderation</h2>
            <p className="text-sm text-muted-foreground">
              Archived groups disappear from student lists, detail pages, and invite joins. Data is kept.
            </p>
          </div>
          <GroupModerationForm groupId={group.id} archived={group.archivedAt !== null} />
        </Card>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">Members</h2>
          <span className="text-xs text-muted-foreground">{members.length} total</span>
        </div>
        {members.length === 0 ? (
          <p className="text-sm text-muted-foreground">No members recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">Member</th>
                  <th className="pb-2 pr-4 font-semibold">Role</th>
                  <th className="pb-2 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {members.map((member) => (
                  <tr key={member.userId}>
                    <td className="py-3 pr-4">
                      <p className="font-medium">{member.email || member.userId}</p>
                      <p className="font-mono text-[10px] text-muted-foreground">{member.userId}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3 whitespace-nowrap text-xs text-muted-foreground">
                      {formatAdminDate(member.joinedAt)}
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

function DetailItem({
  label,
  value,
  mono = false,
}: {
  readonly label: string;
  readonly value: string;
  readonly mono?: boolean;
}) {
  return (
    <div className="rounded-xl border border-border bg-muted/20 px-3 py-2.5">
      <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={mono ? "mt-1 break-all font-mono text-xs" : "mt-1 text-sm font-medium"}>{value}</p>
    </div>
  );
}
