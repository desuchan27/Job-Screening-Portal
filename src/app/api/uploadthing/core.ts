import type { NextRequest } from "next/server";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { ApiError, api } from "@/server/api-client";
import { APPLICANT_SESSION_COOKIE, verifyApplicantSessionToken } from "@/server/applicant-session";

const f = createUploadthing();

// Reads the cookie and IP from the request, not next/headers: uploadthing runs middleware inside Effect fibers, which can lose the async request context.
// FORBIDDEN is the code the documents step shows to the applicant as is, so the rate-limit message reaches them.
async function requireApplicantSession({ req }: { req: NextRequest }) {
  const sessionId = verifyApplicantSessionToken(req.cookies.get(APPLICANT_SESSION_COOKIE)?.value);
  if (!sessionId) {
    throw new UploadThingError({
      code: "FORBIDDEN",
      message: "Your session expired. Reload the page.",
    });
  }
  const applicantIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
  try {
    await api.checkUploadAllowed({ applicantIp, applicantSession: sessionId });
  } catch (error) {
    if (error instanceof ApiError && error.code === "RATE_LIMITED") {
      throw new UploadThingError({ code: "FORBIDDEN", message: error.message });
    }
    throw error;
  }
  return { sessionId };
}

// Runs on UploadThing's callback to this server, which carries no applicant cookie; the session comes from the middleware's metadata.
function registerAs(kind: "photo" | "document") {
  return async ({
    metadata,
    file,
  }: {
    metadata: { sessionId: string };
    file: { key: string; name: string; size: number; ufsUrl: string };
  }) => {
    await api.registerUpload(
      { key: file.key, name: file.name.slice(0, 300), size: file.size, kind },
      { applicantIp: null, applicantSession: metadata.sessionId },
    );
    return { url: file.ufsUrl };
  };
}

export const ourFileRouter = {
  applicantPhoto: f({ image: { maxFileSize: "2MB", maxFileCount: 1 } })
    .middleware(requireApplicantSession)
    .onUploadComplete(registerAs("photo")),

  requirementDocument: f({
    pdf: { maxFileSize: "4MB", maxFileCount: 10 },
    image: { maxFileSize: "4MB", maxFileCount: 10 },
  })
    .middleware(requireApplicantSession)
    .onUploadComplete(registerAs("document")),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
