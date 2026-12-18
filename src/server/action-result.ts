import "server-only";
import type { z } from "zod";
import { ApiError, requestId, type FieldError } from "@/server/api-client";
import { logger } from "@/lib/logger";

export type ActionResult<T> =
  { ok: true; data: T } | { ok: false; code: string; message: string; fields?: FieldError[] };

const GENERIC_ERROR = "Something went wrong. Please try again.";

// Applicants see the API's own messages (they're written for them); anything unexpected stays in the server log.
export async function forward<S extends z.ZodType, T>(
  schema: S,
  raw: unknown,
  send: (input: z.output<S>) => Promise<T>,
): Promise<ActionResult<T>> {
  const input = schema.safeParse(raw);
  if (!input.success) {
    const fields = input.error.issues.map((issue) => ({
      path: issue.path.join("."),
      message: issue.message,
    }));
    return {
      ok: false,
      code: "VALIDATION_FAILED",
      message: "Some fields are missing or invalid.",
      fields,
    };
  }

  try {
    return { ok: true, data: await send(input.data) };
  } catch (error) {
    if (error instanceof ApiError)
      return { ok: false, code: error.code, message: error.message, fields: error.fields };
    logger.error("screening_api.call_failed", { requestId: await requestId(), error });
    return { ok: false, code: "INTERNAL", message: GENERIC_ERROR };
  }
}
