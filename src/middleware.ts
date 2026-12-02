import { type CookieOptions, createServerClient } from "@supabase/ssr";
import { type NextRequest, NextResponse } from "next/server";

import {
  verifyCompanySession,
  verifyGuestSession,
} from "@/features/auth/session-token";
import { clientEnv } from "@/lib/env";
import { COMPANY_COOKIE, GUEST_COOKIE } from "@/lib/types";

const PROTECTED_ROUTES = ["/dashboard", "/agenda", "/admin"];

// Public marketing pages never need a session. Skipping Supabase Auth here
// keeps the landing pages fast and avoids a network round-trip for crawlers.
const PUBLIC_PATHS = new Set([
  "/",
  "/sobre",
  "/privacidade",
  "/api/health",
  "/robots.txt",
  "/sitemap.xml",
  "/icon.png",
  "/apple-icon.png",
  "/favicon.ico",
]);

const PUBLIC_PREFIXES = [
  "/_next/",
  "/images/",
  "/opengraph-image",
  "/.well-known/",
];

// Internal training presentation. Authenticated staff only; guests are sent
// back to the agenda even though they have a valid guest session.
const PRESENTATION_PREFIX = "/apresentacao";

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    PUBLIC_PATHS.has(pathname) ||
    PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    clientEnv.NEXT_PUBLIC_SUPABASE_URL,
    clientEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(
          cookiesToSet: {
            name: string;
            value: string;
            options: CookieOptions;
          }[]
        ) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the Supabase Auth session (staff / coordinators).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const companyToken = request.cookies.get(COMPANY_COOKIE)?.value;
  const companySession = companyToken
    ? await verifyCompanySession(companyToken)
    : null;

  const guestToken = request.cookies.get(GUEST_COOKIE)?.value;
  const guestSession = guestToken
    ? await verifyGuestSession(guestToken)
    : false;

  const isAuthenticated =
    Boolean(user) || Boolean(companySession) || guestSession;

  if (
    pathname === PRESENTATION_PREFIX ||
    pathname.startsWith(`${PRESENTATION_PREFIX}/`)
  ) {
    if (guestSession) {
      return NextResponse.redirect(new URL("/agenda", request.url));
    }
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  if (pathname === "/login" && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  if (
    PROTECTED_ROUTES.some((r) => pathname.startsWith(r)) &&
    !isAuthenticated
  ) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export async function middleware(request: NextRequest) {
  return updateSession(request);
}
