// Small text summary + raw JSON artifact for every scenario.
//
// k6 replaces the default end-of-test summary when `handleSummary` is defined,
// so the readable table below is printed explicitly. The raw JSON goes to
// scripts/load/results/ (run from scripts/load so the directory exists).

const PERCENT_METRICS = new Set(["checks", "http_req_failed"]);
const DURATION_KEYS = ["avg", "med", "p(90)", "p(95)", "p(99)", "max"];

function ms(value) {
  return `${Math.round(value)}ms`;
}

function formatMetric(name, metric) {
  const values = metric.values;
  const parts = [];

  if (PERCENT_METRICS.has(name)) {
    parts.push(`${(values.rate * 100).toFixed(2)}%`);
  } else if (name === "http_reqs") {
    parts.push(`${values.count} requests`, `${values.rate.toFixed(2)}/s`);
  } else {
    for (const key of DURATION_KEYS) {
      if (values[key] !== undefined) parts.push(`${key} ${ms(values[key])}`);
    }
  }

  const lines = [`${name}: ${parts.join("  ")}`];
  for (const [expression, threshold] of Object.entries(
    metric.thresholds ?? {}
  )) {
    lines.push(`  ${threshold.ok ? "PASS" : "FAIL"}  ${expression}`);
  }
  return lines;
}

function renderSummary(data) {
  const names = [
    "checks",
    "http_req_failed",
    "http_reqs",
    "http_req_duration",
    ...Object.keys(data.metrics)
      .filter((name) => name.startsWith("http_req_duration{"))
      .sort(),
  ];

  const lines = ["", "RESUMO DO TESTE", "==============="];
  for (const name of names) {
    const metric = data.metrics[name];
    if (metric) lines.push(...formatMetric(name, metric));
  }
  return `${lines.join("\n")}\n`;
}

export function handleSummaryWithArtifact(scenario) {
  return function handleSummary(data) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    return {
      stdout: renderSummary(data),
      [`results/${scenario}-${stamp}.json`]: JSON.stringify(data, null, 2),
    };
  };
}
