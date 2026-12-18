import "server-only";
import { headers } from "next/headers";
import { z } from "zod";
import { env } from "@/env";

const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const siteverifyResult = z.object({ success: z.boolean() });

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
    const result = siteverifyResult.safeParse(await res.json());
    return result.success && result.data.success;
  } catch (error) {
    console.error("[turnstile] verification request failed:", error);
    return false;
  }
}
