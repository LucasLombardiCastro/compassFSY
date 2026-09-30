import { z } from "zod";

export const companyUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Nome muito curto").max(120),
  password: z
    .string()
    .min(4, "Senha deve ter ao menos 4 caracteres")
    .optional(),
  consultantNames: z.array(z.string().trim().min(1)).max(10).default([]),
  assistantCoordinatorMaleId: z.string().uuid().nullable().optional(),
  assistantCoordinatorFemaleId: z.string().uuid().nullable().optional(),
});
