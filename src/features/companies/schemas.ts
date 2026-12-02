import { z } from "zod";

export const companyUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Nome muito curto").max(120),
  password: z
    .string()
    .min(12, "Senha deve ter ao menos 12 caracteres")
    .max(72, "Senha muito longa")
    .optional(),
  consultantIds: z.array(z.string().uuid()).max(10).default([]),
  assistantCoordinatorMaleId: z.string().uuid().nullable().optional(),
  assistantCoordinatorFemaleId: z.string().uuid().nullable().optional(),
});
