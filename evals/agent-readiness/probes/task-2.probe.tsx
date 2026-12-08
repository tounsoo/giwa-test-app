import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Task2StaffQueue } from "@eval-candidate";
import { describe, expect, it } from "vite-plus/test";
import { expectZeroAxeViolations } from "./axeHelper";

describe("Task 2 hidden probe: Task2StaffQueue", () => {
  it("[functional] renders Review Queue heading, table headers, and all 5 members in en and ko", () => {
    const { rerender } = render(<Task2StaffQueue locale="en" />);
    expect(screen.getByRole("heading", { name: /Review Queue/i })).toBeInTheDocument();

    const table = screen.getByRole("table");
    expect(within(table).getByRole("columnheader", { name: /Member/i })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: /Service/i })).toBeInTheDocument();
    expect(within(table).getByRole("columnheader", { name: /Status/i })).toBeInTheDocument();

    for (const member of ["Kim Hana", "Park Minho", "Lee Jihoon", "Choi Sora", "Jung Yuna"]) {
      expect(within(table).getByText(member)).toBeInTheDocument();
    }

    rerender(<Task2StaffQueue locale="ko" />);
    expect(screen.getByRole("heading", { name: /검토 대기열/i })).toBeInTheDocument();
    const koTable = screen.getByRole("table");
    expect(within(koTable).getByRole("columnheader", { name: /구성원/i })).toBeInTheDocument();
    expect(within(koTable).getByRole("columnheader", { name: /서비스/i })).toBeInTheDocument();
    expect(within(koTable).getByRole("columnheader", { name: /상태/i })).toBeInTheDocument();
  });

  it("[functional] filters rows cleanly via Blocked and All status filter buttons", async () => {
    const user = userEvent.setup();
    render(<Task2StaffQueue locale="en" />);

    await user.click(screen.getByRole("button", { name: /^Blocked$/i }));
    expect(screen.getByText("Lee Jihoon")).toBeInTheDocument();
    expect(screen.getByText("Jung Yuna")).toBeInTheDocument();
    expect(screen.queryByText("Kim Hana")).not.toBeInTheDocument();
    expect(screen.queryByText("Park Minho")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^All$/i }));
    expect(screen.getByText("Kim Hana")).toBeInTheDocument();
    expect(screen.getByText("Park Minho")).toBeInTheDocument();
    expect(screen.getByText("Choi Sora")).toBeInTheDocument();
  });

  it("[functional] supports Search filtering, Member sorting, and accessible EmptyState on zero matches", async () => {
    const user = userEvent.setup();
    render(<Task2StaffQueue locale="en" />);

    const table = screen.getByRole("table");
    const memberHeader = within(table).getByRole("columnheader", { name: /Member/i });
    const sortBefore = memberHeader.getAttribute("aria-sort");
    const firstRowBefore = table.querySelector("tbody tr")?.textContent ?? "";

    const sortButton = within(memberHeader).getByRole("button", {
      name: /Member/i,
    });
    await user.click(sortButton);

    const sortAfter = memberHeader.getAttribute("aria-sort");
    const firstRowAfter = table.querySelector("tbody tr")?.textContent ?? "";
    expect(firstRowAfter !== firstRowBefore || sortBefore !== sortAfter).toBe(true);

    const searchInput = screen.getByLabelText(/Search/i);
    await user.type(searchInput, "Lee");
    expect(screen.getByText("Lee Jihoon")).toBeInTheDocument();
    expect(screen.queryByText("Kim Hana")).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, "no-match-xyz");
    expect(screen.getByText(/No matching items/i)).toBeInTheDocument();
  });

  it("[functional] toggles row selection checkboxes and renders localized selected counts", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task2StaffQueue locale="en" />);

    const checkbox = screen.getByRole("checkbox", { name: /Kim Hana/i });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();
    expect(screen.getByText(/1 selected/i)).toBeInTheDocument();

    rerender(<Task2StaffQueue locale="ko" />);
    expect(screen.getByText(/1개 선택됨/i)).toBeInTheDocument();
  });

  it("[a11y] passes axe-core in populated table, empty state, and Korean localization", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task2StaffQueue locale="en" />);
    await expectZeroAxeViolations(document.body);

    const searchInput = screen.getByLabelText(/Search/i);
    await user.type(searchInput, "no-match-xyz");
    await expectZeroAxeViolations(document.body);

    await user.clear(searchInput);
    rerender(<Task2StaffQueue locale="ko" />);
    await expectZeroAxeViolations(document.body);
  });
});
