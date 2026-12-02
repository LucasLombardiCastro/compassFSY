import { expect, test } from "@playwright/test";

test("public landing page renders", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Compass FSY/i);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("public information pages render", async ({ page }) => {
  await page.goto("/sobre");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

  await page.goto("/privacidade");
  await expect(
    page.getByRole("heading", { name: /política de privacidade/i })
  ).toBeVisible();
});

test("robots and sitemap are public", async ({ request }) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Sitemap:");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).toContain("<urlset");
});

test("health endpoint is public", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  await expect(response).toBeOK();
});
