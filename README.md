# giwa-test-app — Staff Console & Agent-Readiness Eval

An outside-consumer React application consuming [`@tounsoo/giwa`](https://github.com/tounsoo/giwa) from its packed tarball (matching npm distribution) alongside pinned `@tounsoo/todae@0.13.0`.

## Commands

- `pnpm exec giwa doctor --json` — verifies exact Todae pin, stylesheet cascade order, and linter coverage
- `pnpm exec giwa lint src` — runs linter-agnostic **Rule Core** across TS/TSX & CSS
- `pnpm exec vp check --deny-warnings` — Oxfmt + Oxlint (`giwaLint`) + strict TS check
- `pnpm exec vp build` — production Vite build
- `pnpm exec vp test` — interactive DOM, keyboard, bilingual `en`/`ko`, and `axe-core` suite
- `pnpm exec giwa adopt src --format md` — prints component adoption report
