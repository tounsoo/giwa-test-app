import { giwaLint } from "@tounsoo/giwa/lint/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: [...giwaLint.jsPlugins],
    rules: { ...giwaLint.rules },
    ignorePatterns: ["dist/**", "vendor/**", "evals/agent-readiness/candidates/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {
    ignorePatterns: ["dist/**", "vendor/**", "evals/agent-readiness/candidates/**"],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
    testTimeout: 15_000,
  },
});
