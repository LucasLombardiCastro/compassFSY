import { z } from "zod";

export const leaderCreateSchema = z.object({
  fullName: z.string().min(2, "Nome muito curto").max(120),
  email: z.string().email("E-mail inválido"),
  password: z
    .string()
    .min(12, "Senha deve ter ao menos 12 caracteres")
    .max(72, "Senha muito longa"),
  role: z.enum(["DIRECTOR", "COORDINATOR", "ASSISTANT_COORDINATOR"]),
});

export const leaderUpdateSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().min(2, "Nome muito curto").max(120),
  role: z.enum(["DIRECTOR", "COORDINATOR", "ASSISTANT_COORDINATOR"]),
  password: z
    .string()
    .min(12, "Senha deve ter ao menos 12 caracteres")
    .max(72, "Senha muito longa")
    .optional(),
});
