import type { Metadata } from "next";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { MusicConnections } from "@/components/music/music-connections";
import { ThemePreference } from "@/components/settings/theme-preference";
import { StudyMusicSettings } from "@/components/settings/study-music-settings";
import { getContentService } from "@/modules/content/server/instance";

export const metadata: Metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage(): Promise<React.ReactNode> {
  const tracks = await getContentService().listMusicTracks();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings"
        title="Make StudyOS yours"
        description="Personalize how the app looks and sounds. Preferences are saved on this device."
      />
      <Card className="space-y-5">
        <ThemePreference />
      </Card>
      <Card className="space-y-5">
        <StudyMusicSettings trackCount={tracks.length} />
      </Card>
      <MusicConnections />
    </div>
  );
}
