import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { describe, expect, it } from "vite-plus/test";
import { App } from "../src/App";

const ROOT = resolve(import.meta.dirname, "..");

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function collectSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|js|jsx|css)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

describe("Staff Console outside-consumer app on packed @tounsoo/giwa", () => {
  it("supports initial queue render, pagination, and column sorting with 0 axe violations", async () => {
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

    // Sort by Words ascending then descending
    const wordsSortBtn = within(screen.getByRole("table")).getByRole("button", { name: "Words" });
    await user.click(wordsSortBtn);
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
    await user.click(wordsSortBtn);
    expect(screen.getByText("Sunday Worship — Romans 8")).toBeInTheDocument();
    expect(screen.queryByText("Early Morning Prayer — Isaiah 40")).not.toBeInTheDocument();
  });

  it("supports table search filtering and search-only empty state", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Table search and empty search state
    const searchBox = screen.getByRole("searchbox");
    await user.type(searchBox, "Psalm");
    expect(screen.getByText("Evening Prayer — Psalm 23")).toBeInTheDocument();
    expect(screen.queryByText("Sunday Worship — Romans 8")).not.toBeInTheDocument();
    await user.clear(searchBox);
    await user.type(searchBox, "nonexistent");
    expect(screen.getByText("No matching translation jobs")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reset queue filters" })).not.toBeInTheDocument();
    await user.clear(searchBox);
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
  });

  it("supports FilterBar active chips, individual removal, and Clear all focus handoff with 0 axe violations", async () => {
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

    await user.click(screen.getByRole("button", { name: "Clear all" }));
    expect(screen.queryByText("Status: Staging")).not.toBeInTheDocument();
    expect(screen.getByText("Early Morning Prayer — Isaiah 40")).toBeInTheDocument();
  });

  it("supports FilterBar conflicting filter EmptyState and filter reset recovery with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(within(screen.getByRole("toolbar")).getByRole("button", { name: "Status" }));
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

  it("supports dark appearance toggle with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("button", { name: "Switch to dark appearance" }));
    expect(screen.getByRole("button", { name: "Switch to light appearance" })).toBeInTheDocument();
    expect(view.container.querySelector('[data-appearance="dark"]')).not.toBeNull();
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Switch to light appearance" }));
    expect(view.container.querySelector('[data-appearance="light"]')).not.toBeNull();
  });

  it("supports visible toast and bidirectional ko/en queue localization with localized DataTable language cells and 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const table = screen.getByRole("table");
    expect(within(table).getAllByText("English").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("Korean").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("Spanish").length).toBeGreaterThan(0);

    const refreshBtn = screen.getByRole("button", { name: "Refresh queue" });
    await user.click(refreshBtn);
    expect(await screen.findByText("Queue metrics refreshed")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "실시간 번역 대기열" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다음" })).toBeInTheDocument();
    expect(screen.getAllByText("운영 중").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("영어").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("한국어").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("스페인어").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Translation Queue" }),
    ).toBeInTheDocument();
    expect(within(table).getAllByText("English").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("Korean").length).toBeGreaterThan(0);
    expect(within(table).getAllByText("Spanish").length).toBeGreaterThan(0);
  });

  it("supports Nav aria-current transitions without hash drift and sidebar collapse", async () => {
    const user = userEvent.setup();
    render(<App />);

    const initialHash = window.location.hash;
    const queueLink = screen.getByRole("link", { name: "Translation Queue" });
    const settingsLink = screen.getByRole("link", { name: "Glossary & Settings" });
    const onboardingLink = screen.getByRole("link", { name: "Onboarding & States" });
    expect(queueLink).toHaveAttribute("aria-current", "page");
    expect(settingsLink).not.toHaveAttribute("aria-current");

    await user.click(settingsLink);
    expect(settingsLink).toHaveAttribute("aria-current", "page");
    expect(queueLink).not.toHaveAttribute("aria-current");
    expect(window.location.hash).toBe(initialHash);

    await user.click(onboardingLink);
    expect(onboardingLink).toHaveAttribute("aria-current", "page");
    expect(window.location.hash).toBe(initialHash);

    await user.click(queueLink);
    expect(queueLink).toHaveAttribute("aria-current", "page");
    expect(onboardingLink).not.toHaveAttribute("aria-current");
    expect(window.location.hash).toBe(initialHash);

    const collapseNavBtn = screen.getByRole("button", { name: "Toggle navigation" });
    await user.click(collapseNavBtn);
    expect(collapseNavBtn).toHaveAttribute("aria-expanded", "false");
    await user.click(collapseNavBtn);
    expect(collapseNavBtn).toHaveAttribute("aria-expanded", "true");
  });

  it("supports bulk critical ConfirmDialog Escape and Confirm focus restore with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const refreshBtn = screen.getByRole("button", { name: "Refresh queue" });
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
  });

  it("supports Glossary & Settings validation alerts and Reset defaults recovery with 0 axe violations", async () => {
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
  });

  it("supports bilingual ko/en Danger Zone ConfirmDialog and Escape focus restoration with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));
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

  it("supports Onboarding Coachmark Escape/close focus restoration and Steps milestone progression in ko with 0 axe violations", async () => {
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
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "방송실 초기 설정 팁" })).not.toBeInTheDocument(),
    );
    expect(koTipBtn).toHaveFocus();

    await user.click(koTipBtn);
    expect(screen.getByRole("dialog", { name: "방송실 초기 설정 팁" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "안내 닫기" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "방송실 초기 설정 팁" })).not.toBeInTheDocument(),
    );
    expect(koTipBtn).toHaveFocus();

    const initialStep = screen.getByRole("listitem", { current: "step" });
    expect(initialStep).toHaveTextContent("오디오 입력 점검");
    const stepsList = initialStep.closest("ol");
    expect(stepsList).toBeInstanceOf(HTMLOListElement);

    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent("용어집 연결");
    if (stepsList instanceof HTMLOListElement) {
      expect(within(stepsList).getAllByRole("listitem")[0]).toHaveAttribute("data-status", "done");
    }

    await user.click(screen.getByRole("button", { name: "다음 단계" }));
    expect(screen.getByRole("listitem", { current: "step" })).toHaveTextContent(
      "스테이징 송출 시작",
    );
    if (stepsList instanceof HTMLOListElement) {
      const stepItems = within(stepsList).getAllByRole("listitem");
      expect(stepItems[0]).toHaveAttribute("data-status", "done");
      expect(stepItems[1]).toHaveAttribute("data-status", "done");
    }

    await user.click(screen.getByRole("button", { name: "온보딩 완료" }));
    expect(screen.queryByRole("listitem", { current: "step" })).not.toBeInTheDocument();
    if (stepsList instanceof HTMLOListElement) {
      const completedItems = within(stepsList).getAllByRole("listitem");
      expect(completedItems[0]).toHaveAttribute("data-status", "done");
      expect(completedItems[1]).toHaveAttribute("data-status", "done");
      expect(completedItems[2]).toHaveAttribute("data-status", "done");
    }
    expect(screen.getByText("방송실 온보딩이 완료되었습니다.")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "번역 대기열" }));
    await user.click(screen.getByRole("link", { name: "온보딩과 상태 보기" }));
    expect(screen.getByText("방송실 온보딩이 완료되었습니다.")).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { current: "step" })).not.toBeInTheDocument();
  });

  it("supports Runtime States LoadingState and header StatusBadge staging transition in ko with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Onboarding & States" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));

    const header = screen.getByRole("button", { name: "English (EN)" }).closest("header");
    expect(header).toBeInstanceOf(HTMLElement);
    if (!(header instanceof HTMLElement)) return;
    expect(within(header).getByText("운영 중")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "불러오는 중" }));
    expect(within(header).getByText("스테이징")).toBeInTheDocument();
    expect(
      screen.getByRole("status", { name: "자막 중계기 상태를 확인하는 중..." }),
    ).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("supports Runtime States EmptyState and header StatusBadge draft transition in ko with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Onboarding & States" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));

    const header = screen.getByRole("button", { name: "English (EN)" }).closest("header");
    expect(header).toBeInstanceOf(HTMLElement);
    if (!(header instanceof HTMLElement)) return;

    await user.click(screen.getByRole("button", { name: "빈 상태" }));
    expect(within(header).getByText("초안")).toBeInTheDocument();
    expect(screen.getByText("활성 중계기 없음")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("supports Runtime States ErrorState, header StatusBadge blocked-to-live recovery, and ko/en toggle with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Onboarding & States" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));

    const header = screen.getByRole("button", { name: "English (EN)" }).closest("header");
    expect(header).toBeInstanceOf(HTMLElement);
    if (!(header instanceof HTMLElement)) return;

    await user.click(screen.getByRole("button", { name: "오류" }));
    expect(within(header).getByText("차단됨")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("자막 중계기 연결 끊김");
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(screen.getByRole("button", { name: "연결 재시도" }));
    expect(await screen.findByText("중계기 연결을 다시 시도했습니다")).toBeInTheDocument();
    expect(within(header).getByText("운영 중")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(
      screen.getByText("모든 기본 자막 중계기가 손실 없이 정상 연결되어 있습니다."),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Onboarding & Runtime States" }),
    ).toBeInTheDocument();
    expect(within(header).getByText("Live")).toBeInTheDocument();
  });

  it("supports Banner navigation action and bilingual ko/en dismiss", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText("Sunday morning caption relay synced")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Open telemetry check" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Onboarding & Runtime States" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Translation Queue" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(screen.getByText("주일 오전 자막 중계기가 동기화되었습니다")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByText("주일 오전 자막 중계기가 동기화되었습니다")).not.toBeInTheDocument();
  });

  it("supports Korean FormDialog whitespace validation and draft reset on Cancel", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    const newJobBtn = screen.getByRole("button", { name: "새 작업" });
    await user.click(newJobBtn);
    const koDialog = await screen.findByRole("dialog", { name: "새 번역 작업 등록" });
    const koInput = within(koDialog).getByLabelText("예배 제목");
    await user.type(koInput, "   ");
    await user.click(within(koDialog).getByRole("button", { name: "대기열에 추가" }));
    expect(
      within(koDialog).getAllByText("대기열에 추가하기 전에 예배 제목을 입력하세요.").length,
    ).toBeGreaterThanOrEqual(1);

    await user.click(within(koDialog).getByRole("button", { name: "취소" }));
    await waitFor(() =>
      expect(screen.queryByRole("dialog", { name: "새 번역 작업 등록" })).not.toBeInTheDocument(),
    );
    expect(newJobBtn).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    await user.click(screen.getByRole("button", { name: "New job" }));
    const enDialog = await screen.findByRole("dialog", { name: "New translation job" });
    expect(within(enDialog).getByLabelText("Service title")).toHaveValue("");
  });

  it("supports English FormDialog job creation, toast notification, and focus restore with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const enNewJobBtn = screen.getByRole("button", { name: "New job" });
    await user.click(enNewJobBtn);
    const enDialog = await screen.findByRole("dialog", { name: "New translation job" });
    const titleInput = within(enDialog).getByLabelText("Service title");
    expect(titleInput).toHaveValue("");
    await user.type(titleInput, "Good Friday — John 19");
    await user.click(within(enDialog).getByRole("button", { name: "Add to queue" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "New translation job" })).not.toBeInTheDocument();
    });
    expect(enNewJobBtn).toHaveFocus();
    expect(await screen.findByText('Added "Good Friday — John 19" to queue')).toBeInTheDocument();
    expect(screen.getByText("Good Friday — John 19")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("resets FormDialog native constraint validation state on Cancel and Escape after empty required submit", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const newJobBtn = screen.getByRole("button", { name: "New job" });
    await user.click(newJobBtn);
    const firstDialog = await screen.findByRole("dialog", { name: "New translation job" });
    const firstInput = within(firstDialog).getByLabelText("Service title");
    expect(firstInput).toHaveValue("");

    await user.click(within(firstDialog).getByRole("button", { name: "Add to queue" }));
    expect(firstInput).toHaveAttribute("aria-invalid", "true");
    expect(within(firstDialog).getByRole("link", { name: /Service title/i })).toBeInTheDocument();

    await user.click(within(firstDialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "New translation job" })).not.toBeInTheDocument();
    });
    expect(newJobBtn).toHaveFocus();

    await user.click(newJobBtn);
    const reopenedDialog = await screen.findByRole("dialog", { name: "New translation job" });
    const reopenedInput = within(reopenedDialog).getByLabelText("Service title");
    expect(reopenedInput).toHaveValue("");
    await waitFor(() => expect(reopenedInput).not.toHaveAttribute("aria-invalid", "true"));
    expect(
      within(reopenedDialog).queryByRole("link", { name: /Service title/i }),
    ).not.toBeInTheDocument();
    expect(within(reopenedDialog).queryByRole("alert")).not.toBeInTheDocument();

    await user.click(within(reopenedDialog).getByRole("button", { name: "Add to queue" }));
    expect(reopenedInput).toHaveAttribute("aria-invalid", "true");
    expect(
      within(reopenedDialog).getByRole("link", { name: /Service title/i }),
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "New translation job" })).not.toBeInTheDocument();
    });
    expect(newJobBtn).toHaveFocus();

    await user.click(newJobBtn);
    const finalDialog = await screen.findByRole("dialog", { name: "New translation job" });
    const finalInput = within(finalDialog).getByLabelText("Service title");
    expect(finalInput).toHaveValue("");
    await waitFor(() => expect(finalInput).not.toHaveAttribute("aria-invalid", "true"));
    expect(
      within(finalDialog).queryByRole("link", { name: /Service title/i }),
    ).not.toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("supports ActionMenu inspect details, ResponsiveSheet body, and Done focus restoration with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const triggerName = "Actions for Early Morning Prayer — Isaiah 40";
    const rowTrigger = screen.getByRole("button", { name: triggerName });

    await user.click(rowTrigger);
    await user.click(await screen.findByRole("menuitem", { name: "Inspect details" }));
    const detailSheet = await screen.findByRole("dialog", {
      name: "Early Morning Prayer — Isaiah 40",
    });
    expect(within(detailSheet).getByText("Language: English")).toBeInTheDocument();
    expect(within(detailSheet).getByText("Words: 1,450")).toBeInTheDocument();
    expect(within(detailSheet).getByText("Staging")).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);

    await user.click(within(detailSheet).getByRole("button", { name: "Done" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Early Morning Prayer — Isaiah 40" }),
      ).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: triggerName })).toHaveFocus();
    });
  });

  it("supports ActionMenu inspect details and Escape focus restoration", async () => {
    const user = userEvent.setup();
    render(<App />);

    const triggerName = "Actions for Early Morning Prayer — Isaiah 40";
    await user.click(screen.getByRole("button", { name: triggerName }));
    await user.click(await screen.findByRole("menuitem", { name: "Inspect details" }));
    await screen.findByRole("dialog", { name: "Early Morning Prayer — Isaiah 40" });
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Early Morning Prayer — Isaiah 40" }),
      ).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(screen.getByRole("button", { name: triggerName })).toHaveFocus();
    });
  });

  it("supports ActionMenu critical archive action and disables repeat archive", async () => {
    const user = userEvent.setup();
    render(<App />);

    const triggerName = "Actions for Early Morning Prayer — Isaiah 40";
    await user.click(screen.getByRole("button", { name: triggerName }));
    await user.click(await screen.findByRole("menuitem", { name: "Archive job" }));
    expect(await screen.findByText("1 job(s) moved to archived.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: triggerName }));
    expect(await screen.findByRole("menuitem", { name: "Archive job" })).toHaveAttribute(
      "aria-disabled",
      "true",
    );
  });

  it("supports CommandPalette trigger button, hotkey focus restore, empty search state, and Korean navigation with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    const cmdBtn = screen.getByRole("button", { name: "Commands" });
    await user.click(cmdBtn);
    const palette = await screen.findByRole("dialog", { name: "Command palette" });
    const search = within(palette).getByRole("combobox", { name: "Command palette" });
    await user.type(search, "zzzz");
    expect(within(palette).getByText("No commands match your search")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Command palette" })).not.toBeInTheDocument();
    });
    expect(cmdBtn).toHaveFocus();

    const refreshBtn = screen.getByRole("button", { name: "Refresh queue" });
    refreshBtn.focus();
    await user.keyboard("{Control>}k{/Control}");
    await screen.findByRole("dialog", { name: "Command palette" });
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Command palette" })).not.toBeInTheDocument();
    });
    expect(refreshBtn).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    await user.keyboard("{Control>}k{/Control}");
    const koPalette = await screen.findByRole("dialog", { name: "명령 팔레트" });
    expect((await axe.run(view.container)).violations).toEqual([]);
    const koSearch = within(koPalette).getByRole("combobox", { name: "명령 팔레트" });
    await user.type(koSearch, "온보딩");
    await user.keyboard("{Enter}");
    expect(
      await screen.findByRole("heading", { level: 1, name: "온보딩과 시스템 상태" }),
    ).toBeInTheDocument();
  });

  it("supports Settings Select, Switch toggles, and Reset defaults", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));

    const targetLangSelect = screen.getByLabelText("Target language");
    expect(targetLangSelect).toHaveValue("ko");
    await user.selectOptions(targetLangSelect, "es");
    expect(targetLangSelect).toHaveValue("es");

    const autoPublishSwitch = screen.getByRole("switch", { name: "Auto-publish reviewed terms" });
    const strictGuardSwitch = screen.getByRole("switch", {
      name: "Require pastoral review before archive",
    });
    expect(autoPublishSwitch).toBeChecked();
    expect(strictGuardSwitch).not.toBeChecked();
    await user.click(autoPublishSwitch);
    await user.click(strictGuardSwitch);
    expect(autoPublishSwitch).not.toBeChecked();
    expect(strictGuardSwitch).toBeChecked();

    await user.click(screen.getByRole("link", { name: "Translation Queue" }));
    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));
    expect(screen.getByLabelText("Target language")).toHaveValue("es");
    expect(screen.getByRole("switch", { name: "Auto-publish reviewed terms" })).not.toBeChecked();
    expect(
      screen.getByRole("switch", { name: "Require pastoral review before archive" }),
    ).toBeChecked();

    await user.click(screen.getByRole("button", { name: "Reset defaults" }));
    expect(screen.getByLabelText("Target language")).toHaveValue("ko");
    expect(screen.getByRole("switch", { name: "Auto-publish reviewed terms" })).toBeChecked();
    expect(
      screen.getByRole("switch", { name: "Require pastoral review before archive" }),
    ).not.toBeChecked();
  });

  it("supports Settings Combobox locale sync, option selection, custom creation, and Reset defaults with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));

    // Combobox initial EN label -> syncs to KO -> back to EN
    const reviewerInput = screen.getByLabelText("Lead reviewer");
    expect(reviewerInput).toHaveValue("Minji Park");
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(screen.getByLabelText("담당 검수자")).toHaveValue("박민지 (Minji)");
    await user.click(screen.getByRole("button", { name: "English (EN)" }));
    expect(reviewerInput).toHaveValue("Minji Park");

    await user.click(reviewerInput);
    expect((await axe.run(view.container)).violations).toEqual([]);
    await user.clear(reviewerInput);
    await user.type(reviewerInput, "Daniel");
    await user.click(await screen.findByRole("option", { name: "Daniel Kim" }));
    expect(reviewerInput).toHaveValue("Daniel Kim");

    await user.clear(reviewerInput);
    await user.type(reviewerInput, "Grace Cho");
    await user.click(await screen.findByRole("option", { name: 'Create "Grace Cho"' }));
    expect(reviewerInput).toHaveValue("Grace Cho");

    await user.click(screen.getByRole("button", { name: "Reset defaults" }));
    expect(reviewerInput).toHaveValue("Minji Park");
  });

  it("supports Glossary FileUpload rejections, bilingual ko/en errors, valid upload, and file removal", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));

    const fileInput = screen.getByLabelText("Import glossary batch");
    expect(fileInput).toBeInstanceOf(HTMLInputElement);
    if (fileInput instanceof HTMLInputElement) {
      const badFile = new File(["%PDF"], "bad.pdf", { type: "application/pdf" });
      const bigFile = new File(["x".repeat(5000)], "huge.txt", { type: "text/plain" });
      fireEvent.drop(fileInput, {
        dataTransfer: { types: ["Files"], files: [badFile, bigFile] },
      });
      expect(await screen.findByText(/File type is not supported/)).toBeInTheDocument();
      expect(screen.getByText(/File exceeds the maximum allowed size/)).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
      expect(screen.getByText(/지원되지 않는 파일 형식입니다/)).toBeInTheDocument();
      expect(screen.getByText(/허용된 최대 파일 크기를 초과했습니다/)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "English (EN)" }));

      const f1 = new File(["a"], "t1.txt", { type: "text/plain" });
      const f2 = new File(["b"], "t2.txt", { type: "text/plain" });
      const f3 = new File(["c"], "t3.txt", { type: "text/plain" });
      const f4 = new File(["d"], "t4.txt", { type: "text/plain" });
      fireEvent.change(fileInput, { target: { files: [f1, f2, f3, f4] } });
      expect(await screen.findByText("t1.txt")).toBeInTheDocument();
      expect(screen.getByText(/Maximum number of files reached/)).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Remove t1.txt" }));
      expect(screen.queryByText("t1.txt")).not.toBeInTheDocument();
    }
  });

  it("supports Accordion FAQ expand/collapse in English with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));

    const faqSummary = screen.getByText("When does auto-publish run?");
    await user.click(faqSummary);
    expect(faqSummary.closest("details")).toHaveAttribute("open");
    expect(screen.getByText(/Approved theological terms publish immediately/)).toBeVisible();
    await user.click(faqSummary);
    expect(faqSummary.closest("details")).not.toHaveAttribute("open");
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("supports Accordion FAQ Korean heading localization with 0 axe violations", async () => {
    const user = userEvent.setup();
    const view = render(<App />);

    await user.click(screen.getByRole("link", { name: "Glossary & Settings" }));
    await user.click(screen.getByRole("button", { name: "한국어 (KO)" }));
    expect(
      screen.getByRole("heading", { level: 2, name: "송출 및 검수 운영 정책" }),
    ).toBeInTheDocument();
    expect((await axe.run(view.container)).violations).toEqual([]);
  });

  it("passes standalone outside-consumer giwa doctor, giwa lint, giwa adopt gates (34 opinionated components), IBM Plex fonts entry, and enforces zero @tounsoo/todae, @tounsoo/giwa/primitives, or .Root references", () => {
    const indexHtml = readFileSync(resolve(ROOT, "index.html"), "utf8");
    expect(indexHtml).toContain(
      "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Sans:wght@400;500;600;700&display=swap",
    );

    const sourceFiles = collectSourceFiles(resolve(ROOT, "src"));
    expect(sourceFiles.length).toBeGreaterThanOrEqual(6);
    for (const filePath of sourceFiles) {
      const content = readFileSync(filePath, "utf8");
      expect(content, filePath).not.toContain("@tounsoo/todae");
      expect(content, filePath).not.toContain("@tounsoo/giwa/primitives");
      expect(content, filePath).not.toMatch(/\b[A-Z]\w*\.Root\b/);
    }

    const pkgRaw: unknown = JSON.parse(readFileSync(resolve(ROOT, "package.json"), "utf8"));
    expect(isRecord(pkgRaw) && isRecord(pkgRaw["dependencies"])).toBe(true);
    if (isRecord(pkgRaw) && isRecord(pkgRaw["dependencies"])) {
      expect("@tounsoo/todae" in pkgRaw["dependencies"]).toBe(false);
    }

    const giwaPkgRaw: unknown = JSON.parse(
      readFileSync(resolve(ROOT, "node_modules/@tounsoo/giwa/package.json"), "utf8"),
    );
    expect(isRecord(giwaPkgRaw) && isRecord(giwaPkgRaw["exports"])).toBe(true);
    if (isRecord(giwaPkgRaw) && isRecord(giwaPkgRaw["exports"])) {
      expect("./primitives" in giwaPkgRaw["exports"]).toBe(false);
    }

    const manifestRaw: unknown = JSON.parse(
      readFileSync(resolve(ROOT, "node_modules/@tounsoo/giwa/manifest.json"), "utf8"),
    );
    expect(isRecord(manifestRaw)).toBe(true);
    if (isRecord(manifestRaw)) {
      expect(Array.isArray(manifestRaw["components"])).toBe(true);
      expect(Array.isArray(manifestRaw["reexportedPrimitives"])).toBe(true);
      if (Array.isArray(manifestRaw["components"])) {
        expect(manifestRaw["components"]).toHaveLength(61);
      }
      if (Array.isArray(manifestRaw["reexportedPrimitives"])) {
        expect(manifestRaw["reexportedPrimitives"]).toHaveLength(0);
      }
    }

    const giwaBin = resolve(ROOT, "node_modules/.bin/giwa");

    const doctorRaw = execFileSync(giwaBin, ["doctor", "--json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const doctorParsed: unknown = JSON.parse(doctorRaw);
    expect(isRecord(doctorParsed) && doctorParsed["ok"]).toBe(true);
    expect(isRecord(doctorParsed) && Array.isArray(doctorParsed["checks"])).toBe(true);
    if (isRecord(doctorParsed) && Array.isArray(doctorParsed["checks"])) {
      const statuses = new Map<string, unknown>();
      const details = new Map<string, unknown>();
      for (const item of doctorParsed["checks"]) {
        if (isRecord(item) && typeof item["id"] === "string") {
          statuses.set(item["id"], item["status"]);
          details.set(item["id"], item["detail"]);
        }
      }
      expect(statuses.get("todae-pin")).toBe("pass");
      expect(statuses.get("stylesheets")).toBe("pass");
      expect(details.get("stylesheets")).toEqual(
        expect.stringContaining("Self-contained @tounsoo/giwa/styles.css"),
      );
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
        typeof lintParsed["filesChecked"] === "number" && lintParsed["filesChecked"] >= 6,
      ).toBe(true);
    }

    const adoptRaw = execFileSync(giwaBin, ["adopt", "src", "--format", "json"], {
      cwd: ROOT,
      encoding: "utf8",
    });
    const adoptParsed: unknown = JSON.parse(adoptRaw);
    expect(isRecord(adoptParsed) && isRecord(adoptParsed["totals"])).toBe(true);
    expect(isRecord(adoptParsed) && isRecord(adoptParsed["giwaComponentsDetected"])).toBe(true);
    if (isRecord(adoptParsed) && isRecord(adoptParsed["totals"])) {
      expect(adoptParsed["totals"]["adoptionPercent"]).toBe(100);
      expect(adoptParsed["totals"]["totalLintIssues"]).toBe(0);
      expect(adoptParsed["totals"]["giwaUsages"]).toBe(72);
    }
    if (isRecord(adoptParsed) && isRecord(adoptParsed["giwaComponentsDetected"])) {
      expect(Object.keys(adoptParsed["giwaComponentsDetected"]).length).toBe(34);
    }
  });

  it("adopts Phase 1–2 visual taste, tactile motion defaults, and 10 lint rules with zero consumer overrides", () => {
    const view = render(<App />);
    expect(view.container.querySelector('[data-motion="standard"]')).toBeTruthy();

    const installedStyles = readFileSync(
      resolve(ROOT, "node_modules/@tounsoo/giwa/dist/styles.css"),
      "utf8",
    );
    expect(installedStyles).toContain("--giwa-radius-lg");
    expect(installedStyles).toContain("--giwa-shadow-raised");
    expect(installedStyles).toContain("--giwa-surface-chrome");
    expect(installedStyles).toContain("--giwa-motion-easing-exit");
    expect(installedStyles).toContain("--giwa-motion-press-scale");
    expect(installedStyles).toContain("--_todae-dialog-motion-easing-enter: linear(");
    expect(installedStyles).toContain("@supports not (transition-timing-function: linear(0, 1))");
    expect(installedStyles).toContain("@media (prefers-reduced-motion: reduce)");
    expect(installedStyles).toContain("--todae-dialog-motion-duration-enter: 0ms");

    const manifestRaw: unknown = JSON.parse(
      readFileSync(resolve(ROOT, "node_modules/@tounsoo/giwa/manifest.json"), "utf8"),
    );
    expect(isRecord(manifestRaw) && Array.isArray(manifestRaw["rules"])).toBe(true);
    if (isRecord(manifestRaw) && Array.isArray(manifestRaw["rules"])) {
      const ruleIds = manifestRaw["rules"].map((r) => (isRecord(r) ? r["id"] : ""));
      expect(ruleIds).toHaveLength(10);
      expect(ruleIds).toContain("giwa/no-transition-all");
      expect(ruleIds).toContain("giwa/no-ease-in");
    }
  });
});
