import type { NextRequest } from "next/server";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import {
  APPLICANT_SESSION_COOKIE,
  verifyApplicantSessionToken,
} from "@/server/applicant-session";

const f = createUploadthing();

// Reads the cookie from the request, not next/headers: uploadthing runs middleware inside Effect fibers, which can lose the async request context.
function requireApplicantSession({ req }: { req: NextRequest }) {
  const sessionId = verifyApplicantSessionToken(req.cookies.get(APPLICANT_SESSION_COOKIE)?.value);
  if (!sessionId) {
    throw new UploadThingError({ code: "FORBIDDEN", message: "Your session expired. Reload the page." });
  }
  return { sessionId };
}

export const ourFileRouter = {
  applicantPhoto: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(requireApplicantSession)
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl })),

  requirementDocument: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 10 },
    image: { maxFileSize: "4MB", maxFileCount: 10 },
  })
    .middleware(requireApplicantSession)
    .onUploadComplete(({ file }) => ({ url: file.ufsUrl })),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
