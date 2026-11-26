// Scenario S3 - company login.
//
// Measures the cost of bcrypt + the Supabase read behind the company login.
// The form is submitted the same way a browser without JavaScript does it
// (progressive enhancement): scrape the generated action fields from /login,
// then POST them as multipart/form-data.
//
// Required env:
//   COMPANY_PASSWORD   password of the test company
// Optional env:
//   COMPANY_ID         company UUID (scraped from /login when omitted)
//
// Keep this well below Supabase's token-endpoint limit (150 requests / 5 min
// per IP). The default is 10 logins/min.

import { check } from "k6";
import http from "k6/http";

import { baseUrl, requiredEnv } from "./lib/config.js";
import { handleSummaryWithArtifact } from "./lib/summary.js";

const password = requiredEnv(
  "COMPANY_PASSWORD",
  "Set it in .env.load.local (see scripts/load/README.md)."
);
const fixedCompanyId = __ENV.COMPANY_ID || null;
const loginRate = Math.max(1, Number(__ENV.LOGIN_RATE || 10));
const loginDuration = __ENV.LOGIN_DURATION || "5m";

const HIDDEN_INPUT_RE =
  /<input type="hidden" name="([^"]+)"(?: value="([^"]*)")?\/>/g;
const COMPANY_ID_RE = /companies\\":\[\{\\"id\\":\\"([0-9a-f-]{36})\\"/;

function decodeEntities(value) {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function extractCompanyForm(html) {
  const forms = html.match(/<form[\s\S]*?<\/form>/g) ?? [];
  return forms.find((form) => form.includes('name="companyId"')) ?? null;
}

function extractHiddenFields(form) {
  const fields = {};
  let match;
  while ((match = HIDDEN_INPUT_RE.exec(form)) !== null) {
    fields[match[1]] = decodeEntities(match[2] ?? "");
  }
  return fields;
}

function extractCompanyId(html) {
  return html.match(COMPANY_ID_RE)?.[1] ?? null;
}

export const options = {
  scenarios: {
    login: {
      executor: "constant-arrival-rate",
      rate: loginRate,
      timeUnit: "1m",
      duration: loginDuration,
      preAllocatedVUs: 5,
      maxVUs: 10,
    },
  },
  thresholds: {
    checks: ["rate>0.99"],
    http_req_failed: [{ threshold: "rate<0.01", abortOnFail: true }],
    "http_req_duration{route:login_action}": ["p(95)<3000", "p(99)<6000"],
  },
};

export default function login() {
  const page = http.get(`${baseUrl()}/login`, {
    headers: { Accept: "text/html" },
    tags: { persona: "anonymous", route: "login" },
  });

  if (page.status !== 200 || typeof page.body !== "string") {
    check(page, { "login page is 200": () => false });
    return;
  }

  const form = extractCompanyForm(page.body);
  const companyId = fixedCompanyId || extractCompanyId(page.body);
  if (!form || !companyId) {
    check(page, {
      "login form and company id found": () => false,
    });
    return;
  }

  const payload = {
    ...extractHiddenFields(form),
    companyId,
    password,
    // k6 sends multipart/form-data only when a file part is present, and the
    // browser form is multipart. The server action ignores this extra part.
    __noop: http.file("noop", "noop.txt"),
  };

  const response = http.post(`${baseUrl()}/login`, payload, {
    redirects: 0,
    tags: { persona: "anonymous", route: "login_action" },
  });

  check(
    response,
    {
      "action handled request": (r) =>
        r.status === 303 ||
        (r.status === 200 &&
          /Senha incorreta|Dados inválidos|Companhia não encontrada/.test(
            r.body ?? ""
          )),
      "login accepted": (r) => r.status === 303,
      "company session cookie set": (r) =>
        Boolean(r.cookies.fsy_company_session?.length),
    },
    { persona: "anonymous", route: "login_action" }
  );
}

export const handleSummary = handleSummaryWithArtifact("login");
