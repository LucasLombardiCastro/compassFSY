"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  displayName: string;
  isAdmin: boolean;
  logoutAction: () => Promise<void>;
}

export function AppHeader({
  displayName,
  isAdmin,
  logoutAction,
}: AppHeaderProps) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/agenda", label: "Agenda", icon: CalendarDays },
  ];

  if (isAdmin) {
    links.push({ href: "/admin", label: "Admin", icon: ShieldCheck });
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="container max-w-5xl flex h-16 items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="brand-gradient relative flex h-9 w-9 items-center justify-center rounded-xl font-display text-lg font-black text-white shadow-pop">
              F
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-brand-magenta ring-2 ring-background" />
            </span>
            <span className="text-lg tracking-tight text-foreground">
              <span className="font-extrabold">FSY</span>
              <span className="ml-1.5 font-light text-muted-foreground">
                Planner
              </span>
            </span>
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            {links.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-brand-cyanStrong after:absolute after:inset-x-3 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-cyanStrong"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:block text-sm text-muted-foreground">
            {displayName}
          </span>
          <form action={logoutAction}>
            <Button variant="ghost" size="icon" type="submit" title="Sair">
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      <nav className="sm:hidden flex items-center gap-1 overflow-x-auto px-4 pb-2">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex items-center gap-1.5 px-3.5 py-2 text-sm whitespace-nowrap",
                active
                  ? "font-semibold text-brand-cyanStrong after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand-cyanStrong"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
