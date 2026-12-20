"use server";

import { z } from "zod";
import { forward, type ActionResult } from "@/server/action-result";
import { api } from "@/server/api-client";
import {
  emailVerificationConfirmInput,
  emailVerificationInput,
  prefillInput,
  submitInput,
  type submitResult,
} from "@/server/api-contract";
import { verifyTurnstile } from "@/server/turnstile";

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
    return {
      ok: false,
      code: "CAPTCHA_FAILED",
      message: "Please complete the security check and try again.",
    };
  }
  return forward(submitInput, input, api.submit);
}

export async function requestEmailCode(raw: z.input<typeof emailVerificationInput>) {
  return forward(emailVerificationInput, raw, api.requestEmailVerification);
}

export async function confirmEmailCode(raw: z.input<typeof emailVerificationConfirmInput>) {
  return forward(emailVerificationConfirmInput, raw, api.confirmEmailVerification);
}
