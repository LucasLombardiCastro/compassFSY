import { describe, expect, it } from "vitest";

import {
  absoluteUrl,
  buildRobotsConfig,
  buildSitemapEntries,
  pageMetadata,
  PUBLIC_ROUTES,
  SITE_URL,
} from "./seo";

describe("seo", () => {
  it("builds absolute URLs from paths and preserves external URLs", () => {
    expect(absoluteUrl("/sobre")).toBe(`${SITE_URL}/sobre`);
    expect(absoluteUrl("sobre")).toBe(`${SITE_URL}/sobre`);
    expect(absoluteUrl("https://example.com/x")).toBe("https://example.com/x");
  });

  it("emits a sitemap with public pages only", () => {
    const entries = buildSitemapEntries();
    const urls = entries.map((entry) => entry.url);

    expect(entries).toHaveLength(PUBLIC_ROUTES.length);
    expect(urls).toContain(SITE_URL);
    expect(urls).toContain(`${SITE_URL}/sobre`);

    for (const privatePath of ["/dashboard", "/agenda", "/admin", "/api"]) {
      expect(urls.some((url) => url.includes(privatePath))).toBe(false);
    }
  });

  it("blocks private routes in robots and points at the sitemap", () => {
    const robots = buildRobotsConfig();
    const rules = Array.isArray(robots.rules) ? robots.rules : [robots.rules];
    const disallow = rules.flatMap((rule) =>
      Array.isArray(rule.disallow)
        ? rule.disallow
        : rule.disallow
          ? [rule.disallow]
          : []
    );

    expect(disallow).toEqual(
      expect.arrayContaining(["/dashboard", "/agenda", "/admin", "/api/"])
    );
    expect(robots.sitemap).toBe(absoluteUrl("/sitemap.xml"));
  });

  it("sets a canonical URL and social title on page metadata", () => {
    const metadata = pageMetadata({
      title: "Sobre",
      description: "Página sobre o projeto.",
      path: "/sobre",
    });

    expect(metadata.description).toBe("Página sobre o projeto.");
    expect(metadata.alternates?.canonical).toBe(absoluteUrl("/sobre"));
    expect(metadata.openGraph?.title).toBe("Sobre · Compass FSY");
  });
});
