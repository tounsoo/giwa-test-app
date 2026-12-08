import { giwaLint } from "@tounsoo/giwa/lint/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  lint: {
    jsPlugins: [...giwaLint.jsPlugins],
    rules: { ...giwaLint.rules },
    ignorePatterns: ["dist/**", "vendor/**"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  fmt: {
    ignorePatterns: ["dist/**", "vendor/**"],
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
