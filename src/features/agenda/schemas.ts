import { z } from "zod";

export const dressCodeSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida"),
  dressCode: z.string().trim().max(160, "Texto muito longo"),
});
