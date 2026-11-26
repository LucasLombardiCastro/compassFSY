// Shared settings for the load scenarios.
//
// These scripts run inside k6 (never inside the Next.js app). k6 exposes
// process environment variables through the global `__ENV` object.

export const DEFAULT_BASE_URL = "http://localhost:3000";

export const SUMMARY_TREND_STATS = [
  "avg",
  "min",
  "med",
  "p(90)",
  "p(95)",
  "p(99)",
  "max",
];

export function baseUrl() {
  return (__ENV.BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
}

export function requiredEnv(name, hint) {
  const value = __ENV[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}.${hint ? ` ${hint}` : ""}`.trim()
    );
  }
  return value;
}

// Simulates reading time between page views. With 200 VUs this yields roughly
// 15-25 requests/s, the realistic "200 people browsing at once" profile.
export function thinkTimeSeconds() {
  return 8 + Math.random() * 7;
}
