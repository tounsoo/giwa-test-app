import { useState, type ReactElement } from "react";
import {
  DataTable,
  EmptyState,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  useGiwa,
  type DataTableColumn,
  type GiwaLocale,
  type GiwaStatus,
} from "@tounsoo/giwa";
import { Alert, Button, Card, Code, Loader, Stack } from "@tounsoo/todae";

type ViewState = "ready" | "loading" | "empty" | "error";

interface DeploymentLogEntry {
  readonly id: string;
  readonly service: string;
  readonly environment: "production" | "staging";
  readonly status: Extract<GiwaStatus, "live" | "staging">;
  readonly timestamp: string;
}

interface CopyBundle {
  readonly heading: string;
  readonly subtitle: string;
  readonly controlsGroupLabel: string;
  readonly simulateLoading: string;
  readonly simulateEmpty: string;
  readonly simulateError: string;
  readonly tableCaption: string;
  readonly colDeploymentId: string;
  readonly colService: string;
  readonly colEnvironment: string;
  readonly colStatus: string;
  readonly colTimestamp: string;
  readonly envProduction: string;
  readonly envStaging: string;
  readonly loadingMessage: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly loadSampleLogs: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retry: string;
}

const COPY: Readonly<Record<GiwaLocale, CopyBundle>> = {
  en: {
    heading: "Deployment Logs",
    subtitle: "Inspect recent rollout activity or simulate asynchronous view states.",
    controlsGroupLabel: "Simulate view state",
    simulateLoading: "Simulate Loading",
    simulateEmpty: "Simulate Empty",
    simulateError: "Simulate Error",
    tableCaption: "Recent deployment logs",
    colDeploymentId: "Deployment",
    colService: "Service",
    colEnvironment: "Environment",
    colStatus: "Status",
    colTimestamp: "Timestamp",
    envProduction: "Production",
    envStaging: "Staging",
    loadingMessage: "Loading logs",
    emptyTitle: "No deployments yet",
    emptyDescription: "Recent deployment records will appear here once a release runs.",
    loadSampleLogs: "Load Sample Logs",
    errorTitle: "Failed to load logs",
    errorDescription: "Unable to fetch deployment records right now. Try again.",
    retry: "Retry",
  },
  ko: {
    heading: "배포 로그",
    subtitle: "최근 배포 내역을 확인하거나 비동기 화면 상태를 시뮬레이션합니다.",
    controlsGroupLabel: "화면 상태 시뮬레이션",
    simulateLoading: "로딩 시뮬레이션",
    simulateEmpty: "빈 상태 시뮬레이션",
    simulateError: "오류 시뮬레이션",
    tableCaption: "최근 배포 로그",
    colDeploymentId: "배포 ID",
    colService: "서비스",
    colEnvironment: "환경",
    colStatus: "상태",
    colTimestamp: "시각",
    envProduction: "운영",
    envStaging: "스테이징",
    loadingMessage: "로그 불러오는 중",
    emptyTitle: "아직 배포 내역이 없습니다",
    emptyDescription: "배포가 실행되면 최근 기록이 여기에 표시됩니다.",
    loadSampleLogs: "샘플 로그 불러오기",
    errorTitle: "로그를 불러오지 못했습니다",
    errorDescription: "지금은 배포 기록을 가져올 수 없습니다. 다시 시도해 주세요.",
    retry: "다시 시도",
  },
};

const SAMPLE_LOGS: readonly DeploymentLogEntry[] = [
  {
    id: "deploy-101",
    service: "api-gateway",
    environment: "production",
    status: "live",
    timestamp: "2026-12-08 03:10 UTC",
  },
  {
    id: "deploy-102",
    service: "worker-queue",
    environment: "staging",
    status: "staging",
    timestamp: "2026-12-08 03:15 UTC",
  },
];

function DeploymentLogsContent(): ReactElement {
  const { locale } = useGiwa();
  const [viewState, setViewState] = useState<ViewState>("ready");
  const t = COPY[locale];

  const handleRestoreReady = (): void => {
    setViewState("ready");
  };

  const columns: readonly DataTableColumn<DeploymentLogEntry>[] = [
    {
      key: "id",
      header: t.colDeploymentId,
      isRowHeader: true,
      cell: (row) => <Code.Root>{row.id}</Code.Root>,
    },
    {
      key: "service",
      header: t.colService,
      cell: (row) => row.service,
    },
    {
      key: "environment",
      header: t.colEnvironment,
      cell: (row) =>
        row.environment === "production" ? t.envProduction : t.envStaging,
    },
    {
      key: "status",
      header: t.colStatus,
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "timestamp",
      header: t.colTimestamp,
      cell: (row) => (
        <Text textRole="caption" tone="muted" as="span">
          {row.timestamp}
        </Text>
      ),
    },
  ];

  return (
    <Stack.Root direction="column" gap="normal">
      <PageHeader
        title={t.heading}
        headingLevel="h1"
        description={t.subtitle}
        actions={
          <Stack.Root
            direction="row"
            gap="condensed"
            wrap
            role="group"
            aria-label={t.controlsGroupLabel}
          >
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState("loading")}
            >
              {t.simulateLoading}
            </Button.Root>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState("empty")}
            >
              {t.simulateEmpty}
            </Button.Root>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState("error")}
            >
              {t.simulateError}
            </Button.Root>
          </Stack.Root>
        }
      />

      {viewState === "ready" ? (
        <DataTable
          caption={t.tableCaption}
          rows={SAMPLE_LOGS}
          getRowKey={(row) => row.id}
          getRowLabel={(row) => row.id}
          columns={columns}
        />
      ) : null}

      {viewState === "loading" ? (
        <Card.Root role="status" aria-busy="true">
          <Card.Body>
            <Stack.Root direction="row" gap="normal" align="center">
              <Loader.Root variant="spinner" aria-label={t.loadingMessage} />
              <Text textRole="body" as="p">
                {t.loadingMessage}
              </Text>
            </Stack.Root>
          </Card.Body>
        </Card.Root>
      ) : null}

      {viewState === "empty" ? (
        <Card.Root>
          <Card.Body>
            <EmptyState
              title={t.emptyTitle}
              titleAs="h2"
              description={t.emptyDescription}
              action={
                <Button.Root
                  type="button"
                  variant="primary"
                  onClick={handleRestoreReady}
                >
                  {t.loadSampleLogs}
                </Button.Root>
              }
            />
          </Card.Body>
        </Card.Root>
      ) : null}

      {viewState === "error" ? (
        <Alert.Root tone="critical" role="alert">
          <Alert.Title>{t.errorTitle}</Alert.Title>
          <Alert.Description>{t.errorDescription}</Alert.Description>
          <Alert.Actions>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={handleRestoreReady}
            >
              {t.retry}
            </Button.Root>
          </Alert.Actions>
        </Alert.Root>
      ) : null}
    </Stack.Root>
  );
}

export interface Task4StateViewsProps {
  readonly locale?: GiwaLocale;
}

export function Task4StateViews({
  locale = "en",
}: Task4StateViewsProps): ReactElement {
  return (
    <GiwaProvider locale={locale}>
      <DeploymentLogsContent />
    </GiwaProvider>
  );
}
