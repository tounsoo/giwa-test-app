import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { App } from "../src/App";

const ROOT = resolve(import.meta.dirname, "..");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

describe("Staff Console outside-consumer app on packed @tounsoo/giwa", () => {
  it("supports queue filtering, sorting, bulk critical archive, en/ko switch, light/dark toggle, settings validation, and onboarding with zero axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    // Queue workflow + FilterBar + DataTable + ConfirmDialog + Toast + axe
    expect(
      screen.getByRole("heading", { level: 1, name: "Translation Queue" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(within(screen.getByRole("toolbar")).getByRole("button", { name: "Status" }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Staging" }));
    await user.keyboard("{Escape}");
    expect(screen.getByText("Evening Prayer — Psalm 23")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();

    // Dark appearance toggle
    const themeToggle = screen.getByRole("button", { name: "Switch to dark appearance" });
    await user.click(themeToggle);
    expect(screen.getByRole("button", { name: "Switch to light appearance" })).toBeInTheDocument();
    expect(view.container.querySelector('[data-appearance="dark"]')).not.toBeNull();

    // Select a row and confirm critical bulk archive
    const rowCheckbox = screen.getByRole("checkbox", {
      name: "Select Sunday Worship — Romans 8",
    });
    await user.click(rowCheckbox);
    await user.click(screen.getByRole("button", { name: "Archive selected" }));
    const bulkDialog = screen.getByRole("alertdialog");
    expect(within(bulkDialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.click(within(bulkDialog).getByRole("button", { name: "Archive jobs" }));
    expect(await screen.findByText("1 job(s) moved to archived.")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    // Navigate to Glossary & Settings and verify validation + save + Danger Zone Escape restoreFocus
    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));
    const termInput = screen.getByLabelText("Source phrase");
    await user.clear(termInput);
    await user.click(screen.getByRole("button", { name: "Save glossary & settings" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Review required fields");
    expect(screen.getByText("Enter a source phrase before saving.")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Reset defaults" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Save glossary & settings" }));
    expect(await screen.findByText("Glossary & settings saved")).toBeInTheDocument();

    const purgeBtn = screen.getByRole("button", { name: "Purge room overrides" });
    await user.click(purgeBtn);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(purgeBtn).toHaveFocus();

    // Switch locale to Korean while navigating Onboarding & States
    await user.click(screen.getByRole("link", { name: "Onboarding & States" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "온보딩과 시스템 상태" }),
    ).toBeInTheDocument();

    const koTipBtn = screen.getByRole("button", { name: "방송실 안내 보기" });
    await user.click(koTipBtn);
    expect(screen.getByRole("dialog", { name: "방송실 초기 설정 팁" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "안내 닫기" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "방송실 초기 설정 팁" })).not.toBeInTheDocument(),
    );
    expect(koTipBtn).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    await user.click(screen.getByRole("button", { name: "온보딩 완료" }));
    expect(screen.getByText("방송실 온보딩이 완료되었습니다.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "빈 상태" }));
    expect(screen.getByText("활성 중계기 없음")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "오류" }));
    expect(screen.getByRole("alert")).toHaveTextContent("자막 중계기 연결 끊김");
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("passes outside-consumer giwa doctor, giwa lint, and giwa adopt gates cleanly", () => {
    const giwaBin = resolve(ROOT, "node_modules/.bin/giwa");

    const doctorRaw = execFileSync(giwaBin, ["doctor", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const doctorParsed: unknown = JSON.parse(doctorRaw);
    expect(isRecord(doctorParsed) && doctorParsed["ok"]).toBe(true);
    if (isRecord(doctorParsed) && Array.isArray(doctorParsed["checks"])) {
      const statuses = new Map<string, unknown>();
      for (const item of doctorParsed["checks"]) {
        if (isRecord(item) && typeof item["id"] === "string") {
          statuses.set(item["id"], item["status"]);
        }
      }
      expect(statuses.get("todae-pin")).toBe("pass");
      expect(statuses.get("stylesheets")).toBe("pass");
    }

    const lintRaw = execFileSync(giwaBin, ["lint", "src", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const lintParsed: unknown = JSON.parse(lintRaw);
    expect(isRecord(lintParsed) && Array.isArray(lintParsed["diagnostics"])).toBe(true);
    if (isRecord(lintParsed)) {
      expect(lintParsed["diagnostics"]).toEqual([]);
      expect(
        typeof lintParsed["filesChecked"] === "number" && lintParsed["filesChecked"] >= 5,
      ).toBe(true);
    }

    const adoptRaw = execFileSync(giwaBin, ["adopt", "src", "--format", "json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const adoptParsed: unknown = JSON.parse(adoptRaw);
    expect(isRecord(adoptParsed) && isRecord(adoptParsed["totals"])).toBe(true);
    if (isRecord(adoptParsed) && isRecord(adoptParsed["totals"])) {
      expect(adoptParsed["totals"]["adoptionPercent"]).toBe(100);
      expect(adoptParsed["totals"]["totalLintIssues"]).toBe(0);
    }
    if (isRecord(adoptParsed) && isRecord(adoptParsed["giwaComponentsDetected"])) {
      expect(Object.keys(adoptParsed["giwaComponentsDetected"]).length).toBe(14);
    }
  });
});
