import { z } from "zod";

export const savePlanSchema = z.object({
  eventId: z.string().uuid(),
  consultantIndex: z.coerce.number().int().min(0).max(50).default(0),
  planningText: z.string().max(20000),
  isCompleted: z.enum(["0", "1"]).default("0"),
});

export const toggleCompletedSchema = z.object({
  eventId: z.string().uuid(),
  isCompleted: z.boolean(),
  consultantIndex: z.coerce.number().int().min(0).max(50).default(0),
});
