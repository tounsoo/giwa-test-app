# Giwa-Fitness Log: Single-Package Upgrade & Tier-1 Component Integration (`tounsoo/giwa-test-app`)

```yaml
task: Upgrade Staff Console to single-package @tounsoo/giwa and integrate all 10 new Tier-1 components
giwa_version: 0.0.1
todae_version: 0.13.0
installation_mode: file-tarball (vendor/tounsoo-giwa-0.0.1.tgz)
outcome: done-with-minor-friction
events:
  - kind: combobox-controlled-input-sync
    looked_in: node_modules/@tounsoo/giwa/dist/index.d.mts | node_modules/@tounsoo/giwa/docs/components/Combobox.md
    what: Controlling Combobox `value` without also controlling `inputValue` leaves the visible text input stale when localized `options` labels change (e.g., en <-> ko toggle) or when external form state resets `value` back to a default ID
    minutes_lost: 6
    proposed_giwa_change: "Consider syncing internal inputValue in @tounsoo/giwa Combobox when uncontrolled `inputValue` matches the prior option label and controlled `value` or `options` labels change externally, or document controlled inputValue + onInputValueChange as required for bilingual / resettable forms in Combobox.md"
  - kind: action-menu-trigger-ref-gap
    looked_in: node_modules/@tounsoo/giwa/dist/index.d.mts
    what: ActionMenuProps does not accept `triggerRef` or forward a ref to its trigger button, requiring a wrapper container querySelector in DataTable cells to capture the row button for ResponsiveSheet restoreFocusRef
    minutes_lost: 4
    proposed_giwa_change: "Add optional `triggerRef?: Ref<HTMLButtonElement>` to ActionMenuProps and merge it cleanly with Menu.Trigger so downstream overlays opened from menu items can restore focus reliably"
  - kind: accordion-summary-query-semantics
    looked_in: node_modules/@tounsoo/giwa/docs/components/Accordion.md
    what: Accordion renders native `<details>`/`<summary>` disclosure controls (`<summary>` does not map to ARIA role=\"button\" in jsdom Testing Library `getByRole`), surprising test authors expecting `role=\"button\"`
    minutes_lost: 2
    proposed_giwa_change: "Note native `<details>`/`<summary>` semantics (`getByText` / details `[open]` assertions) in Accordion.md testing/usage section"
metrics:
  giwa_components_adopted: 24
  giwa_lint_issues: 0
  axe_violations: 0
  doctor_ok: true
```
