// Scenario S2 - spike: 300 VUs in 30 s.
//
// Diagnostic ceiling test: it measures cold starts and autoscaling, not the
// acceptance criterion. Thresholds are deliberately generous; a failed run
// still tells you where the ceiling is.
//
// Run with `--no-thresholds` while calibrating the baseline.

import { SUMMARY_TREND_STATS } from "./lib/config.js";
import { runSessionIteration } from "./lib/flow.js";
import { validateAllPersonas } from "./lib/session.js";
import { handleSummaryWithArtifact } from "./lib/summary.js";

validateAllPersonas();

export const options = {
  discardResponseBodies: true,
  scenarios: {
    spike: {
      executor: "ramping-vus",
      startVUs: 0,
      stages: [
        { duration: "30s", target: 300 },
        { duration: "1m", target: 300 },
        { duration: "30s", target: 0 },
      ],
      gracefulRampDown: "30s",
    },
  },
  thresholds: {
    checks: ["rate>0.95"],
    http_req_failed: [
      { threshold: "rate<0.05" },
      { threshold: "rate<0.20", abortOnFail: true, delayAbortEval: "15s" },
    ],
    "http_req_duration{route:dashboard}": ["p(95)<6000", "p(99)<12000"],
    "http_req_duration{route:agenda}": ["p(95)<6000", "p(99)<12000"],
  },
  summaryTrendStats: SUMMARY_TREND_STATS,
};

export default function spike() {
  runSessionIteration();
}

export const handleSummary = handleSummaryWithArtifact("spike");
