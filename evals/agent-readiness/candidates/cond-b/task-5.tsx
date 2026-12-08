import { useState } from "react";
import {
  AppShell,
  DataTable,
  GiwaProvider,
  IconButton,
  PageHeader,
  StatusBadge,
  Text,
  type DataTableColumn,
  type GiwaLocale,
  type GiwaStatus,
} from "@tounsoo/giwa";
import { Alert, Card, DataList, Grid, Nav, Stack } from "@tounsoo/todae";

type ViewId = "overview" | "activity" | "policies";

interface ViewMeta {
  readonly id: ViewId;
  readonly label: string;
  readonly description: string;
}

interface MetricItem {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly status: GiwaStatus;
}

interface ActivityRow {
  readonly id: string;
  readonly event: string;
  readonly actor: string;
  readonly status: GiwaStatus;
  readonly timestamp: string;
}

interface PolicyItem {
  readonly id: string;
  readonly name: string;
  readonly scope: string;
  readonly status: GiwaStatus;
}

interface LocaleCopy {
  readonly brandTitle: string;
  readonly navLabel: string;
  readonly helpLabel: string;
  readonly helpStatus: string;
  readonly workspaceKicker: string;
  readonly views: readonly [ViewMeta, ViewMeta, ViewMeta];
  readonly overviewMetricsHeading: string;
  readonly overviewDetailsHeading: string;
  readonly metrics: readonly MetricItem[];
  readonly environmentDetails: readonly { readonly term: string; readonly details: string }[];
  readonly activityHeading: string;
  readonly activityCaption: string;
  readonly activityColumns: {
    readonly event: string;
    readonly actor: string;
    readonly status: string;
    readonly timestamp: string;
  };
  readonly activityRows: readonly ActivityRow[];
  readonly policiesHeading: string;
  readonly policyItems: readonly PolicyItem[];
}

