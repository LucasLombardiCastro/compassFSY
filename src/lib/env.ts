import { z } from "zod";

/**
 * Public environment variables. Safe to reference from any runtime (server,
 * edge middleware or the browser) because Next.js inlines `NEXT_PUBLIC_*` at
 * build time. Validated eagerly so a missing value fails fast.
 */
const clientEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

export const clientEnv = clientEnvSchema.parse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
});

/**
 * Server-only environment variables (secrets). Validated lazily on first use so
 * that a production build without runtime secrets still succeeds, while any
 * request that actually needs a secret fails fast when it is missing.
 */
const serverEnvSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SESSION_SECRET: z.string().min(1),
  GITHUB_BACKUP_PAT: z.string().min(1).optional(),
  GITHUB_BACKUP_REPO: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (!cachedServerEnv) {
    cachedServerEnv = serverEnvSchema.parse({
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
      SESSION_SECRET:
        process.env.SESSION_SECRET ??
        (process.env.NODE_ENV === "production"
          ? undefined
          : "dev-only-insecure-secret-change-me"),
      GITHUB_BACKUP_PAT: process.env.GITHUB_BACKUP_PAT,
      GITHUB_BACKUP_REPO: process.env.GITHUB_BACKUP_REPO,
    });
  }

  return cachedServerEnv;
}
