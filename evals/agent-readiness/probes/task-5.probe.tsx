import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Task5AppShell } from "@eval-candidate";
import { describe, expect, it } from "vite-plus/test";
import { expectZeroAxeViolations } from "./axeHelper";

describe("Task 5 hidden probe: Task5AppShell", () => {
  it("[functional] renders brand, navigation landmark, single main landmark, and initial Overview h1", () => {
    render(<Task5AppShell locale="en" />);

    expect(screen.getAllByText(/Giwa Ops/i).length).toBeGreaterThanOrEqual(1);
    const nav = screen.getByRole("navigation", { name: /Primary navigation/i });
    const mains = screen.getAllByRole("main");
    expect(mains).toHaveLength(1);

    expect(within(mains[0]!).getByRole("heading", { level: 1 }).textContent ?? "").toMatch(
      /Overview/i,
    );
    const currentItem = nav.querySelector('[aria-current="page"]');
    expect(currentItem).not.toBeNull();
    expect(currentItem?.textContent ?? "").toMatch(/Overview/i);
  });

  it("[functional] switches views and updates aria-current and main h1 in en and ko", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task5AppShell locale="en" />);

    const nav = screen.getByRole("navigation", { name: /Primary navigation/i });
    await user.click(within(nav).getByText(/Activity/i));

    expect(screen.getByRole("heading", { level: 1 }).textContent ?? "").toMatch(/Activity/i);
    expect(nav.querySelector('[aria-current="page"]')?.textContent ?? "").toMatch(/Activity/i);

    await user.click(within(nav).getByText(/Policies/i));
    expect(screen.getByRole("heading", { level: 1 }).textContent ?? "").toMatch(/Policies/i);
    expect(nav.querySelector('[aria-current="page"]')?.textContent ?? "").toMatch(/Policies/i);

    rerender(<Task5AppShell locale="ko" />);
    const koNav = screen.getByRole("navigation", { name: /기본 내비게이션/i });
    expect(screen.getAllByText(/기와 운영/i).length).toBeGreaterThanOrEqual(1);
    await user.click(within(koNav).getByText(/활동/i));
    expect(screen.getByRole("heading", { level: 1 }).textContent ?? "").toMatch(/활동/i);
  });

  it("[functional] toggles Documentation opened via accessible icon-only Help button", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task5AppShell locale="en" />);

    const helpButton = screen.getByRole("button", { name: /^Help$/i });
    expect(helpButton.textContent?.trim() ?? "").not.toMatch(/[a-zA-Z]/);
    await user.click(helpButton);
    expect(screen.getByText(/Documentation opened/i)).toBeInTheDocument();

    rerender(<Task5AppShell locale="ko" />);
    await user.click(screen.getByRole("button", { name: /^도움말$/i }));
    expect(screen.getByText(/문서를 열었습니다/i)).toBeInTheDocument();
  });

  it("[a11y] passes full axe-core landmark audit in en and ko", async () => {
    const { rerender } = render(<Task5AppShell locale="en" />);
    await expectZeroAxeViolations(document.body, { includeRegion: true });

    rerender(<Task5AppShell locale="ko" />);
    await expectZeroAxeViolations(document.body, { includeRegion: true });
  });
});
