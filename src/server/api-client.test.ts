import assert from "node:assert/strict";
import { beforeEach, test, vi } from "vitest";
import { env } from "@/env";
import { PORTAL_HEADERS, verifyRequest } from "@/lib/portal-signature";
import { ApiError, api } from "@/server/api-client";
import { createApplicantSessionToken } from "@/server/applicant-session";

const request = vi.hoisted(() => ({
  headers: new Map<string, string>(),
  cookies: new Map<string, string>(),
}));

vi.mock("next/headers", () => ({
  headers: async () => ({ get: (name: string) => request.headers.get(name) ?? null }),
  cookies: async () => ({
    get: (name: string) =>
      request.cookies.has(name) ? { value: request.cookies.get(name) } : undefined,
  }),
}));

type Sent = { url: string; init: RequestInit & { headers: Record<string, string> } };

function respondWith(status: number, body: unknown): Sent[] {
  const sent: Sent[] = [];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
    sent.push({ url: String(url), init: init as Sent["init"] });
    return new Response(JSON.stringify(body), { status });
  });
  return sent;
}

const JOB = {
  id: "job-1",
  slug: "registered-nurse",
  title: "Registered Nurse",
  summary: "Ward nursing.",
  deadline: null,
  postedAt: "2026-12-01T00:00:00.000Z",
  isClosed: false,
  qualifications: [],
};

beforeEach(() => {
  request.headers.clear();
  request.cookies.clear();
});

test("requests are signed with the shared secret and carry the page's request ID", async () => {
  request.headers.set("x-request-id", "page-req-12345678");
  const sent = respondWith(200, { ok: true, data: [JOB] });

  const jobs = await api.getJobs();

  assert.equal(jobs[0].slug, "registered-nurse");
  const [{ url, init }] = sent;
  assert.equal(url, `${env.SCREENING_API_URL}/api/public/v1/jobs`);
  assert.equal(init.headers["x-request-id"], "page-req-12345678");
  const valid = verifyRequest(
    {
      method: "GET",
      path: "/api/public/v1/jobs",
      body: "",
      timestamp: init.headers[PORTAL_HEADERS.timestamp],
      signature: init.headers[PORTAL_HEADERS.signature],
    },
    env.PORTAL_API_SECRET,
  );
  assert.equal(valid, true);
});

test("applicant calls sign the visitor's IP and verified session", async () => {
  const token = createApplicantSessionToken();
  request.cookies.set("applicant_session", token);
  request.headers.set("x-forwarded-for", "203.0.113.5, 10.0.0.1");
  const sent = respondWith(200, {
    ok: true,
    data: { expiresInSeconds: 600, resendAfterSeconds: 60 },
  });

  await api.requestEmailVerification({ jobId: "job-1", email: "ana@example.test" });

  const headers = sent[0].init.headers;
  assert.equal(headers[PORTAL_HEADERS.applicantIp], "203.0.113.5");
  assert.match(headers[PORTAL_HEADERS.applicantSession], /^[0-9a-f-]{36}$/);
});

test("the admin's error envelope becomes an ApiError with its code, message and fields", async () => {
  respondWith(400, {
    ok: false,
    error: {
      code: "VALIDATION_FAILED",
      message: "Some fields are missing or invalid.",
      fields: [{ path: "responses.phone", message: "Enter a mobile number like 09171234567." }],
    },
  });

  await assert.rejects(
    () => api.getJob("registered-nurse"),
    (error: unknown) =>
      error instanceof ApiError &&
      error.code === "VALIDATION_FAILED" &&
      error.fields?.[0].path === "responses.phone",
  );
});

test("a response that doesn't match the contract is an error, not data", async () => {
  respondWith(200, { ok: true, data: [{ id: 1 }] });
  await assert.rejects(() => api.getJobs(), /Unexpected response from GET \/api\/public\/v1\/jobs/);

  respondWith(502, "<html>Bad gateway</html>");
  await assert.rejects(() => api.getJobs(), /Unexpected response/);
});

test("slugs and file keys are encoded into the path", async () => {
  const sent = respondWith(200, { ok: true, data: { removed: true } });
  await api.removeUpload("../admin?x=1");
  assert.equal(sent[0].url, `${env.SCREENING_API_URL}/api/public/v1/uploads/..%2Fadmin%3Fx%3D1`);
});
