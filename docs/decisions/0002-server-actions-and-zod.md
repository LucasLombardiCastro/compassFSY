# 2. Server Actions + Zod for mutations

- **Status:** accepted
- **Context:** the app needs authenticated, validated writes from forms without a
  separate API layer.
- **Decision:** every mutation is a Next.js Server Action in
  `features/<name>/actions.ts` that authenticates, validates with a Zod schema
  from `features/<name>/schemas.ts`, performs the Supabase operation, calls
  `revalidatePath` and returns the shared `FormState`. Forms use `useActionState`.
- **Consequences:** less client code and one consistent pattern, at the cost of
  being Next-specific. Validation schemas are shared between client and server.
