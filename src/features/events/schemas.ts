import { z } from "zod";

export const eventUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().min(2, "Título muito curto").max(160),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário de início inválido"),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, "Horário de fim inválido"),
  location: z.string().min(1, "Local obrigatório").max(160),
  colorCode: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Cor inválida")
    .default("#7DE3F4"),
  targetRoles: z
    .array(
      z.enum([
        "CONSULTANTS",
        "ASSISTANT_COORDINATOR",
        "COORDINATOR",
        "DIRECTOR",
      ])
    )
    .min(1, "Selecione ao menos um grupo"),
  isSeparated: z.coerce.boolean().default(false),
  requiresPlanning: z.coerce.boolean().default(true),
});
