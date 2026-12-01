import { BottomNav } from "@/components/layout/bottom-nav";
import { Topbar } from "@/components/layout/topbar";
import { BackgroundMusicPlayer } from "@/components/music/background-music-player";

type AppShellProps = {
  readonly children: React.ReactNode;
  readonly userInitial: string;
};

export function AppShell({ children, userInitial }: AppShellProps) {
  return (
    <div className="min-h-screen bg-background">
      <Topbar userInitial={userInitial} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-24 sm:px-6 lg:px-8">
        {children}
      </main>
      <BackgroundMusicPlayer />
      <BottomNav />
    </div>
  );
}
