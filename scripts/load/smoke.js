// Scenario S0 - smoke test.
//
// One virtual user walks through the public and authenticated entry points to
// prove the cookies and the target URL work before the real load run.
//
//   PERSONA=company|guest|leadership   (default: company)

import { check } from "k6";
import http from "k6/http";

import { baseUrl } from "./lib/config.js";
import { visitAnonymous, visitAuthenticated } from "./lib/flow.js";
import { validatePersona } from "./lib/session.js";
import { handleSummaryWithArtifact } from "./lib/summary.js";

const persona = __ENV.PERSONA || "company";

// Fail fast with a clear message when the cookie is missing.
validatePersona(persona);

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ["rate==1"],
  },
};

export default function smoke() {
  const health = http.get(`${baseUrl()}/api/health`, {
    tags: { persona: "anonymous", route: "health" },
  });
  check(health, {
    "health is 200": (r) => r.status === 200,
    "health payload is ok": (r) => r.json("status") === "ok",
  });

  visitAnonymous("login");
  // Jump straight to the authenticated route: a smoke test should not wait the
  // 8-15 s of reading time used by the load scenarios.
  visitAuthenticated("dashboard", persona);
}

export const handleSummary = handleSummaryWithArtifact("smoke");
