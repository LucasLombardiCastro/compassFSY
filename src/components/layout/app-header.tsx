"use client";

import { motion } from "framer-motion";
import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { ThemeToggle } from "@/components/layout/theme-toggle";
import { MiniTemple } from "@/components/shared/brand-logos";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  displayName: string;
  isAdmin: boolean;
  isGuest?: boolean;
  logoutAction: () => Promise<void>;
}

export function AppHeader({
  displayName,
  isAdmin,
  isGuest = false,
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
      <div className="container flex h-16 max-w-5xl items-center justify-between">
        <div className="flex items-center gap-3 sm:gap-6">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="shadow-pop flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl">
              <MiniTemple className="h-full w-full rounded-xl object-cover" />
            </span>
            <span className="text-lg tracking-tight text-foreground">
              <span className="font-extrabold">Compass FSY</span>
              <span className="ml-1.5 font-light text-muted-foreground">
                Campinas
              </span>
            </span>
          </Link>
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map(({ href, label }) => {
              const active = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "relative px-3.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "text-brand-cyanStrong"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                  {active && (
                    <motion.span
                      layoutId="nav-underline-desktop"
                      className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-brand-cyanStrong"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 32,
                      }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {isGuest ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-cyan/20 px-3 py-1.5 text-xs font-bold text-foreground">
              <span className="hidden sm:inline">{displayName}</span>
              <span className="sm:hidden">Visitante</span>
            </span>
          ) : (
            <span className="hidden text-sm text-muted-foreground sm:block">
              {displayName}
            </span>
          )}
          <ThemeToggle />
          <form action={logoutAction}>
            <Button
              variant="ghost"
              size="icon"
              type="submit"
              title={isGuest ? "Sair do modo visitante" : "Sair"}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      <nav className="flex items-center gap-1 overflow-x-auto px-4 pb-2 sm:hidden">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "relative flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2 text-sm",
                active
                  ? "font-semibold text-brand-cyanStrong"
                  : "text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
              {active && (
                <motion.span
                  layoutId="nav-underline-mobile"
                  className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-brand-cyanStrong"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
