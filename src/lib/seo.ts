import type { Metadata, MetadataRoute } from "next";

// Canonical origin for every public URL. Set NEXT_PUBLIC_SITE_URL in Vercel
// (Production) to override, but keep this fallback so the build and crawlers
// always see the real domain.
const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

export const SITE_URL = (
  configuredSiteUrl || "https://www.fsycompass.com.br"
).replace(/\/+$/, "");

export const SITE_NAME = "Compass FSY";
export const SITE_TITLE = "FSY Campinas 2027 — Planejador de atividades";
export const SITE_DESCRIPTION =
  "Organize a agenda e o planejamento das atividades do FSY Campinas 2027 (5 a 10 de fevereiro). Ferramenta independente para consultores e coordenadores, com modo visitante.";
export const SITE_LOCALE = "pt_BR";

const SOCIAL_IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: 'Cartaz do FSY Compass para a Sessão Campinas 2027, com o templo, o tema "Alegrar-se em Cristo" e a logo FSY.',
};

export const GITHUB_URL = "https://github.com/LucasLombardiCastro";
export const AUTHOR = {
  name: "Lucas Lombardi Castro",
  url: GITHUB_URL,
};

const FSY_EVENT = {
  name: "FSY Campinas 2027",
  startDate: "2027-02-05",
  endDate: "2027-02-10",
  city: "Campinas",
  region: "SP",
  country: "BR",
  description:
    "FSY Campinas 2027, de 5 a 10 de fevereiro de 2027, em Campinas (SP).",
};

export const DISCLAIMER =
  "Site independente, feito por voluntários. Não é um site oficial d'A Igreja de Jesus Cristo dos Santos dos Últimos Dias nem do FSY. Para informações oficiais e inscrições, consulte os canais oficiais do evento.";

export const PUBLIC_ROUTES = [
  {
    path: "/",
    changeFrequency: "weekly",
    priority: 1,
    lastModified: "2026-11-25",
  },
  {
    path: "/demo",
    changeFrequency: "weekly",
    priority: 0.9,
    lastModified: "2026-11-25",
  },
  {
    path: "/planejamento-fsy",
    changeFrequency: "monthly",
    priority: 0.8,
    lastModified: "2026-11-25",
  },
  {
    path: "/sobre",
    changeFrequency: "monthly",
    priority: 0.6,
    lastModified: "2026-11-25",
  },
] as const;

const PRIVATE_ROUTES = ["/dashboard", "/agenda", "/admin", "/api/"] as const;

export function absoluteUrl(path = "/") {
  if (/^https?:\/\//i.test(path)) return path;
  if (path === "/") return SITE_URL;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function buildSitemapEntries(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: route.lastModified,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}

export function buildRobotsConfig(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [...PRIVATE_ROUTES],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: SITE_URL,
  };
}

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}

export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const socialTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  const url = absoluteUrl(path);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: SITE_LOCALE,
      siteName: SITE_NAME,
      title: socialTitle,
      description,
      url,
      images: [SOCIAL_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [SOCIAL_IMAGE],
    },
  };
}

function organizationSchema() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl("/images/brand/fsy-logo-yellow.png"),
    description: SITE_DESCRIPTION,
    sameAs: [GITHUB_URL],
    founder: {
      "@type": "Person",
      name: AUTHOR.name,
      url: AUTHOR.url,
    },
  };
}

function websiteSchema() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: "pt-BR",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

function webApplicationSchema() {
  return {
    "@type": "WebApplication",
    "@id": `${SITE_URL}/#app`,
    name: SITE_NAME,
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    browserRequirements: "Requer JavaScript",
    inLanguage: "pt-BR",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "BRL",
    },
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

function eventSchema() {
  return {
    "@type": "Event",
    "@id": `${SITE_URL}/#event`,
    name: FSY_EVENT.name,
    description: FSY_EVENT.description,
    startDate: FSY_EVENT.startDate,
    endDate: FSY_EVENT.endDate,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    inLanguage: "pt-BR",
    location: {
      "@type": "Place",
      name: FSY_EVENT.city,
      address: {
        "@type": "PostalAddress",
        addressLocality: FSY_EVENT.city,
        addressRegion: FSY_EVENT.region,
        addressCountry: FSY_EVENT.country,
      },
    },
    image: [absoluteUrl("/images/brand/fsy-logo-yellow.png")],
    url: SITE_URL,
  };
}

export function faqSchema(items: { question: string; answer: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function jsonLdGraph(...nodes: Record<string, unknown>[]) {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}

export { eventSchema, organizationSchema, webApplicationSchema, websiteSchema };
