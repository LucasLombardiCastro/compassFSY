import { SignJWT, jwtVerify } from "jose";

// Edge-safe company session helpers (no `next/headers` imports).
// Safe to use from middleware.

const secretKey = new TextEncoder().encode(
  process.env.SESSION_SECRET ?? "dev-only-insecure-secret-change-me"
);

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
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(secretKey);
}

export async function verifyCompanySession(
  token: string
): Promise<CompanySessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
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
