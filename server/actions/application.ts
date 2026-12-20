"use server";

import { z } from "zod";
import { ApiError, api, type FieldError } from "@/server/api-client";
import {
  emailVerificationConfirmInput,
  emailVerificationInput,
  prefillInput,
  submitInput,
  type submitResult,
} from "@/server/api-contract";
import { verifyTurnstile } from "@/server/turnstile";

export type ActionResult<T> = { ok: true; data: T } | { ok: false; code: string; message: string; fields?: FieldError[] };

const GENERIC_ERROR = "Something went wrong. Please try again.";

// Applicants see the API's own messages (they're written for them); anything unexpected stays in the server log.
async function forward<S extends z.ZodType, T>(
  schema: S,
  raw: unknown,
  send: (input: z.output<S>) => Promise<T>,
): Promise<ActionResult<T>> {
  const input = schema.safeParse(raw);
  if (!input.success) {
    const fields = input.error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message }));
    return { ok: false, code: "VALIDATION_FAILED", message: "Some fields are missing or invalid.", fields };
  }

  try {
    return { ok: true, data: await send(input.data) };
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, code: error.code, message: error.message, fields: error.fields };
    console.error("[application] request to the screening API failed:", error);
    return { ok: false, code: "INTERNAL", message: GENERIC_ERROR };
  }
}

export async function prefillApplication(raw: z.input<typeof prefillInput>) {
  return forward(prefillInput, raw, api.prefill);
}

const turnstileTokenInput = z.string().max(2048).nullish();

export async function submitApplication(
  raw: Omit<z.input<typeof submitInput>, "consent"> & {
    consent: { dataPrivacy: boolean; accuracy: boolean; noticeVersion: string };
    turnstileToken?: string | null;
  },
): Promise<ActionResult<z.output<typeof submitResult>>> {
  const { turnstileToken, ...input } = raw;
  const token = turnstileTokenInput.safeParse(turnstileToken);
  if (!token.success || !(await verifyTurnstile(token.data ?? undefined))) {
    return { ok: false, code: "CAPTCHA_FAILED", message: "Please complete the security check and try again." };
  }
  return forward(submitInput, input, api.submit);
}

export async function requestEmailCode(raw: z.input<typeof emailVerificationInput>) {
  return forward(emailVerificationInput, raw, api.requestEmailVerification);
}

export async function confirmEmailCode(raw: z.input<typeof emailVerificationConfirmInput>) {
  return forward(emailVerificationConfirmInput, raw, api.confirmEmailVerification);
}
