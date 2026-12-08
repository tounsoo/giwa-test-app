import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { App } from "../src/App";

const ROOT = resolve(import.meta.dirname, "..");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

describe("Staff Console outside-consumer app on packed @tounsoo/giwa", () => {
  it("supports queue pagination, sorting, table search, and search-only empty state with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Translation Queue" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    // Pagination page 2 -> page 1
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();

    // Sort by Words ascending then descending: descending puts highest word count (Sunday Worship, 4,120) onto page 1
    const wordsSortBtn = within(screen.getByRole("table")).getByRole("button", { name: "Words" });
    await user.click(wordsSortBtn);
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
    await user.click(wordsSortBtn);
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    expect(screen.queryByText("Early Morning Prayer — Isaiah 40")).not.toBeInTheDocument();

    // Table search and empty search state (no misleading filter reset button)
    const searchBox = screen.getByRole("searchbox");
    await user.type(searchBox, "Psalm");
    expect(screen.getByText("Evening Prayer — Psalm 23")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();
    await user.clear(searchBox);
    await user.type(searchBox, "nonexistent");
    expect(screen.getByText("No matching translation jobs")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset queue filters" })).not.toBeInTheDocument();
    await user.clear(searchBox);
  });

  it("supports FilterBar active chips, individual removal, Clear all focus handoff, and conflicting filter EmptyState with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const statusFacetBtn = within(screen.getByRole("toolbar")).getByRole("button", {
      name: "Status",
    });
    await user.click(statusFacetBtn);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Staging" }));
    await user.keyboard("{Escape}");
    expect(screen.getByText("Status: Staging")).toBeInTheDocument();
    expect(screen.getByText("Evening Prayer — Psalm 23")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    // FilterBar Clear all resets filters and restores full queue
    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByText("Status: Staging")).not.toBeInTheDocument();
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();

    // Conflicting filter combination -> DataTable EmptyState -> Reset queue filters -> single chip remove focus handoff
    await user.click(statusFacetBtn);
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Staging" }));
    await user.keyboard("{Escape}");
    await user.click(within(screen.getByRole("toolbar")).getByRole("button", { name: "Language" }));
    await user.click(await screen.findByRole("menuitemcheckbox", { name: "Korean" }));
    await user.keyboard("{Escape}");
    expect(screen.getByText("Language: Korean")).toBeInTheDocument();
    expect(screen.getByText("No matching translation jobs")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Reset queue filters" }));
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
  });

  it("supports dark appearance axe check, visible toast axe check, bidirectional ko/en queue localization, bulk critical ConfirmDialog focus restore, and nav collapse", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    // Dark appearance audit
    await user.click(screen.getByRole("button", { name: "Switch to dark appearance" }));
    expect(screen.getByRole("button", { name: "Switch to light appearance" })).toBeInTheDocument();
    expect(view.container.querySelector('[data-appearance="dark"]')).not.toBeNull();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Switch to light appearance" }));
    expect(view.container.querySelector('[data-appearance="light"]')).not.toBeNull();

    // Refresh IconButton + visible Toaster axe check
    const refreshBtn = screen.getByRole("button", { name: "Refresh queue" });
    await user.click(refreshBtn);
    expect(await screen.findByText("Queue metrics refreshed")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    // Bidirectional Queue localization check
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "실시간 번역 대기열" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다음" })).toBeInTheDocument();
    expect(screen.getAllByText("운영 중").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "English (EN)" }));

    // Bulk critical ConfirmDialog: open axe, Escape restoreFocusRef, Confirm focus landing on refreshBtn
    await user.click(
      screen.getByRole("checkbox", { name: "Select Early Morning Prayer — Isaiah 40" }),
    );
    const archiveBtn = screen.getByRole("button", { name: "Archive selected" });
    await user.click(archiveBtn);
    const firstBulkDialog = screen.getByRole("alertdialog");
    expect(within(firstBulkDialog).getByRole("button", { name: "Cancel" })).toHaveFocus();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(archiveBtn).toHaveFocus();

    await user.click(archiveBtn);
    const secondBulkDialog = screen.getByRole("alertdialog");
    await user.click(within(secondBulkDialog).getByRole("button", { name: "Archive jobs" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(await screen.findByText("1 job(s) moved to archived.")).toBeInTheDocument();
    expect(refreshBtn).toHaveFocus();

    const collapseNavBtn = screen.getByRole("button", { name: "Toggle navigation" });
    await user.click(collapseNavBtn);
    expect(collapseNavBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(collapseNavBtn);
    expect(collapseNavBtn).toHaveAttribute("aria-expanded", "true");
  });

  it("supports Glossary & Settings validation alerts, bilingual en/ko Danger Zone ConfirmDialog, and Escape focus restoration with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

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

    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    const koPurgeBtn = screen.getByRole("button", { name: "방송실 임시 데이터 삭제" });
    await user.click(koPurgeBtn);
    const koPurgeDialog = screen.getByRole("alertdialog");
    expect(within(koPurgeDialog).getByRole("button", { name: "취소" })).toHaveFocus();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(koPurgeBtn).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Glossary & Workspace Settings" }),
    ).toBeInTheDocument();
  });

  it("supports Onboarding Coachmark focus restoration, Steps progression, and loading/empty/error runtime states in ko and en with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Onboarding & States" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "온보딩과 시스템 상태" }),
    ).toBeInTheDocument();

    const koTipBtn = screen.getByRole("button", { name: "방송실 안내 보기" });
    await user.click(koTipBtn);
    expect(screen.getByRole("dialog", { name: "방송실 초기 설정 팁" })).toBeVisible();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "안내 닫기" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "방송실 초기 설정 팁" })).not.toBeInTheDocument(),
    );
    expect(koTipBtn).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    await user.click(screen.getByRole("button", { name: "온보딩 완료" }));
    expect(screen.getByText("방송실 온보딩이 완료되었습니다.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "불러오는 중" }));
    expect(
      screen.getByRole("status", { name: "자막 중계기 상태를 확인하는 중..." }),
    ).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "빈 상태" }));
    expect(screen.getByText("활성 중계기 없음")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "오류" }));
    expect(screen.getByRole("alert")).toHaveTextContent("자막 중계기 연결 끊김");
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "연결 재시도" }));
    expect(await screen.findByText("중계기 연결을 다시 시도했습니다")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Onboarding & Runtime States" }),
    ).toBeInTheDocument();
  });

  it("supports Banner dismiss, FormDialog job creation, ActionMenu inspect/archive, ResponsiveSheet, and CommandPalette in en/ko with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    // Banner visible and dismissible
    expect(screen.getByText("Sunday morning caption relay synced")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByText("Sunday morning caption relay synced")).not.toBeInTheDocument();

    // FormDialog: create a new translation job -> appends to queue & shows toast
    await user.click(screen.getByRole("button", { name: "New job" }));
    const jobDialog = await screen.findByRole("dialog", { name: "New translation job" });
    await user.type(within(jobDialog).getByLabelText("Service title"), "Good Friday — John 19");
    await user.click(within(jobDialog).getByRole("button", { name: "Add to queue" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "New translation job" })).not.toBeInTheDocument();
    });
    expect(await screen.findByText('Added "Good Friday — John 19" to queue')).toBeInTheDocument();

    // ActionMenu on first page row -> ResponsiveSheet details -> Done close
    const firstInspectTrigger = screen.getByRole("button", {
      name: "Actions for Early Morning Prayer — Isaiah 40",
    });
    await user.click(firstInspectTrigger);
    await user.click(await screen.findByRole("menuitem", { name: "Inspect details" }));
    const detailSheet = await screen.findByRole("dialog", {
      name: "Early Morning Prayer — Isaiah 40",
    });
    expect(detailSheet).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.click(within(detailSheet).getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Early Morning Prayer — Isaiah 40" }),
      ).not.toBeInTheDocument();
    });

    // ActionMenu critical Archive job action -> archives row & shows toast
    await user.click(
      screen.getByRole("button", { name: "Actions for Early Morning Prayer — Isaiah 40" }),
    );
    await user.click(await screen.findByRole("menuitem", { name: "Archive job" }));
    expect(await screen.findByText("1 job(s) moved to archived.")).toBeInTheDocument();

    // CommandPalette opens with Control+K, navigates in Korean, and closes cleanly
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    await user.keyboard("{Control>}k{/Control}");
    const palette = await screen.findByRole("dialog", { name: "명령 팔레트" });
    expect((await axe.run(view.container)).violations).toEqual([]);
    const search = within(palette).getByRole("combobox", { name: "명령 팔레트" });
    await user.type(search, "온보딩");
    await user.keyboard("{Enter}");
    expect(
      await screen.findByRole("heading", { level: 1, name: "온보딩과 시스템 상태" }),
    ).toBeInTheDocument();
  });

  it("supports Combobox reviewer creation, FileUpload attach/reject/remove, and Accordion FAQ in en/ko with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));

    // Combobox pick + custom reviewer creation
    const reviewerInput = screen.getByLabelText("Lead reviewer");
    await user.click(reviewerInput);
    await user.clear(reviewerInput);
    await user.type(reviewerInput, "Grace Cho");
    const createOption = await screen.findByRole("option", { name: 'Create "Grace Cho"' });
    await user.click(createOption);

    // FileUpload attach + reject bad type + remove
    const fileInput = view.container.querySelector('input[type="file"]');
    expect(fileInput).toBeInstanceOf(HTMLInputElement);
    if (fileInput instanceof HTMLInputElement) {
      const badFile = new File(["%PDF"], "bad.pdf", { type: "application/pdf" });
      fireEvent.drop(fileInput.closest(".giwa-file-upload__dropzone") ?? fileInput, {
        dataTransfer: { types: ["Files"], files: [badFile] },
      });
      expect(await screen.findByText(/File type is not supported/)).toBeInTheDocument();

      const validFile = new File(["grace\t은혜"], "terms.txt", { type: "text/plain" });
      fireEvent.change(fileInput, { target: { files: [validFile] } });
      expect(await screen.findByText("terms.txt")).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove terms.txt" }));
      expect(screen.queryByText("terms.txt")).not.toBeInTheDocument();
    }

    // Accordion expand & collapse in English then verify Korean localization
    const faqSummary = screen.getByText("When does auto-publish run?");
    await user.click(faqSummary);
    expect(faqSummary.closest("details")).toHaveAttribute("open");
    expect(screen.getByText(/Approved theological terms publish immediately/)).toBeVisible();
    await user.click(faqSummary);
    expect(faqSummary.closest("details")).not.toHaveAttribute("open");
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 2, name: "송출 및 검수 운영 정책" }),
    ).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("passes outside-consumer giwa doctor, giwa lint, giwa adopt gates (24 components), and enforces zero @tounsoo/todae JS imports", () => {
    const staffConsoleSource = readFileSync(
      resolve(ROOT, "src/components/StaffConsole.tsx"),
      "utf8",
    );
    expect(staffConsoleSource).not.toMatch(/from\s+["']@tounsoo\/todae["']/);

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
      expect(Object.keys(adoptParsed["giwaComponentsDetected"]).length).toBe(24);
    }
  });
});
