import { NextResponse, type NextRequest } from "next/server";
import { buildContentSecurityPolicy, createNonce, CSP_HEADER } from "@/lib/csp";
import {
  APPLICANT_SESSION_COOKIE,
  APPLICANT_SESSION_MAX_AGE_SECONDS,
  createApplicantSessionToken,
  verifyApplicantSessionToken,
} from "@/server/applicant-session";
import { env } from "@/env";

const APPLY_PAGE = /^\/jobs\/[^/]+\/apply\/?$/;

const UPLOAD_FILE_HOSTS = ["https://*.ufs.sh", "https://utfs.io"];
const TURNSTILE = "https://challenges.cloudflare.com";

const CSP_ALLOW = {
  "script-src": [TURNSTILE],
  "img-src": UPLOAD_FILE_HOSTS,
  "connect-src": ["https://*.uploadthing.com", "https://*.ingest.uploadthing.com"],
  "frame-src": [TURNSTILE, ...UPLOAD_FILE_HOSTS],
};

export function proxy(request: NextRequest) {
  const response = withContentSecurityPolicy(request);
  if (APPLY_PAGE.test(request.nextUrl.pathname)) setApplicantSession(request, response);
  return response;
}

function withContentSecurityPolicy(request: NextRequest): NextResponse {
  const policy = buildContentSecurityPolicy({
    nonce: createNonce(),
    isDev: env.NODE_ENV === "development",
    allow: CSP_ALLOW,
  });
  // Next.js reads the nonce from the request's policy and adds it to its own scripts.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(CSP_HEADER, policy);
  // Sent on to the admin API with every call this request makes, so both apps log the same ID.
  if (!requestHeaders.has("x-request-id")) requestHeaders.set("x-request-id", crypto.randomUUID());
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(CSP_HEADER, policy);
  return response;
}

function setApplicantSession(request: NextRequest, response: NextResponse) {
  const current = request.cookies.get(APPLICANT_SESSION_COOKIE)?.value;
  const token =
    current && verifyApplicantSessionToken(current) ? current : createApplicantSessionToken();
  response.cookies.set(APPLICANT_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: APPLICANT_SESSION_MAX_AGE_SECONDS,
  });
}

export const config = {
  matcher: [
    {
      source: "/((?!api|_next/static|_next/image|favicon.ico).*)",
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
};
