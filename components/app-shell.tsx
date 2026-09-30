import type { ReactNode } from "react";

import { logout } from "@/app/actions/auth";
import { AppHeader } from "@/components/app-header";
import { GuestBanner } from "@/components/guest/guest-banner";
import { GuestWelcome } from "@/components/guest/guest-welcome";
import { getSessionUser, isAdminRole } from "@/lib/auth";
import { GUEST_DISPLAY_NAME } from "@/lib/constants";

export async function AppShell({ children }: { children: ReactNode }) {
  const user = await getSessionUser();

  const isGuest = user?.type === "GUEST";

  const displayName = isGuest
    ? GUEST_DISPLAY_NAME
    : user?.type === "COMPANY"
      ? user.companyName
      : (user?.fullName ?? "Liderança");

  const isAdmin =
    isGuest || (user?.type === "PROFILE" && isAdminRole(user.role));

  return (
    <div className="min-h-dvh">
      <AppHeader
        displayName={displayName}
        isAdmin={isAdmin}
        isGuest={isGuest}
        logoutAction={logout}
      />
      {isGuest && <GuestBanner />}
      <main className="container max-w-5xl py-6 md:py-10">{children}</main>
      {isGuest && <GuestWelcome />}
    </div>
  );
}
