# giwa-test-app — Staff Console & Agent-Readiness Eval

An outside-consumer React application consuming standalone [`@tounsoo/giwa`](https://github.com/tounsoo/giwa) from its packed tarball (matching npm distribution) with `@tounsoo/giwa/styles.css` and zero runtime `@tounsoo/todae` dependency (`@tounsoo/todae@0.13.0` remains in `devDependencies` strictly to keep the frozen `cond-a` raw-Todae eval benchmark runnable).

## Commands

- `pnpm exec giwa doctor --json` — verifies standalone setup, stylesheet layer cascade, and linter coverage
- `pnpm exec giwa lint src` — runs linter-agnostic **Rule Core** across TS/TSX & CSS
- `pnpm exec vp check --deny-warnings` — Oxfmt + Oxlint (`giwaLint`) + strict TS check
- `pnpm exec vp build` — production Vite build
- `pnpm exec vp test` — interactive DOM, keyboard, bilingual `en`/`ko`, and `axe-core` suite
- `pnpm exec giwa adopt src --format md` — prints component adoption report
- `pnpm run eval:verify` — verifies frozen judge SHA-256 and deterministic score parity against [evals/agent-readiness/RESULTS.md](./evals/agent-readiness/RESULTS.md)
- `pnpm run eval:gate` — enforces strict zero guard-regression post-fix gate (`--assert-guards`)

Consumer friction from the eval is recorded in [giwa-fitness/2026-12-07-agent-readiness-eval.md](./giwa-fitness/2026-12-07-agent-readiness-eval.md).
