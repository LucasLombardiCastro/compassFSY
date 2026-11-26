// Session (cookie) handling for the authenticated load scenarios.
//
// Every session is captured once from a real browser login and reused for the
// whole run. Logging in 200 times would trip Supabase Auth rate limits and
// would not represent normal browsing.
//
// Each environment variable holds the full `Cookie` request header, e.g.
//   COMPANY_COOKIE=fsy_company_session=eyJ...
//   LEADERSHIP_COOKIES=sb-abc-auth-token.0=...;sb-abc-auth-token.1=...

import { requiredEnv } from "./config.js";

export const PERSONAS = ["company", "guest", "leadership"];

// Per-VU mix: 12/20 company (60%), 5/20 guest (25%), 3/20 leadership (15%).
// Leadership is intentionally a minority: every leadership page view triggers
// an extra Supabase Auth call in the middleware.
const VU_PERSONA_POOL = [
  ...Array(12).fill("company"),
  ...Array(5).fill("guest"),
  ...Array(3).fill("leadership"),
];

const ENV_BY_PERSONA = {
  company: "COMPANY_COOKIE",
  guest: "GUEST_COOKIE",
  leadership: "LEADERSHIP_COOKIES",
};

const COOKIE_HINT =
  "Copy the full Cookie request header from DevTools (Network > document request) after logging in once.";

export function personaForVu(vu) {
  return VU_PERSONA_POOL[(vu - 1) % VU_PERSONA_POOL.length];
}

export function cookieFor(persona) {
  const name = ENV_BY_PERSONA[persona];
  if (!name) {
    throw new Error(`Unknown persona: ${persona}`);
  }
  return requiredEnv(name, COOKIE_HINT);
}

export function validatePersona(persona) {
  cookieFor(persona);
}

export function validateAllPersonas() {
  for (const persona of PERSONAS) {
    validatePersona(persona);
  }
}

export function headersFor(persona, extra = {}) {
  return { Cookie: cookieFor(persona), ...extra };
}
