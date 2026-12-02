import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, GraduationCap, ShieldCheck } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdminPage } from "@/lib/auth/admin";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | StudyOS Admin",
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  readonly children: React.ReactNode;
}): Promise<React.ReactNode> {
  await requireAdminPage();

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link href="/admin" className="group flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/25">
                <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
              </div>
              <div className="leading-none">
                <p className="text-base font-bold tracking-tight text-foreground">StudyOS</p>
                <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Admin console</p>
              </div>
            </Link>
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Operator
              </span>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to app
              </Link>
            </div>
          </div>
          <AdminNav />
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
