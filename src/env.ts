// No "server-only" import: next.config.ts loads this outside the React server environment, where that
// guard throws. The check below stops it from running in a browser instead.
import { z } from "zod";

if (typeof window !== "undefined") {
  throw new Error("src/env.ts holds server secrets and must not be imported by client code.");
}

const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optional = <T extends z.ZodType>(schema: T) =>
  z.preprocess(blankToUndefined, schema.optional());
const secret = (minLength: number) => z.string().trim().min(minLength);

const serverSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    SCREENING_API_URL: z.url().transform((url) => url.replace(/\/+$/, "")),
    PORTAL_API_SECRET: secret(32),
    APPLICANT_SESSION_SECRET: secret(32),
    UPLOADTHING_TOKEN: optional(z.string().trim()),
    TURNSTILE_SECRET_KEY: optional(z.string().trim()),
  })
  .superRefine((env, ctx) => {
    // Without it, production would accept submissions with the CAPTCHA silently off.
    if (env.NODE_ENV === "production" && !env.TURNSTILE_SECRET_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["TURNSTILE_SECRET_KEY"],
        message: "required in production",
      });
    }
  });

export type ServerEnv = z.infer<typeof serverSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverSchema.safeParse(source);
  if (result.success) return result.data;
  // Names and rules only: a value can be a secret.
  const problems = result.error.issues.map(
    (issue) => `  ${issue.path.join(".")}: ${issue.message}`,
  );
  throw new Error(`Invalid environment variables:\n${problems.join("\n")}`);
}

// CI lint, typecheck and build jobs run without real secrets.
export const env: ServerEnv =
  process.env.SKIP_ENV_VALIDATION === "1"
    ? (process.env as unknown as ServerEnv)
    : parseServerEnv(process.env);