const COPY: Record<GiwaLocale, LocaleCopy> = {
  en: {
    brandTitle: "Giwa Ops",
    navLabel: "Primary navigation",
    helpLabel: "Help",
    helpStatus: "Documentation opened",
    workspaceKicker: "Operations workspace",
    views: [
      {
        id: "overview",
        label: "Overview",
        description: "Monitor service health, release status, and runtime readiness across clusters.",
      },
      {
        id: "activity",
        label: "Activity",
        description: "Review recent deployments, permission updates, and audit events.",
      },
      {
        id: "policies",
        label: "Policies",
        description: "Inspect active compliance guardrails and rollout enforcement rules.",
      },
    ],
    overviewMetricsHeading: "Cluster summary",
    overviewDetailsHeading: "Environment configuration",
    metrics: [
      { id: "uptime", label: "Availability", value: "99.98%", status: "live" },
      { id: "rollout", label: "Canary channel", value: "v2.14.0", status: "staging" },
      { id: "alerts", label: "Open incidents", value: "0", status: "success" },
    ],
    environmentDetails: [
      { term: "Primary region", details: "ap-northeast-2 (Seoul)" },
      { term: "Release cadence", details: "Automated weekly window" },
      { term: "Audit retention", details: "90 days immutable log" },
    ],
    activityHeading: "Recent operations",
    activityCaption: "Workspace audit events",
    activityColumns: {
      event: "Event",
      actor: "Actor",
      status: "Status",
      timestamp: "Time",
    },
    activityRows: [
      {
        id: "evt-1",
        event: "Production config promoted",
        actor: "release-bot",
        status: "live",
        timestamp: "10m ago",
      },
      {
        id: "evt-2",
        event: "Canary schema verified",
        actor: "ci-runner",
        status: "success",
        timestamp: "1h ago",
      },
      {
        id: "evt-3",
        event: "Rate limit threshold adjusted",
        actor: "ops-lead",
        status: "info",
        timestamp: "3h ago",
      },
    ],
    policiesHeading: "Active governance policies",
    policyItems: [
      { id: "pol-1", name: "Require dual approval for production releases", scope: "Deployments", status: "live" },
      { id: "pol-2", name: "Enforce token rotation every 30 days", scope: "Credentials", status: "success" },
      { id: "pol-3", name: "Block unverified container digests", scope: "Registry", status: "warning" },
    ],
  },
  ko: {
    brandTitle: "기와 운영",
    navLabel: "기본 내비게이션",
    helpLabel: "도움말",
    helpStatus: "문서를 열었습니다",
    workspaceKicker: "운영 워크스페이스",
    views: [
      {
        id: "overview",
        label: "개요",
        description: "클러스터 전반의 서비스 상태, 배포 현황 및 런타임 준비 상태를 확인합니다.",
      },
      {
        id: "activity",
        label: "활동",
        description: "최근 배포 내역, 권한 변경 및 감사 이벤트를 검토합니다.",
      },
      {
        id: "policies",
        label: "정책",
        description: "활성 규정 준수 가드레일과 배포 적용 규칙을 점검합니다.",
      },
    ],
    overviewMetricsHeading: "클러스터 요약",
    overviewDetailsHeading: "환경 구성",
    metrics: [
      { id: "uptime", label: "가용성", value: "99.98%", status: "live" },
      { id: "rollout", label: "카나리 채널", value: "v2.14.0", status: "staging" },
      { id: "alerts", label: "진행 중 장애", value: "0", status: "success" },
    ],
    environmentDetails: [
      { term: "기본 리전", details: "ap-northeast-2 (서울)" },
      { term: "배포 주기", details: "주간 자동 배포 창" },
      { term: "감사 로그 보관", details: "90일 불변 저장소" },
    ],
    activityHeading: "최근 운영 내역",
    activityCaption: "워크스페이스 감사 이벤트",
    activityColumns: {
      event: "이벤트",
      actor: "수행자",
      status: "상태",
      timestamp: "시각",
    },
    activityRows: [
      {
        id: "evt-1",
        event: "프로덕션 설정 승격",
        actor: "release-bot",
        status: "live",
        timestamp: "10분 전",
      },
      {
        id: "evt-2",
        event: "카나리 스키마 검증 완료",
        actor: "ci-runner",
        status: "success",
        timestamp: "1시간 전",
      },
      {
        id: "evt-3",
        event: "요청 제한 임계값 조정",
        actor: "ops-lead",
        status: "info",
        timestamp: "3시간 전",
      },
    ],
    policiesHeading: "활성 거버넌스 정책",
    policyItems: [
      { id: "pol-1", name: "프로덕션 배포 시 이중 승인 필수", scope: "배포", status: "live" },
      { id: "pol-2", name: "30일마다 토큰 자동 순환 적용", scope: "자격 증명", status: "success" },
      { id: "pol-3", name: "미검증 컨테이너 다이제스트 차단", scope: "레지스트리", status: "warning" },
    ],
  },
};

function BrandMarkIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="2.5" y="2.5" width="13" height="13" rx="3" />
      <path d="M6 9.5L8.25 11.75L12.5 6.75" />
    </svg>
  );
}

function HelpIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="8" cy="8" r="6.25" />
      <path d="M6.25 6.25a1.85 1.85 0 0 1 3.55.7c0 1.2-1.8 1.55-1.8 2.55" />
      <circle cx="8" cy="11.75" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export interface Task5AppShellProps {
  readonly locale?: GiwaLocale;
}

