import { z } from "zod";

export const companyLoginSchema = z.object({
  companyId: z.string().uuid("Selecione a companhia"),
  password: z.string().min(1, "Informe a senha"),
});

export const leadershipLoginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export const savePlanSchema = z.object({
  eventId: z.string().uuid(),
  consultantIndex: z.coerce.number().int().min(0).max(50).default(0),
  planningText: z.string().max(20000),
  isCompleted: z.enum(["0", "1"]).default("0"),
});

export const saveScriptureSchema = z.object({
  companyId: z.string().uuid(),
  scripture: z.string().max(20000),
});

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

export const leaderCreateSchema = z.object({
  fullName: z.string().min(2, "Nome muito curto").max(120),
  email: z.string().email("E-mail inválido"),
  password: z.string().min(6, "Senha deve ter ao menos 6 caracteres"),
  role: z.enum(["DIRECTOR", "COORDINATOR", "ASSISTANT_COORDINATOR"]),
});

export const leaderUpdateSchema = z.object({
  id: z.string().uuid(),
  fullName: z.string().min(2, "Nome muito curto").max(120),
  role: z.enum(["DIRECTOR", "COORDINATOR", "ASSISTANT_COORDINATOR"]),
  password: z
    .string()
    .min(6, "Senha deve ter ao menos 6 caracteres")
    .optional(),
});

export const assignCoordinatorSchema = z.object({
  companyId: z.string().uuid(),
  assistantCoordinatorMaleId: z.string().uuid().nullable(),
  assistantCoordinatorFemaleId: z.string().uuid().nullable(),
});
