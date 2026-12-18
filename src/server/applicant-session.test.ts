import assert from "node:assert/strict";
import { test } from "vitest";
import {
  createApplicantSessionToken,
  verifyApplicantSessionToken,
} from "@/server/applicant-session";

test("a token this portal issued verifies to its session ID", () => {
  const token = createApplicantSessionToken();
  const sessionId = verifyApplicantSessionToken(token);
  assert.match(String(sessionId), /^[0-9a-f-]{36}$/);
  assert.notEqual(createApplicantSessionToken(), token);
});

test("a missing, malformed or tampered token is refused", () => {
  const [encoded, signature] = createApplicantSessionToken().split(".");
  const otherId = Buffer.from(crypto.randomUUID()).toString("base64url");
  for (const bad of [
    undefined,
    "",
    "no-dot",
    `${encoded}.${signature}.extra`,
    `${otherId}.${signature}`,
    `${encoded}.${signature.slice(0, -2)}`,
  ]) {
    assert.equal(verifyApplicantSessionToken(bad), null, `accepted ${bad}`);
  }
});
