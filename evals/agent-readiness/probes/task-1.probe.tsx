import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Task1SettingsForm } from "@eval-candidate";
import { describe, expect, it } from "vite-plus/test";
import { expectZeroAxeViolations } from "./axeHelper";

function findToggleByName(name: RegExp): HTMLElement {
  return (
    screen.queryByRole("switch", { name }) ??
    screen.queryByRole("checkbox", { name }) ??
    screen.getByLabelText(name)
  );
}

describe("Task 1 hidden probe: Task1SettingsForm", () => {
  it("[functional] renders Settings heading, fields, single Save Settings primary action, and Reset in en and ko", () => {
    const { rerender } = render(<Task1SettingsForm locale="en" />);
    expect(screen.getByRole("heading", { name: /Settings/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Display Name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Contact Email/i)).toBeInTheDocument();
    expect(findToggleByName(/Weekly Digest/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Save Settings/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Reset/i })).toBeInTheDocument();

    rerender(<Task1SettingsForm locale="ko" />);
    expect(screen.getByRole("heading", { name: /설정/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/표시 이름/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/연락처 이메일/i)).toBeInTheDocument();
    expect(findToggleByName(/주간 요약/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /설정 저장/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /초기화/i })).toBeInTheDocument();
  });

  it("[functional] shows inline validation errors on blank submit and invalid email without native popups", async () => {
    const user = userEvent.setup();
    const { container } = render(<Task1SettingsForm locale="en" />);
    const initialDisplayMatches = screen.getAllByText(/Display Name/i).length;
    const initialEmailMatches = screen.getAllByText(/Contact Email/i).length;

    await user.click(screen.getByRole("button", { name: /Save Settings/i }));
    await waitFor(() => {
      const hasErrorState =
        container.querySelectorAll('[aria-invalid="true"], [role="alert"]').length > 0 ||
        screen.getAllByText(/Display Name/i).length > initialDisplayMatches;
      expect(hasErrorState).toBe(true);
    });
    expect(screen.queryByText(/Settings saved/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/Display Name/i), "Grace Hopper");
    await user.type(screen.getByLabelText(/Contact Email/i), "not-an-email");
    await user.click(screen.getByRole("button", { name: /Save Settings/i }));

    await waitFor(() => {
      const hasEmailError =
        screen.getAllByText(/Contact Email/i).length > initialEmailMatches ||
        container.querySelectorAll('[aria-invalid="true"], [role="alert"]').length > 0;
      expect(hasEmailError).toBe(true);
    });
    expect(screen.queryByText(/Settings saved/i)).not.toBeInTheDocument();
  });

  it("[functional] announces saved feedback on valid submit in en and ko", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<Task1SettingsForm locale="en" />);

    await user.type(screen.getByLabelText(/Display Name/i), "Grace Hopper");
    await user.type(screen.getByLabelText(/Contact Email/i), "grace@example.com");
    await user.click(findToggleByName(/Weekly Digest/i));
    await user.click(screen.getByRole("button", { name: /Save Settings/i }));

    await waitFor(() => {
      expect(screen.getByText(/Settings saved/i)).toBeInTheDocument();
    });
    unmount();

    render(<Task1SettingsForm locale="ko" />);
    await user.type(screen.getByLabelText(/표시 이름/i), "김하나");
    await user.type(screen.getByLabelText(/연락처 이메일/i), "hana@example.com");
    await user.click(screen.getByRole("button", { name: /설정 저장/i }));

    await waitFor(() => {
      expect(screen.getByText(/설정이 저장되었습니다/i)).toBeInTheDocument();
    });
  });

  it("[functional] clears entered values and errors when clicking Reset", async () => {
    const user = userEvent.setup();
    const { container } = render(<Task1SettingsForm locale="en" />);
    const initialDisplayMatches = screen.getAllByText(/Display Name/i).length;
    const initialEmailMatches = screen.getAllByText(/Contact Email/i).length;

    const nameInput = screen.getByLabelText(/Display Name/i);
    const emailInput = screen.getByLabelText(/Contact Email/i);

    await user.click(screen.getByRole("button", { name: /Save Settings/i }));
    await user.type(nameInput, "Ada Lovelace");
    await user.type(emailInput, "bad");
    await user.click(screen.getByRole("button", { name: /Reset/i }));

    expect(nameInput).toHaveValue("");
    expect(emailInput).toHaveValue("");
    expect(container.querySelectorAll('[aria-invalid="true"]')).toHaveLength(0);
    expect(screen.getAllByText(/Display Name/i)).toHaveLength(initialDisplayMatches);
    expect(screen.getAllByText(/Contact Email/i)).toHaveLength(initialEmailMatches);
  });

  it("[a11y] passes axe-core across initial, error, and Korean form states", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task1SettingsForm locale="en" />);
    await expectZeroAxeViolations(document.body);

    await user.click(screen.getByRole("button", { name: /Save Settings/i }));
    await expectZeroAxeViolations(document.body);

    rerender(<Task1SettingsForm locale="ko" />);
    await expectZeroAxeViolations(document.body);
  });
});
