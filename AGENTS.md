# giwa-test-app Agent Instructions

This repository is the **Outside Consumer** verification application ("Staff Console") for `@tounsoo/giwa`.

## Agent Surfaces (Installed Package)

Before writing UI components or CSS here, consult the installed npm surfaces in `node_modules/@tounsoo/giwa/`:

- Index & quick setup: [node_modules/@tounsoo/giwa/llms.txt](./node_modules/@tounsoo/giwa/llms.txt)
- Machine-readable contract: [node_modules/@tounsoo/giwa/manifest.json](./node_modules/@tounsoo/giwa/manifest.json)
- Agent pattern skills: `node_modules/@tounsoo/giwa/skills/giwa-*/SKILL.md`
- Pattern manifests & EN/KO docs: `node_modules/@tounsoo/giwa/patterns/*.json` and `node_modules/@tounsoo/giwa/docs/patterns/{en,ko}/*.md`
- Terminal discovery helpers: `pnpm exec giwa info <Component>`, `pnpm exec giwa pattern <id>`, `pnpm exec giwa scaffold <pattern>`

## Rules & Enforcers

| Rule                                                                                                                                            | Enforcer                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Standalone `@tounsoo/giwa` setup + self-contained `@tounsoo/giwa/styles.css` before `@layer app` (zero direct `@tounsoo/todae` runtime imports) | `pnpm exec giwa doctor --json`                                   |
| Giwa lint rules (TS/TSX + CSS tokens + `!important`) with zero diagnostics                                                                      | `pnpm exec giwa lint src` + `pnpm exec vp check --deny-warnings` |
| Bilingual `en`/`ko` and `axe-core` zero violations                                                                                              | `pnpm exec vp test`                                              |
| Log consumer friction with `@tounsoo/giwa`                                                                                                      | `giwa-fitness/<YYYY-MM-DD>-<task>.md`                            |
