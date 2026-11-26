import type { Metadata } from "next";

import { LandingPage } from "@/features/marketing/components/landing-page";
import { pageMetadata, SITE_DESCRIPTION } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FSY Campinas 2027 — Planejador de atividades | Compass FSY",
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return <LandingPage />;
}
