"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Brain,
  LayoutDashboard,
  UserRound,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Home", icon: LayoutDashboard },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/groups", label: "Groups", icon: Users },
  { href: "/ai", label: "AI", icon: Brain },
  { href: "/profile", label: "Profile", icon: UserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[max(0.6rem,env(safe-area-inset-bottom))]"
    >
      <div className="relative mx-auto max-w-sm">
        <div className="pointer-events-none absolute inset-x-10 bottom-2 h-8 rounded-full bg-primary/20 blur-2xl" aria-hidden="true" />
        <div className="relative rounded-full border border-border/40 bg-background/25 px-2 py-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop-blur-xl">
          <div className="pointer-events-none absolute inset-x-8 -top-px h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" aria-hidden="true" />
          <ul className="flex items-center justify-around">
            {navItems.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <li key={href} className="relative flex flex-1 justify-center">
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex flex-col items-center gap-0.5 rounded-xl px-2 py-1 transition-all duration-300",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    )}
                  >
                    <span
                      className={cn(
                        "relative flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ease-out",
                        active
                          ? "-translate-y-4 bg-gradient-to-br from-primary to-accent text-white shadow-lg shadow-primary/35"
                          : "text-muted-foreground group-hover:text-foreground",
                      )}
                    >
                      {active ? (
                        <span
                          className="absolute inset-0 rounded-full bg-primary/30 blur-md motion-safe:animate-pulse"
                          aria-hidden="true"
                        />
                      ) : null}
                      <Icon className="relative h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-medium leading-none transition-all duration-300",
                        active ? "text-primary" : "text-muted-foreground/80 group-hover:text-foreground",
                      )}
                    >
                      {label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </nav>
  );
}
