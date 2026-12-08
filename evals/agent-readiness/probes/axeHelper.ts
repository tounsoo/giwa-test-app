import axe from "axe-core";
import { expect } from "vite-plus/test";

export interface AxeCheckOptions {
  readonly includeRegion?: boolean;
}

export async function expectZeroAxeViolations(
  target: HTMLElement,
  options?: AxeCheckOptions,
): Promise<void> {
  const results = await axe.run(target, {
    rules: {
      "color-contrast": { enabled: false },
      ...(options?.includeRegion ? {} : { region: { enabled: false } }),
    },
  });
  if (results.violations.length > 0) {
    const details = results.violations
      .map((violation) => `${violation.id}(${violation.impact ?? "unknown"}): ${violation.help}`)
      .join("; ");
    expect.fail(`AXE_VIOLATION_COUNT:${results.violations.length} | ${details}`);
  }
}
