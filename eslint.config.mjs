import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
  {
    linterOptions: { reportUnusedDisableDirectives: "error" },
    rules: {
      // Server logs go through src/lib/logger.ts, which redacts personal data.
      "no-console": "error",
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
    // The logger writes to the console; command-line scripts print their results.
    files: ["src/lib/logger.ts", "scripts/**"],
    rules: { "no-console": "off" },
  },
  // Last, so formatting rules that would fight Prettier are switched off.
  prettier,
]);

export default eslintConfig;
