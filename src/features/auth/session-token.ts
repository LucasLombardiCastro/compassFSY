import { jwtVerify, SignJWT } from "jose";

import { getServerEnv } from "@/lib/env";

// Edge-safe company session helpers (no `next/headers` imports).
// Safe to use from middleware.

const SESSION_ISSUER = "compass-fsy";
const SESSION_AUDIENCE = "compass-fsy-app";

function secretKey() {
  return new TextEncoder().encode(getServerEnv().SESSION_SECRET);
}

export interface CompanySessionPayload {
  sub: string;
  companyName: string;
  role: "COMPANY";
}

export async function signCompanySession(payload: CompanySessionPayload) {
  return new SignJWT({
    companyName: payload.companyName,
    role: "COMPANY",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyCompanySession(
  token: string
): Promise<CompanySessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
      algorithms: ["HS256"],
    });
    if (payload.role !== "COMPANY" || !payload.sub) return null;
    return {
      sub: payload.sub as string,
      companyName: (payload.companyName as string) ?? "",
      role: "COMPANY",
    };
  } catch {
    return null;
  }
}

// Guest sessions grant read-only access to the mock demonstration data.
// The token only ever carries the "GUEST" role (no ids), and every write is
// short-circuited server-side, so a forged guest cookie cannot change data.
export async function signGuestSession() {
  return new SignJWT({ role: "GUEST" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(SESSION_ISSUER)
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifyGuestSession(token: string): Promise<boolean> {
  try {
    const { payload } = await jwtVerify(token, secretKey(), {
      issuer: SESSION_ISSUER,
      audience: SESSION_AUDIENCE,
      algorithms: ["HS256"],
    });
    return payload.role === "GUEST";
  } catch {
    return false;
  }
}
