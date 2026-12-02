# Security policy

## Supported versions

Only the latest `main` branch is supported.

## Reporting a vulnerability

Please **do not open a public issue** for security problems.

Use one of these private channels:

- GitHub **Security → Report a vulnerability** (private advisory), or
- email **lucaslombardicastro@gmail.com** with the subject `Compass FSY security`.

Include:

- a description of the issue and impact;
- steps to reproduce;
- affected route/action and, if possible, a minimal proof of concept;
- your contact information (optional).

Do not include real personal data, credentials or database dumps in the report.

## What to expect

- acknowledgement within 72 hours;
- an initial assessment within 7 days;
- a coordinated fix and disclosure timeline after triage.

## Scope

In scope:

- authentication and session handling;
- authorization bypasses or IDOR;
- guest-mode write bypass;
- exposure of service-role keys or personal data;
- injection, XSS, CSRF and open redirects;
- unsafe database migrations or backup handling.

Out of scope:

- denial-of-service or load testing without prior agreement;
- social engineering;
- vulnerabilities in Supabase, Vercel, GitHub or other third-party services
  (report them to the provider);
- missing security headers with no demonstrated impact;
- company-login brute force without a demonstrated bypass of existing controls.

## Accepted residual risk

Application-level rate limiting for company login is not implemented yet. This
is a small, internal church tool; the risk is documented and monitored. Reports
that simply demonstrate repeated password attempts without a bypass are known.

## Safe harbour

We will not pursue legal action for good-faith research that respects this policy,
avoids privacy violations, and does not disrupt the service.
