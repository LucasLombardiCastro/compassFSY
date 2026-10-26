import { z } from "zod";

import { normalizeWhatsapp } from "@/lib/utils";

export const consultantUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  firstName: z.string().trim().min(2, "Nome muito curto").max(80),
  lastName: z.string().trim().min(2, "Sobrenome muito curto").max(80),
  age: z.coerce
    .number()
    .int()
    .min(14, "Idade inválida")
    .max(99, "Idade inválida"),
  sex: z.enum(["MALE", "FEMALE"], {
    errorMap: () => ({ message: "Selecione o sexo" }),
  }),
  whatsapp: z
    .string()
    .transform(normalizeWhatsapp)
    .refine(
      (value) => value.length >= 12 && value.length <= 13,
      "WhatsApp inválido"
    ),
  companyId: z.string().uuid().nullable().optional(),
});

export const consultantAssignmentSchema = z.object({
  consultantId: z.string().uuid(),
  companyId: z.string().uuid().nullable(),
});
