import { z } from "zod";

export const exampleItemSchema = z.object({
  name: z.string().trim().min(2, "Informe pelo menos 2 caracteres").max(120),
  description: z.string().trim().max(500).optional().or(z.literal("")),
  status: z.enum(["active", "inactive"]),
});

export type ExampleItemFormValues = z.infer<typeof exampleItemSchema>;
