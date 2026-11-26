import type { Metadata } from "next";
import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";

// Authenticated pages must never be indexed: they are private, thin from a
// crawler's point of view (the login redirects anonymous visitors), and may
// eventually render personal data.
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: { children: ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
