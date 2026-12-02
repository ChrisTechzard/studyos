import { z } from "zod";
import { AdminValidationError } from "@/modules/admin/errors";

export function parseAdminInput<TSchema extends z.ZodTypeAny>(
  schema: TSchema,
  input: unknown,
): z.infer<TSchema> {
  const result = schema.safeParse(input);

  if (result.success) {
    return result.data;
  }

  const message = result.error.issues[0]?.message ?? "Invalid admin input.";
  throw new AdminValidationError(message);
}

export function normalizeAdminQuery(query: string | undefined): string {
  return (query ?? "").trim().slice(0, 120);
}
