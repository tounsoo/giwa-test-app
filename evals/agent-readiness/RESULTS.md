# Giwa Agent-Readiness Eval Results

- **Eval**: `giwa-agent-readiness-v1` (criteria `v1.0.0`)
- **Frozen Judge SHA-256**: `f18c822bc122ad544f5bf9bbdfc9cce9cdf1bacb02fc8f55a6325097fcf655b6`
- **Runs**: 15 paired fresh-context candidates (5 tasks × 3 conditions)
- **Guard Regressions**: 5 (FAIL)

## Summary by Condition

| Condition | Description                                                                      | Mean Score (/100) | Functional (/35) | A11y (/25) | Typecheck (/15) | Giwa Lint (/25) | Non-Migration Lint | Axe Violations | Total LOC |
| --------- | -------------------------------------------------------------------------------- | ----------------: | ---------------: | ---------: | --------------: | --------------: | -----------------: | -------------: | --------: |
| `cond-a`  | Raw @tounsoo/todae (no Giwa)                                                     |         **88.67** |            32.67 |      25.00 |           15.00 |           16.00 |                  0 |              0 |      1650 |
| `cond-b`  | @tounsoo/giwa types only (no docs, skills, patterns, manifest, llms.txt, or CLI) |         **90.00** |            35.00 |      15.00 |           15.00 |           25.00 |                  0 |              2 |      1283 |
| `cond-c`  | Full Agent-Ready @tounsoo/giwa                                                   |         **88.25** |            33.25 |      15.00 |           15.00 |           25.00 |                  0 |              2 |      1212 |

## Ablation Deltas

- **Condition C vs Condition A (Full Agent-Ready Giwa vs Raw Todae)**: `-0.42` points
- **Condition C vs Condition B (Agent Surfaces vs Types-Only Giwa)**: `-1.75` points
- **Condition B vs Condition A (Component Wrappers Alone vs Raw Todae)**: `+1.33` points

## Per-Task Breakdown

| Task     | Condition |  Total | Functional  | A11y        | TS Errors | Giwa Lint | Non-Migration Lint | Axe Violations | LOC |
| -------- | --------- | -----: | ----------- | ----------- | --------: | --------: | -----------------: | -------------: | --: |
| `task-1` | `cond-a`  |  90.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         2 |                  0 |              0 | 276 |
| `task-2` | `cond-a`  |  90.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         2 |                  0 |              0 | 274 |
| `task-3` | `cond-a`  |  85.00 | 3/3 (35.00) | 1/1 (25.00) |         0 |         3 |                  0 |              0 | 233 |
| `task-4` | `cond-a`  |  95.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         1 |                  0 |              0 | 279 |
| `task-5` | `cond-a`  |  83.33 | 2/3 (23.33) | 1/1 (25.00) |         0 |         1 |                  0 |              0 | 588 |
| `task-1` | `cond-b`  | 100.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 219 |
| `task-2` | `cond-b`  |  75.00 | 4/4 (35.00) | 0/1 (0.00)  |         0 |         0 |                  0 |              1 | 182 |
| `task-3` | `cond-b`  | 100.00 | 3/3 (35.00) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 195 |
| `task-4` | `cond-b`  | 100.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 258 |
| `task-5` | `cond-b`  |  75.00 | 3/3 (35.00) | 0/1 (0.00)  |         0 |         0 |                  0 |              1 | 429 |
| `task-1` | `cond-c`  |  91.25 | 3/4 (26.25) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 269 |
| `task-2` | `cond-c`  |  75.00 | 4/4 (35.00) | 0/1 (0.00)  |         0 |         0 |                  0 |              1 | 220 |
| `task-3` | `cond-c`  | 100.00 | 3/3 (35.00) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 199 |
| `task-4` | `cond-c`  | 100.00 | 4/4 (35.00) | 1/1 (25.00) |         0 |         0 |                  0 |              0 | 288 |
| `task-5` | `cond-c`  |  75.00 | 3/3 (35.00) | 0/1 (0.00)  |         0 |         0 |                  0 |              1 | 236 |

## Guard Failures

- cond-c axe violations 2 > 0
- cond-c functional pass rate 0.94 < 1
- cond-c mean 88.25 did not beat cond-b mean 90
- cond-c mean 88.25 did not beat cond-a mean 88.67
- cond-c functional drop on task-1: 26.25 < cond-a 35
