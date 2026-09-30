import { z } from "zod";

export const saveScriptureSchema = z.object({
  companyId: z.string().uuid(),
  scripture: z.string().max(20000),
});
