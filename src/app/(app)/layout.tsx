import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getCurrentUser } from "@/lib/auth/session";
import { getContentService } from "@/modules/content/server/instance";
import { getInstitutionService } from "@/modules/institution/server/instance";

export const dynamic = "force-dynamic";

type AppLayoutProps = {
  readonly children: React.ReactNode;
};

export default async function AppLayout({ children }: AppLayoutProps): Promise<React.ReactNode> {
  const user = await getCurrentUser();

  if (user === null) {
    redirect("/login");
  }

  const userInitial = user.email.trim().charAt(0).toUpperCase() || "?";
  const [tracks, institution] = await Promise.all([
    getContentService().listMusicTracks(),
    getInstitutionService().getActiveInstitutionForUser(user.id),
  ]);
  return <AppShell userInitial={userInitial} tracks={tracks} institutionName={institution?.shortName ?? institution?.name ?? null}>{children}</AppShell>;
}
