import "server-only";
import { headers } from "next/headers";
import { env } from "@/env";
import { logger } from "@/lib/logger";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Without a secret, development skips the check; production refuses, so a missing env var can't
// silently turn the CAPTCHA off.
export async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (env.NODE_ENV === "production") {
      logger.error("turnstile.not_configured");
      return false;
    }
    return true;
  }
  if (!token) return false;

  const headerList = await headers();
  const remoteip = headerList.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "";
  try {
    const res = await fetch(SITEVERIFY_URL, {
      method: "POST",
      body: new URLSearchParams({ secret, response: token, ...(remoteip && { remoteip }) }),
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const result = (await res.json()) as { success?: boolean };
    return result.success === true;
  } catch (error) {
    logger.error("turnstile.request_failed", { error });
    return false;
  }
}
