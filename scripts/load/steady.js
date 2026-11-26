// Scenario S1 - steady load: 200 simultaneous users.
//
// 3 min ramp-up, 5 min at 200 VUs, 2 min ramp-down. With 8-15 s of think time
// this is roughly 15-25 requests/s, the realistic "200 people browsing" load.
//
// Persona mix per VU: 60% company, 25% guest, 15% leadership.

import { SUMMARY_TREND_STATS } from "./lib/config.js";
import { runSessionIteration } from "./lib/flow.js";
import { validateAllPersonas } from "./lib/session.js";
import { handleSummaryWithArtifact } from "./lib/summary.js";

validateAllPersonas();

export const options = {
  discardResponseBodies: true,
  scenarios: {
    steady: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "3m", target: 200 },
        { duration: "5m", target: 200 },
        { duration: "2m", target: 0 },
      ],
      gracefulRampDown: "30s",
    },
  },
  thresholds: {
    checks: ["rate>0.99"],
    http_req_failed: [
      { threshold: "rate<0.01", abortOnFail: true, delayAbortEval: "30s" },
    ],
    "http_req_duration{route:dashboard}": ["p(95)<2500", "p(99)<5000"],
    "http_req_duration{route:agenda}": ["p(95)<2500", "p(99)<5000"],
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export default function steady() {
  runSessionIteration();
}

export const handleSummary = handleSummaryWithArtifact("steady");
