// Values Next.js copies into the browser bundle at build time, so nothing secret belongs here. Each key is
// read by its full name because Next.js only inlines literal process.env.NEXT_PUBLIC_* references.
export const clientEnv = {
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || undefined,
};
