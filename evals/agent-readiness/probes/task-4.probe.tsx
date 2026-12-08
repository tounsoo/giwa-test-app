import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Task4StateViews } from "@eval-candidate";
import { describe, expect, it } from "vite-plus/test";
import { expectZeroAxeViolations } from "./axeHelper";

describe("Task 4 hidden probe: Task4StateViews", () => {
  it("[functional] starts in ready mode displaying deploy-101 and deploy-102 in en and ko", () => {
    const { rerender } = render(<Task4StateViews locale="en" />);
    expect(screen.getByRole("heading", { name: /Deployment Logs/i })).toBeInTheDocument();
    expect(screen.getByText(/deploy-101/i)).toBeInTheDocument();
    expect(screen.getByText(/deploy-102/i)).toBeInTheDocument();

    rerender(<Task4StateViews locale="ko" />);
    expect(screen.getByRole("heading", { name: /배포 로그/i })).toBeInTheDocument();
    expect(screen.getByText(/deploy-101/i)).toBeInTheDocument();
  });

  it("[functional] shows accessible loading state in en and ko", async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<Task4StateViews locale="en" />);

    await user.click(screen.getByRole("button", { name: /Simulate Loading/i }));
    const loadingText = screen.getByText(/Loading logs/i);
    expect(loadingText).toBeInTheDocument();
    const hasAccessibleBusy =
      container.querySelector('[role="status"], [role="progressbar"], [aria-busy="true"]') !== null;
    expect(hasAccessibleBusy).toBe(true);

    rerender(<Task4StateViews locale="ko" />);
    await user.click(screen.getByRole("button", { name: /로딩 시뮬레이션/i }));
    expect(screen.getByText(/로그 불러오는 중/i)).toBeInTheDocument();
  });

  it("[functional] recovers from empty state via Load Sample Logs / 샘플 로그 불러오기", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task4StateViews locale="en" />);

    await user.click(screen.getByRole("button", { name: /Simulate Empty/i }));
    expect(screen.getByText(/No deployments yet/i)).toBeInTheDocument();
    expect(screen.queryByText(/deploy-101/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Load Sample Logs/i }));
    expect(screen.getByText(/deploy-101/i)).toBeInTheDocument();

    rerender(<Task4StateViews locale="ko" />);
    await user.click(screen.getByRole("button", { name: /빈 상태 시뮬레이션/i }));
    expect(screen.getByText(/아직 배포 내역이 없습니다/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /샘플 로그 불러오기/i }));
    expect(screen.getByText(/deploy-102/i)).toBeInTheDocument();
  });

  it("[functional] renders error alert and recovers via Retry / 다시 시도", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Task4StateViews locale="en" />);

    await user.click(screen.getByRole("button", { name: /Simulate Error/i }));
    const alert = screen.getByRole("alert");
    expect(within(alert).getByText(/Failed to load logs/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Retry/i }));
    expect(screen.getByText(/deploy-101/i)).toBeInTheDocument();

    rerender(<Task4StateViews locale="ko" />);
    await user.click(screen.getByRole("button", { name: /오류 시뮬레이션/i }));
    const koAlert = screen.getByRole("alert");
    expect(within(koAlert).getByText(/로그를 불러오지 못했습니다/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /다시 시도/i }));
    expect(screen.getByText(/deploy-101/i)).toBeInTheDocument();
  });

  it("[a11y] passes axe-core across ready, loading, empty, and error states", async () => {
    const user = userEvent.setup();
    render(<Task4StateViews locale="en" />);
    await expectZeroAxeViolations(document.body);

    await user.click(screen.getByRole("button", { name: /Simulate Loading/i }));
    await expectZeroAxeViolations(document.body);

    await user.click(screen.getByRole("button", { name: /Simulate Empty/i }));
    await expectZeroAxeViolations(document.body);

    await user.click(screen.getByRole("button", { name: /Simulate Error/i }));
    await expectZeroAxeViolations(document.body);
  });
});
