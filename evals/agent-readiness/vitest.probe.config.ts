import path from "node:path";
import { defineConfig } from "vite-plus";

const candidatePath = process.env.EVAL_CANDIDATE_PATH
  ? path.resolve(process.env.EVAL_CANDIDATE_PATH)
  : path.resolve("evals/agent-readiness/probes/env-fallback.tsx");

export default defineConfig({
  resolve: {
    alias: {
      "@eval-candidate": candidatePath,
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    include: ["evals/agent-readiness/probes/**/*.probe.tsx"],
  },
});
