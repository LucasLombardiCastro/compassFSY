/**
 * Result of a form-submitting server action. Kept intentionally small and
 * uniform so every `useActionState` hook and every action share one contract.
 */
export interface FormState {
  error?: string;
  success?: string;
}
