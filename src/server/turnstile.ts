import "server-only";
import { headers } from "next/headers";
import { env } from "@/env";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

// Without a secret, development skips the check; production refuses, so a missing env var can't
// silently turn the CAPTCHA off.
export async function verifyTurnstile(token: string | undefined): Promise<boolean> {
  const secret = env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    if (env.NODE_ENV === "production") {
      console.error("[turnstile] TURNSTILE_SECRET_KEY is not set; refusing submissions.");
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
    console.error("[turnstile] verification request failed:", error);
    return false;
  }
}