export function Task5AppShell({ locale = "en" }: Task5AppShellProps) {
  const [activeView, setActiveView] = useState<ViewId>("overview");
  const [helpOpened, setHelpOpened] = useState(false);

  const copy = COPY[locale];
  const currentView = copy.views.find((view) => view.id === activeView) ?? copy.views[0];

  const activityColumns: readonly DataTableColumn<ActivityRow>[] = [
    {
      key: "event",
      header: copy.activityColumns.event,
      isRowHeader: true,
      cell: (row) => row.event,
    },
    {
      key: "actor",
      header: copy.activityColumns.actor,
      cell: (row) => row.actor,
    },
    {
      key: "status",
      header: copy.activityColumns.status,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "timestamp",
      header: copy.activityColumns.timestamp,
      align: "end",
      cell: (row) => row.timestamp,
    },
  ];

  const sidebar = (
    <Nav.Root aria-label={copy.navLabel}>
      <Nav.Group>
        {copy.views.map((view) => {
          const isActive = view.id === activeView;
          return (
            <Nav.Item key={view.id}>
              <Nav.Link
                href={`#${view.id}`}
                aria-current={isActive ? "page" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setActiveView(view.id);
                }}
              >
                {view.label}
              </Nav.Link>
            </Nav.Item>
          );
        })}
      </Nav.Group>
    </Nav.Root>
  );

  return (
    <GiwaProvider locale={locale}>
      <AppShell
        brand={
          <Stack.Root direction="row" gap="condensed" align="center">
            <BrandMarkIcon />
            <Text textRole="title" as="span" weight="bold">
              {copy.brandTitle}
            </Text>
          </Stack.Root>
        }
        sidebar={sidebar}
        drawerTitle={copy.navLabel}
        headerActions={
          <IconButton
            type="button"
            variant="ghost"
            icon={<HelpIcon />}
            aria-label={copy.helpLabel}
            onClick={() => setHelpOpened(true)}
          />
        }
      >
        <Stack.Root direction="column" gap="spacious">
          <PageHeader
            kicker={copy.workspaceKicker}
            title={currentView.label}
            headingLevel="h1"
            description={currentView.description}
          />

          {helpOpened ? (
            <Alert.Root tone="info">
              <Alert.Title>{copy.helpStatus}</Alert.Title>
              <Alert.Close onClick={() => setHelpOpened(false)} />
            </Alert.Root>
          ) : null}

          {activeView === "overview" ? (
            <Stack.Root direction="column" gap="normal">
              <Text textRole="title" as="h2">
                {copy.overviewMetricsHeading}
              </Text>
              <Grid.Root minItemSize="14rem">
                {copy.metrics.map((metric) => (
                  <Card.Root key={metric.id}>
                    <Card.Header>
                      <Stack.Root direction="row" gap="condensed" align="center" justify="between">
                        <Text textRole="label" tone="muted">
                          {metric.label}
                        </Text>
                        <StatusBadge status={metric.status} />
                      </Stack.Root>
                    </Card.Header>
                    <Card.Body>
                      <Text textRole="display" as="p">
                        {metric.value}
                      </Text>
                    </Card.Body>
                  </Card.Root>
                ))}
              </Grid.Root>

              <Card.Root>
                <Card.Header>
                  <Text textRole="title" as="h2">
                    {copy.overviewDetailsHeading}
                  </Text>
                </Card.Header>
                <Card.Body>
                  <DataList.Root orientation="horizontal">
                    {copy.environmentDetails.map((item) => (
                      <DataList.Item key={item.term}>
                        <DataList.Term>{item.term}</DataList.Term>
                        <DataList.Details>{item.details}</DataList.Details>
                      </DataList.Item>
                    ))}
                  </DataList.Root>
                </Card.Body>
              </Card.Root>
            </Stack.Root>
          ) : null}

          {activeView === "activity" ? (
            <Card.Root>
              <Card.Header>
                <Text textRole="title" as="h2">
                  {copy.activityHeading}
                </Text>
              </Card.Header>
              <Card.Body>
                <DataTable
                  caption={copy.activityCaption}
                  rows={copy.activityRows}
                  getRowKey={(row) => row.id}
                  columns={activityColumns}
                />
              </Card.Body>
            </Card.Root>
          ) : null}

          {activeView === "policies" ? (
            <Card.Root>
              <Card.Header>
                <Text textRole="title" as="h2">
                  {copy.policiesHeading}
                </Text>
              </Card.Header>
              <Card.Body>
                <DataList.Root orientation="horizontal">
                  {copy.policyItems.map((policy) => (
                    <DataList.Item key={policy.id}>
                      <DataList.Term>{policy.scope}</DataList.Term>
                      <DataList.Details>
                        <Stack.Root direction="row" gap="condensed" align="center" justify="between" wrap>
                          <Text textRole="body">{policy.name}</Text>
                          <StatusBadge status={policy.status} />
                        </Stack.Root>
                      </DataList.Details>
                    </DataList.Item>
                  ))}
                </DataList.Root>
              </Card.Body>
            </Card.Root>
          ) : null}
        </Stack.Root>
      </AppShell>
    </GiwaProvider>
  );
}
