// Browser-like page flows shared by the scenarios.

import { check, sleep } from "k6";
import http from "k6/http";

import { baseUrl, thinkTimeSeconds } from "./config.js";
import { headersFor, personaForVu } from "./session.js";

// Two dashboard views for every agenda view, mirroring the navigation split
// of the product (the dashboard is the landing page after login).
const AUTHENTICATED_ROUTES = ["dashboard", "dashboard", "agenda"];

const PATHS = {
  dashboard: "/dashboard",
  agenda: "/agenda",
  login: "/login",
  health: "/api/health",
};

export function visitAuthenticated(route, persona) {
  const response = http.get(`${baseUrl()}${PATHS[route]}`, {
    headers: headersFor(persona, { Accept: "text/html" }),
    // Do not follow redirects: a 3xx here means the session was rejected and
    // the middleware redirected to /login. That must count as a failure.
    redirects: 0,
    tags: { persona, route },
  });

  check(
    response,
    {
      "status is 200": (r) => r.status === 200,
      "session accepted": (r) => r.status !== 302 && r.status !== 307,
    },
    { persona, route }
  );

  return response;
}

export function visitAnonymous(route) {
  const response = http.get(`${baseUrl()}${PATHS[route]}`, {
    headers: { Accept: "text/html" },
    redirects: 0,
    tags: { persona: "anonymous", route },
  });

  check(
    response,
    { "status is 200": (r) => r.status === 200 },
    { persona: "anonymous", route }
  );

  return response;
}

export function runSessionIteration(persona = personaForVu(__VU)) {
  const route = AUTHENTICATED_ROUTES[__ITER % AUTHENTICATED_ROUTES.length];
  visitAuthenticated(route, persona);
  sleep(thinkTimeSeconds());
}
