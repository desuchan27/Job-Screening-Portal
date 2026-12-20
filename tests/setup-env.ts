// Loaded before every test file. The admin API URL points at a closed port, and fetch is mocked in the
// tests that call it, so nothing leaves the machine.
Object.assign(process.env, {
  NODE_ENV: "test",
  TZ: "Asia/Manila",
  SCREENING_API_URL: "http://127.0.0.1:1",
  PORTAL_API_SECRET: "test-portal-secret-".padEnd(64, "x"),
  APPLICANT_SESSION_SECRET: "test-applicant-session-secret-".padEnd(48, "x"),
});
delete process.env.TURNSTILE_SECRET_KEY;
