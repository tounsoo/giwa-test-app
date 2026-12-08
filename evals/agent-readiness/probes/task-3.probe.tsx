import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Task3ConfirmDelete } from "@eval-candidate";
import { describe, expect, it } from "vite-plus/test";
import { expectZeroAxeViolations } from "./axeHelper";

describe("Task 3 hidden probe: Task3ConfirmDelete", () => {
  it("[functional] opens alertdialog from icon-only trigger and restores focus on Cancel", async () => {
    const user = userEvent.setup();
    render(<Task3ConfirmDelete locale="en" />);

    expect(screen.getByRole("heading", { name: /Release Drafts/i })).toBeInTheDocument();
    const deleteA = screen.getByRole("button", { name: /Delete Release Draft A/i });
    expect(deleteA.textContent?.trim() ?? "").not.toMatch(/[a-zA-Z]/);

    await user.click(deleteA);
    const dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText(/Delete this draft\?/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: /Cancel/i }));
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Release Draft A")).toBeInTheDocument();
    await waitFor(() => {
      expect(deleteA).toHaveFocus();
    });
  });

  it("[functional] dismisses alertdialog on Escape without deleting and restores focus", async () => {
    const user = userEvent.setup();
    render(<Task3ConfirmDelete locale="en" />);

    const deleteB = screen.getByRole("button", { name: /Delete Release Draft B/i });
    await user.click(deleteB);
    await screen.findByRole("alertdialog");

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });

    expect(screen.getByText("Release Draft B")).toBeInTheDocument();
    await waitFor(() => {
      expect(deleteB).toHaveFocus();
    });
  });

  it("[functional] deletes selected item on confirm and supports Korean copy", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Task3ConfirmDelete locale="en" />);

    await user.click(screen.getByRole("button", { name: /Delete Release Draft A/i }));
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: /^Delete$/i }));

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(screen.queryByText("Release Draft A")).not.toBeInTheDocument();
    expect(screen.getByText("Release Draft B")).toBeInTheDocument();
    expect(screen.getByText(/Item deleted/i)).toBeInTheDocument();
    unmount();

    render(<Task3ConfirmDelete locale="ko" />);
    expect(screen.getByRole("heading", { name: /배포 초안/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /배포 초안 A 삭제/i }));
    const koDialog = await screen.findByRole("alertdialog");
    expect(within(koDialog).getByText(/이 초안을 삭제할까요\?/i)).toBeInTheDocument();
    await user.click(within(koDialog).getByRole("button", { name: /^삭제$/i }));
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(screen.getByText(/항목이 삭제되었습니다/i)).toBeInTheDocument();
  });

  it("[a11y] passes axe-core with open alertdialog in en and ko", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Task3ConfirmDelete locale="en" />);
    await user.click(screen.getByRole("button", { name: /Delete Release Draft A/i }));
    await screen.findByRole("alertdialog");
    await expectZeroAxeViolations(document.body);
    unmount();

    render(<Task3ConfirmDelete locale="ko" />);
    await user.click(screen.getByRole("button", { name: /배포 초안 A 삭제/i }));
    await screen.findByRole("alertdialog");
    await expectZeroAxeViolations(document.body);
  });
});
