import { z } from "zod";

export const companyLoginSchema = z.object({
  companyId: z.string().uuid("Selecione a companhia"),
  password: z.string().min(1, "Informe a senha"),
});

export const leadershipLoginSchema = z.object({
  email: z.string().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});
