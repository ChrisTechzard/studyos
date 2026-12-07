import { BottomNav } from "@/components/layout/bottom-nav";
import { Topbar } from "@/components/layout/topbar";
import { BackgroundMusicPlayer } from "@/components/music/background-music-player";
import type { MusicTrack } from "@/lib/music/tracks";

type AppShellProps = {
  readonly children: React.ReactNode;
  readonly userInitial: string;
  readonly tracks: readonly MusicTrack[];
  readonly institutionName?: string | null;
};

export function AppShell({ children, userInitial, tracks, institutionName = null }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <Topbar userInitial={userInitial} institutionName={institutionName} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">
        {children}
      </main>
      <BackgroundMusicPlayer tracks={tracks} />
      <BottomNav />
    </div>
  );
}
