# Giwa-Fitness Log: Outside-Consumer Staff Console (`tounsoo/giwa-test-app`)

```yaml
task: Outside-consumer Staff Console app consuming packed @tounsoo/giwa@0.0.1 tarball
giwa_version: 0.0.1
todae_version: 0.13.0
installation_mode: file-tarball (vendor/tounsoo-giwa-0.0.1.tgz)
outcome: done-with-minor-friction
events:
  - kind: peer-and-pin-ergonomics
    looked_in: node_modules/@tounsoo/giwa/llms.txt | node_modules/@tounsoo/giwa/package.json
    what: Consumer still must declare exact "@tounsoo/todae": "0.13.0" in its own package.json for giwa doctor to pass AND import both @tounsoo/todae/todae.css and Switch/Coachmark/Field directly from @tounsoo/todae alongside @tounsoo/giwa
    minutes_lost: 5
    proposed_giwa_change: "Consider re-exporting thin Field/Switch/Form primitives or documenting exact split (@tounsoo/giwa vs @tounsoo/todae) in giwa-setup SKILL.md"
  - kind: pnpm-tarball-skill-prompt
    looked_in: pnpm install stdout
    what: pnpm v12 emits "Agent skills awaiting approval: @tounsoo/giwa (tarball)" and records minimumReleaseAgeExclude entries into pnpm-workspace.yaml when installing a local tarball containing skills/
    minutes_lost: 2
    proposed_giwa_change: "Note pnpm v12 skill-approval notice in README / llms.txt consumer setup notes"
  - kind: coachmark-closed-dom
    looked_in: node_modules/@tounsoo/giwa/skills/giwa-onboarding/SKILL.md
    what: giwa-onboarding SKILL.md guided us directly to keep Coachmark.Root mounted with hidden={!tipOpen || undefined}, restoreFocusRef, and aria-label so restoreFocus worked on first try without failing axe-dialog-name
    minutes_lost: 0
    proposed_giwa_change: "None — skill instruction prevented a bug cleanly"
  - kind: readonly-giwalint-type-mismatch
    looked_in: node_modules/@tounsoo/giwa/dist/lint/vite-plus.d.mts
    what: giwaLint exports jsPlugins as readonly string[], causing TS2322 under vite-plus OxlintConfig when spread directly (`...giwaLint`); consumer worked around via `jsPlugins: [...giwaLint.jsPlugins]`
    minutes_lost: 3
    proposed_giwa_change: "Widen giwaLint.jsPlugins in @tounsoo/giwa/lint/vite-plus from readonly string[] to string[] so `{ ...giwaLint }` compiles directly without spreading arrays"
  - kind: ts6-css-side-effect-import
    looked_in: node_modules/@tounsoo/giwa/llms.txt | node_modules/@tounsoo/giwa/dist/index.d.mts
    what: TypeScript 6.0 rejects side-effect imports of `@tounsoo/todae/todae.css` and `@tounsoo/giwa/{tokens,styles}.css` (TS2882) unless consumer defines `src/vite-env.d.ts` declaring `*.css`
    minutes_lost: 2
    proposed_giwa_change: "Ship CSS module type stubs for ./tokens.css and ./styles.css or document `declare module '*.css'` / `vite/client` in giwa-setup SKILL.md & llms.txt"
metrics:
  giwa_components_adopted: 14
  giwa_lint_issues: 0
  axe_violations: 0
  doctor_ok: true
```
