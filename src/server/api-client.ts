import "server-only";
import { cookies, headers } from "next/headers";
import { z } from "zod";
import { signRequest } from "@/lib/portal-signature";
import { APPLICANT_SESSION_COOKIE, verifyApplicantSessionToken } from "@/server/applicant-session";
import {
  emailVerificationConfirmResult,
  emailVerificationResult,
  prefillResult,
  publicJobDetail,
  publicApiError,
  publicJobList,
  registerUploadResult,
  removeUploadResult,
  submitResult,
  uploadAllowanceResult,
  type EmailVerificationConfirmInput,
  type EmailVerificationInput,
  type PrefillInput,
  type RegisterUploadInput,
  type SubmitInput,
} from "@/server/api-contract";
import { env } from "@/env";

export type FieldError = { path: string; message: string };

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly fields?: FieldError[],
  ) {
    super(message);
    this.name = "ApiError";
  }
}

const failureEnvelope = z.object({ ok: z.literal(false), error: publicApiError });

const DEFAULT_TIMEOUT_MS = 15_000;
const AI_TIMEOUT_MS = 60_000;

export type ApplicantContext = { applicantIp: string | null; applicantSession: string | null };

// The admin app rate-limits and tracks uploads per applicant, so these two values ride along in
// signed headers that a browser can't forge.
async function applicantContext() {
  const headerList = await headers();
  const applicantIp =
    headerList.get("x-forwarded-for")?.split(",")[0]?.trim() || headerList.get("x-real-ip") || null;
  const applicantSession = verifyApplicantSessionToken(
    (await cookies()).get(APPLICANT_SESSION_COOKIE)?.value,
  );
  return { applicantIp, applicantSession };
}

// The proxy sets the ID on page requests. The UploadThing route runs outside it and outside the async
// request context, so a fresh ID is used there. Unsigned: it only labels log lines.
export async function requestId(): Promise<string> {
  try {
    return (await headers()).get("x-request-id") ?? crypto.randomUUID();
  } catch {
    return crypto.randomUUID();
  }
}

async function call<S extends z.ZodType>(
  schema: S,
  method: "GET" | "POST" | "DELETE",
  route: string,
  options: { body?: unknown; applicant?: boolean | ApplicantContext; timeoutMs?: number } = {},
): Promise<z.output<S>> {
  const path = `/api/public/v1${route}`;
  const body = options.body === undefined ? "" : JSON.stringify(options.body);
  const applicant =
    options.applicant === true
      ? await applicantContext()
      : options.applicant
        ? options.applicant
        : {};

  const res = await fetch(env.SCREENING_API_URL + path, {
    method,
    body: body || undefined,
    headers: {
      "content-type": "application/json",
      "x-request-id": await requestId(),
      ...signRequest({ method, path, body, ...applicant }, env.PORTAL_API_SECRET),
    },
    signal: AbortSignal.timeout(options.timeoutMs ?? DEFAULT_TIMEOUT_MS),
    cache: "no-store",
  });

  const json: unknown = await res.json().catch(() => null);
  const failure = failureEnvelope.safeParse(json);
  if (failure.success) {
    const { code, message, fields } = failure.data.error;
    throw new ApiError(code, message, fields);
  }

  const envelope = z.object({ ok: z.literal(true), data: z.unknown() }).safeParse(json);
  const data = envelope.success ? schema.safeParse(envelope.data.data) : null;
  if (!data?.success)
    throw new Error(`Unexpected response from ${method} ${path} (${res.status}).`);
  return data.data as z.output<S>;
}

export const api = {
  getJobs: () => call(publicJobList, "GET", "/jobs"),
  getJob: (slug: string) => call(publicJobDetail, "GET", `/jobs/${encodeURIComponent(slug)}`),
  prefill: (input: PrefillInput) =>
    call(prefillResult, "POST", "/applications/prefill", {
      body: input,
      applicant: true,
      timeoutMs: AI_TIMEOUT_MS,
    }),
  submit: (input: SubmitInput) =>
    call(submitResult, "POST", "/applications", {
      body: input,
      applicant: true,
      timeoutMs: AI_TIMEOUT_MS,
    }),
  requestEmailVerification: (input: EmailVerificationInput) =>
    call(emailVerificationResult, "POST", "/email-verifications", { body: input, applicant: true }),
  // UploadThing runs these outside the page request, so the caller passes the applicant context.
  checkUploadAllowed: (applicant: ApplicantContext) =>
    call(uploadAllowanceResult, "POST", "/uploads/allowance", { applicant }),
  registerUpload: (input: RegisterUploadInput, applicant: ApplicantContext) =>
    call(registerUploadResult, "POST", "/uploads", { body: input, applicant }),
  removeUpload: (key: string) =>
    call(removeUploadResult, "DELETE", `/uploads/${encodeURIComponent(key)}`, { applicant: true }),
  confirmEmailVerification: (input: EmailVerificationConfirmInput) =>
    call(emailVerificationConfirmResult, "POST", "/email-verifications/confirm", {
      body: input,
      applicant: true,
    }),
};
