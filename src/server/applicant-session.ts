import "server-only";

import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { env } from "@/env";

export const APPLICANT_SESSION_COOKIE = "applicant_session";
export const APPLICANT_SESSION_MAX_AGE_SECONDS = 2 * 60 * 60;

function sign(sessionId: string): string {
  return createHmac("sha256", env.APPLICANT_SESSION_SECRET).update(sessionId).digest("base64url");
}

export function createApplicantSessionToken(): string {
  const sessionId = randomUUID();
  return `${Buffer.from(sessionId).toString("base64url")}.${sign(sessionId)}`;
}

export function verifyApplicantSessionToken(token: string | undefined): string | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encodedSessionId, signature] = parts;
  const sessionId = Buffer.from(encodedSessionId, "base64url").toString();
  const expected = Buffer.from(sign(sessionId));
  const actual = Buffer.from(signature);

  if (expected.length !== actual.length) return null;
  if (!timingSafeEqual(expected, actual)) return null;

  return sessionId;
}
