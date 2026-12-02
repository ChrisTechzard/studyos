import type { Metadata } from "next";
import { MessageSquareQuote, Music2 } from "lucide-react";
import {
  AdminEmptyState,
  formatAdminDate,
} from "@/components/admin/admin-ui";
import { ContentToggleForm } from "@/components/admin/content-toggle-form";
import { CreateMotivationMessageForm } from "@/components/admin/create-motivation-message-form";
import { CreateMusicTrackForm } from "@/components/admin/create-music-track-form";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { getAdminService } from "@/modules/admin/server/instance";

export const metadata: Metadata = { title: "Content" };
export const dynamic = "force-dynamic";

export default async function AdminContentPage(): Promise<React.ReactNode> {
  const service = getAdminService();
  const [tracks, messages] = await Promise.all([
    service.listMusicTracks(),
    service.listMotivationMessages(),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Content"
        title="Music and motivation"
        description="Active rows are published to the student app. Deactivating keeps the row for later."
      />

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Music2 className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Study music</h2>
          <span className="text-xs text-muted-foreground">
            {tracks.filter((track) => track.active).length} active of {tracks.length}
          </span>
        </div>

        <Card>
          {tracks.length === 0 ? (
            <AdminEmptyState
              title="No managed tracks yet"
              description="The student app falls back to the built-in library until a track is added."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="text-[10px] uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="pb-2 pr-4 font-semibold">Track</th>
                    <th className="pb-2 pr-4 font-semibold">Mood</th>
                    <th className="pb-2 pr-4 font-semibold">Order</th>
                    <th className="pb-2 pr-4 font-semibold">Status</th>
                    <th className="pb-2 pr-4 font-semibold">Created</th>
                    <th className="pb-2 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {tracks.map((track) => (
                    <tr key={track.id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{track.title}</p>
                        <p className="text-[10px] text-muted-foreground">{track.artist} · {track.id}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">{track.mood}</td>
                      <td className="py-3 pr-4 text-xs">{track.sortOrder}</td>
                      <td className="py-3 pr-4">
                        <StatusBadge active={track.active} />
                      </td>
                      <td className="py-3 pr-4 whitespace-nowrap text-xs text-muted-foreground">
                        {formatAdminDate(track.createdAt)}
                      </td>
                      <td className="py-3">
                        <ContentToggleForm kind="music" id={track.id} active={track.active} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <CreateMusicTrackForm />
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <MessageSquareQuote className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Motivation messages</h2>
          <span className="text-xs text-muted-foreground">
            {messages.filter((message) => message.active).length} active of {messages.length}
          </span>
        </div>

        <Card>
          {messages.length === 0 ? (
            <AdminEmptyState
              title="No managed messages yet"
              description="The ticker falls back to the built-in messages until one is added."
            />
          ) : (
            <ul className="divide-y divide-border/60">
              {messages.map((message) => (
                <li key={message.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{message.message}</p>
                    <p className="text-[10px] text-muted-foreground">
                      Order {message.sortOrder} · added {formatAdminDate(message.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge active={message.active} />
                    <ContentToggleForm kind="message" id={message.id} active={message.active} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <CreateMotivationMessageForm />
      </div>
    </div>
  );
}

function StatusBadge({ active }: { readonly active: boolean }) {
  return (
    <span
      className={
        active
          ? "rounded-full bg-success/10 px-2 py-1 text-[10px] font-semibold text-success"
          : "rounded-full bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground"
      }
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}
