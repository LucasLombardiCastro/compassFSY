import type { ReactNode } from "react";
import { getSessionUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";
import { AppHeader } from "@/components/app-header";

export async function AppShell({ children }: { children: ReactNode }) {
  const user = await getSessionUser();

  const displayName =
    user?.type === "COMPANY"
      ? user.companyName
      : user?.fullName ?? "Liderança";

  const isStaff = user?.type === "PROFILE" && user.role === "STAFF";

  return (
    <div className="min-h-dvh">
      <AppHeader
        displayName={displayName}
        isStaff={isStaff}
        logoutAction={logout}
      />
      <main className="container max-w-5xl py-6 md:py-8">{children}</main>
    </div>
  );
}
