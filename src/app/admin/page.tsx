import type { Metadata } from "next";
import {
  Activity,
  Archive,
  ListChecks,
  MessageSquareQuote,
  Music2,
  Timer,
  Users,
  UsersRound,
} from "lucide-react";
import {
  AdminEmptyState,
  AdminStatCard,
  formatAdminDate,
} from "@/components/admin/admin-ui";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getAdminService } from "@/modules/admin/server/instance";

export const metadata: Metadata = { title: "Overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage(): Promise<React.ReactNode> {
  const overview = await getAdminService().getOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Operations"
        title="Platform overview"
        description="Read-only counts plus the most recent moderation and content actions."
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <AdminStatCard icon={UsersRound} label="Users" value={overview.userCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={Users} label="Groups" value={overview.groupCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={Archive} label="Archived groups" value={overview.archivedGroupCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={ListChecks} label="Tasks" value={overview.taskCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={Timer} label="Study sessions" value={overview.sessionCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={Music2} label="Active tracks" value={overview.activeMusicTrackCount.toLocaleString("en-GB")} />
        <AdminStatCard icon={MessageSquareQuote} label="Active messages" value={overview.activeMessageCount.toLocaleString("en-GB")} />
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Recent admin activity</h2>
        </div>

        {overview.recentAudit.length === 0 ? (
          <AdminEmptyState
            title="No admin actions yet"
            description="Moderation and content changes will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="pb-2 pr-4 font-semibold">When</th>
                  <th className="pb-2 pr-4 font-semibold">Operator</th>
                  <th className="pb-2 pr-4 font-semibold">Action</th>
                  <th className="pb-2 font-semibold">Target</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {overview.recentAudit.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-2.5 pr-4 whitespace-nowrap text-xs text-muted-foreground">
                      {formatAdminDate(entry.createdAt)}
                    </td>
                    <td className="py-2.5 pr-4 text-xs">{entry.actorEmail || entry.actorId}</td>
                    <td className="py-2.5 pr-4">
                      <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground">
                        {entry.action}
                      </span>
                    </td>
                    <td className="py-2.5 font-mono text-xs text-muted-foreground">
                      {entry.targetType}/{entry.targetId}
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
