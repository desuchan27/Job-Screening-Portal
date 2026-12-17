import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
  {
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // warn and info stay allowed until HARD-03 adds a logger.
      "no-console": ["error", { allow: ["error", "warn", "info"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "no-warning-comments": ["warn", { terms: ["todo", "fixme", "hack"], location: "start" }],
    },
  },
  {
    // Command-line scripts print their results.
    files: ["scripts/**"],
    rules: { "no-console": "off" },
  },
  // Last, so formatting rules that would fight Prettier are switched off.
  prettier,
]);

export default eslintConfig;
