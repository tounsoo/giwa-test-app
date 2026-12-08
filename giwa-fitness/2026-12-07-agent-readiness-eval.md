# Giwa-Fitness Log — Pre-Registered Agent-Readiness Eval (`@tounsoo/giwa@0.0.1` Baseline)

- **Date**: 2026-12-07
- **Evaluated Package**: `@tounsoo/giwa` (`vendor/tounsoo-giwa-0.0.1.tgz`, installed alongside `@tounsoo/todae@0.13.0`)
- **Eval Harness**: `evals/agent-readiness/judge.ts` (`giwa-agent-readiness-v1`, criteria `v1.0.0`)
- **Frozen Judge Criteria SHA-256**: `f18c822bc122ad544f5bf9bbdfc9cce9cdf1bacb02fc8f55a6325097fcf655b6`
- **Full Scores**: [evals/agent-readiness/RESULTS.md](../evals/agent-readiness/RESULTS.md)

## 1. Honest Paired Ablation Summary (15 Blinded Subagents)

| Condition | Description                      | Mean (/100) | Func (/35) | A11y (/25) | TS (/15) |             Lint (/25) | Axe Violations | Total LOC |
| --------- | -------------------------------- | ----------: | ---------: | ---------: | -------: | ---------------------: | -------------: | --------: |
| `cond-a`  | Raw `@tounsoo/todae` (no Giwa)   |   **88.67** |      32.67 |      25.00 |    15.00 | 16.00 (`9` violations) |              0 |     1,650 |
| `cond-b`  | `@tounsoo/giwa` types only       |   **90.00** |      35.00 |      15.00 |    15.00 | 25.00 (`0` violations) |              2 |     1,283 |
| `cond-c`  | Full Agent-Ready `@tounsoo/giwa` |   **88.25** |      33.25 |      15.00 |    15.00 | 25.00 (`0` violations) |              2 |     1,212 |

`cond-b` and `cond-c` eliminated all `9` lint violations present in raw `cond-a` and cut candidate code volume by **22–26%** (`1,650 -> 1,283 / 1,212` LOC), while exposing **3 real baseline defects** (`5` recorded pre-fix guard failures — never masked).

## 2. Recorded Consumer Friction & Upstream Fixes

### Finding 1: `cond-c/task-1` — Form Reset guidance caused retained `aria-invalid` state (`misread-docs`)

- **Symptom**: Functional probe `3/4` failed after clicking **Reset** following invalid submit. `skills/giwa-forms-and-validation/SKILL.md` (`0.0.1`) recommended `<Button.Root type="button" variant="secondary">` for both Cancel and Reset buttons without mentioning that `@tounsoo/todae`'s `<Form.Root>` only resets internal `aria-invalid` tracking when a native `<form>` `reset` event fires (`type="reset"` or `formRef.current?.reset()`).
- **Upstream Fix**: Fixed in `tounsoo/giwa` PR #21 (`skills/giwa-forms-and-validation/SKILL.md`, `docs/patterns/{en,ko}/forms-and-validation.md`) and logged in `todae-fitness/2026-12-07-05-brand-tokens-and-eval-gaps.md`.

### Finding 2: `cond-b/task-2` & `cond-c/task-2` — Empty `DataTable` skipped heading level (`heading-order`)

- **Symptom**: `axe-core` flagged `heading-order (moderate)` when `<DataTable>` rendered empty beneath `<PageHeader>` (`<h1>`), because `DataTable.tsx` (`0.0.1`) hardcoded `<EmptyState titleAs="h3" />`.
- **Upstream Fix**: Fixed in `tounsoo/giwa` PR #21 (`DataTable` adds `emptyTitleAs?: EmptyStateTitleAs = "h2"` and `axe-core` test under `<PageHeader>`).

### Finding 3: `cond-b/task-5` & `cond-c/task-5` — `AppShell` `Splitter.Handle` outside landmarks (`region`)

- **Symptom**: `axe-core` flagged `region (moderate)` on focusable `<Splitter.Handle role="separator" tabIndex={0}>` because Todae's `Splitter.Root` requires direct `[Panel, Handle, Panel]` children outside `<nav>` and `<main>`. Wrapping `Splitter.Root` in `role="region"` triggers `landmark-main-is-top-level`.
- **Upstream Fix**: Logged in `tounsoo/giwa` `todae-fitness/2026-12-07-05-brand-tokens-and-eval-gaps.md` (Draft #9) for `@tounsoo/todae` landmark ergonomics.

## 3. Reproducibility & Post-Fix Gate

- `pnpm run eval:verify` verifies the frozen judge SHA-256 and exact deterministic parity with `evals/agent-readiness/results/scores.json` + `guardChecks` on every CI run.
- `pnpm run eval:gate` (`--verify-results --assert-guards`) fails whenever any guard regression exists and is reserved for re-running paired candidates once `@tounsoo/giwa@0.1.0` lands.
