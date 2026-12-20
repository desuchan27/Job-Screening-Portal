import path from "node:path";
import { defineConfig } from "vitest/config";

const src = path.resolve(import.meta.dirname, "src");

export default defineConfig({
  resolve: {
    alias: [
      { find: /^@\//, replacement: `${src}/` },
      // The real package throws outside Next's server bundle; tests import server modules directly.
      {
        find: "server-only",
        replacement: path.resolve(import.meta.dirname, "tests/support/empty-module.ts"),
      },
    ],
  },
  test: {
    environment: "node",
    restoreMocks: true,
    include: ["src/**/*.test.ts"],
    setupFiles: ["tests/setup-env.ts"],
    coverage: {
      provider: "v8",
      include: ["src/server/**", "src/lib/**"],
      exclude: ["**/*.test.ts"],
      reporter: ["text-summary", "html"],
    },
  },
});
