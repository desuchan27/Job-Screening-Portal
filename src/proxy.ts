import { NextResponse, type NextRequest } from "next/server";
import {
  APPLICANT_SESSION_COOKIE,
  APPLICANT_SESSION_MAX_AGE_SECONDS,
  createApplicantSessionToken,
  verifyApplicantSessionToken,
} from "@/server/applicant-session";

export function proxy(request: NextRequest) {
  const current = request.cookies.get(APPLICANT_SESSION_COOKIE)?.value;
  const token =
    current && verifyApplicantSessionToken(current) ? current : createApplicantSessionToken();

  const response = NextResponse.next();
  response.cookies.set(APPLICANT_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: APPLICANT_SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

export const config = {
  matcher: "/jobs/:slug/apply",
};
