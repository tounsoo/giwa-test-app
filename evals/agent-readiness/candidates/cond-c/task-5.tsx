import { useState, type MouseEvent, type ReactElement } from "react";
import {
  AppShell,
  GiwaProvider,
  IconButton,
  PageHeader,
  StatusBadge,
  Text,
  type GiwaLocale,
  type GiwaStatus,
} from "@tounsoo/giwa";
import { Alert, Card, DataList, Nav, Stack } from "@tounsoo/todae";

type WorkspaceViewId = "overview" | "activity" | "policies";

interface ViewMetric {
  readonly term: string;
  readonly details: string;
}

interface WorkspaceView {
  readonly id: WorkspaceViewId;
  readonly label: string;
  readonly description: string;
  readonly cardTitle: string;
  readonly status: GiwaStatus;
  readonly metrics: readonly ViewMetric[];
}

const VIEW_ORDER: readonly WorkspaceViewId[] = ["overview", "activity", "policies"];

interface LocaleCopy {
  readonly brand: string;
  readonly navLabel: string;
  readonly navGroupLabel: string;
  readonly kicker: string;
  readonly helpLabel: string;
  readonly helpStatus: string;
  readonly helpDescription: string;
  readonly views: Readonly<Record<WorkspaceViewId, WorkspaceView>>;
}

const COPY: Readonly<Record<GiwaLocale, LocaleCopy>> = {
  en: {
    brand: "Giwa Ops",
    navLabel: "Primary navigation",
    navGroupLabel: "Workspace",
    kicker: "Operations",
    helpLabel: "Help",
    helpStatus: "Documentation opened",
    helpDescription: "Workspace guides, runbooks, and keyboard shortcuts are ready for review.",
    views: {
      overview: {
        id: "overview",
        label: "Overview",
        description: "Monitor service health, active regions, and operational readiness.",
        cardTitle: "Environment summary",
        status: "live",
        metrics: [
          { term: "Active cluster", details: "Seoul Primary (ap-northeast-2)" },
          { term: "Uptime (30d)", details: "99.98%" },
          { term: "Open incidents", details: "0" },
        ],
      },
      activity: {
        id: "activity",
        label: "Activity",
        description: "Review recent deployments, configuration updates, and operator events.",
        cardTitle: "Recent events",
        status: "info",
        metrics: [
          { term: "Latest deployment", details: "Release v2.14.0 verified" },
          { term: "Audit trail", details: "18 operator actions logged today" },
          { term: "Queue latency", details: "42 ms p95" },
        ],
      },
      policies: {
        id: "policies",
        label: "Policies",
        description: "Inspect access guardrails, retention rules, and compliance controls.",
        cardTitle: "Governance controls",
        status: "success",
        metrics: [
          { term: "Access control", details: "SSO and hardware MFA enforced" },
          { term: "Audit retention", details: "365 days immutable" },
          { term: "Approval gate", details: "Two-person review active" },
        ],
      },
    },
  },
  ko: {
    brand: "기와 운영",
    navLabel: "기본 내비게이션",
    navGroupLabel: "작업 공간",
    kicker: "운영",
    helpLabel: "도움말",
    helpStatus: "문서를 열었습니다",
    helpDescription: "작업 공간 가이드, 운영 매뉴얼 및 단축키 안내를 확인할 수 있습니다.",
    views: {
      overview: {
        id: "overview",
        label: "개요",
        description: "서비스 상태, 활성 리전 및 운영 준비 현황을 확인합니다.",
        cardTitle: "환경 요약",
        status: "live",
        metrics: [
          { term: "활성 클러스터", details: "서울 기본 (ap-northeast-2)" },
          { term: "가동률 (30일)", details: "99.98%" },
          { term: "진행 중인 장애", details: "0건" },
        ],
      },
      activity: {
        id: "activity",
        label: "활동",
        description: "최근 배포 내역, 설정 변경 및 운영자 이벤트를 검토합니다.",
        cardTitle: "최근 이벤트",
        status: "info",
        metrics: [
          { term: "최신 배포", details: "릴리스 v2.14.0 검증 완료" },
          { term: "감사 기록", details: "오늘 운영자 작업 18건 기록됨" },
          { term: "대기열 지연", details: "p95 42 ms" },
        ],
      },
      policies: {
        id: "policies",
        label: "정책",
        description: "접근 제어 가드레일, 보관 규칙 및 규정 준수 정책을 확인합니다.",
        cardTitle: "거버넌스 제어",
        status: "success",
        metrics: [
          { term: "접근 제어", details: "SSO 및 하드웨어 MFA 적용" },
          { term: "감사 보관 기간", details: "365일 변경 불가" },
          { term: "승인 절차", details: "2인 검토 활성화" },
        ],
      },
    },
  },
};

function HelpIcon(): ReactElement {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export interface Task5AppShellProps {
  readonly locale?: GiwaLocale;
}

export function Task5AppShell({ locale = "en" }: Task5AppShellProps): ReactElement {
  const [activeView, setActiveView] = useState<WorkspaceViewId>("overview");
  const [helpOpen, setHelpOpen] = useState(false);

  const copy = COPY[locale];
  const currentView = copy.views[activeView];

  function handleNavigate(event: MouseEvent<HTMLAnchorElement>, viewId: WorkspaceViewId): void {
    event.preventDefault();
    setActiveView(viewId);
  }

  return (
    <GiwaProvider locale={locale}>
      <AppShell
        brand={copy.brand}
        headerActions={
          <IconButton
            aria-label={copy.helpLabel}
            icon={<HelpIcon />}
            onClick={() => setHelpOpen(true)}
          />
        }
        sidebar={
          <Nav.Root aria-label={copy.navLabel}>
            <Nav.Group label={copy.navGroupLabel}>
              {VIEW_ORDER.map((viewId) => {
                const view = copy.views[viewId];
                const isActive = viewId === activeView;
                return (
                  <Nav.Item key={viewId}>
                    <Nav.Link
                      href={`#${viewId}`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={(event) => handleNavigate(event, viewId)}
                    >
                      {view.label}
                    </Nav.Link>
                  </Nav.Item>
                );
              })}
            </Nav.Group>
          </Nav.Root>
        }
      >
        <Stack.Root direction="column" gap="normal">
          <PageHeader
            kicker={copy.kicker}
            title={currentView.label}
            headingLevel="h1"
            description={currentView.description}
          />

          {helpOpen ? (
            <Alert.Root tone="info">
              <Alert.Title>{copy.helpStatus}</Alert.Title>
              <Alert.Description>{copy.helpDescription}</Alert.Description>
              <Alert.Close onClick={() => setHelpOpen(false)} />
            </Alert.Root>
          ) : null}

          <Card.Root>
            <Card.Header>
              <Stack.Root direction="row" justify="between" align="center" gap="condensed" wrap>
                <Text textRole="title" as="h2">
                  {currentView.cardTitle}
                </Text>
                <StatusBadge status={currentView.status} />
              </Stack.Root>
            </Card.Header>
            <Card.Body>
              <DataList.Root orientation="horizontal" minItemSize="14rem">
                {currentView.metrics.map((metric) => (
                  <DataList.Item key={metric.term}>
                    <DataList.Term>{metric.term}</DataList.Term>
                    <DataList.Details>{metric.details}</DataList.Details>
                  </DataList.Item>
                ))}
              </DataList.Root>
            </Card.Body>
          </Card.Root>
        </Stack.Root>
      </AppShell>
    </GiwaProvider>
  );
}
