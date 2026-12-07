"use client";

import Link from "next/link";
import { CalendarDays, GraduationCap, Search, Settings } from "lucide-react";

type TopbarProps = {
  readonly userInitial: string;
  readonly institutionName?: string | null;
};

export function Topbar({ userInitial, institutionName = null }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/60 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="group flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/25 transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-[18px] w-[18px]" aria-hidden="true" />
          </div>
          <div className="leading-none">
            <p className="text-base font-bold tracking-tight text-foreground">StudyOS</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">{institutionName ?? "Learn smarter"}</p>
          </div>
        </Link>

        <div className="hidden items-center gap-2 rounded-xl border border-border bg-surface/50 px-3 py-2 text-sm text-muted-foreground md:flex md:w-72 lg:w-96">
          <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Search courses, groups, notes...</span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            aria-label="Search"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
          <Link
            href="/calendar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Calendar"
          >
            <CalendarDays className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
          <Link
            href="/settings"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface/50 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label="Settings"
          >
            <Settings className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
          <Link
            href="/profile"
            aria-label="Open profile"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent text-sm font-bold text-white shadow-md shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {userInitial}
          </Link>
        </div>
      </div>
    </header>
  );
}
