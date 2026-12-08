import { useState, type ReactElement } from "react";
import {
  EmptyState,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  Text,
  useGiwa,
  type GiwaLocale,
  type GiwaStatus,
} from "@tounsoo/giwa";
import { Alert, Button, Card, Skeleton, Stack } from "@tounsoo/todae";

type ViewState = "ready" | "loading" | "empty" | "error";

interface DeploymentLogEntry {
  readonly id: string;
  readonly status: GiwaStatus;
  readonly environment: Readonly<Record<GiwaLocale, string>>;
  readonly summary: Readonly<Record<GiwaLocale, string>>;
  readonly timestamp: Readonly<Record<GiwaLocale, string>>;
}

interface StateViewCopy {
  readonly kicker: string;
  readonly title: string;
  readonly description: string;
  readonly controlsLabel: string;
  readonly regionLabel: string;
  readonly logsListLabel: string;
  readonly simulateLoading: string;
  readonly simulateEmpty: string;
  readonly simulateError: string;
  readonly loadingLogs: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly loadSampleLogs: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retry: string;
}

const SAMPLE_LOGS: readonly DeploymentLogEntry[] = [
  {
    id: "deploy-101",
    status: "success",
    environment: {
      en: "Production",
      ko: "프로덕션",
    },
    summary: {
      en: "Rolled out web bundle v2.14.0 across Seoul edge nodes.",
      ko: "서울 엣지 노드에 웹 번들 v2.14.0을 배포했습니다.",
    },
    timestamp: {
      en: "2 minutes ago",
      ko: "2분 전",
    },
  },
  {
    id: "deploy-102",
    status: "staging",
    environment: {
      en: "Staging",
      ko: "스테이징",
    },
    summary: {
      en: "Verified database schema migration and health checks.",
      ko: "데이터베이스 스키마 마이그레이션 및 상태 검사를 완료했습니다.",
    },
    timestamp: {
      en: "18 minutes ago",
      ko: "18분 전",
    },
  },
];

const VIEW_STATUS_MAP: Readonly<Record<ViewState, GiwaStatus>> = {
  ready: "live",
  loading: "info",
  empty: "draft",
  error: "critical",
};

const COPY: Readonly<Record<GiwaLocale, StateViewCopy>> = {
  en: {
    kicker: "Operations",
    title: "Deployment Logs",
    description: "Inspect recent rollout activity and verify async view states.",
    controlsLabel: "View state simulation controls",
    regionLabel: "Deployment log results",
    logsListLabel: "Recent deployment logs",
    simulateLoading: "Simulate Loading",
    simulateEmpty: "Simulate Empty",
    simulateError: "Simulate Error",
    loadingLogs: "Loading logs",
    emptyTitle: "No deployments yet",
    emptyDescription:
      "Trigger a new deployment or load sample entries to inspect recent activity.",
    loadSampleLogs: "Load Sample Logs",
    errorTitle: "Failed to load logs",
    errorDescription:
      "Unable to reach the deployment log stream. Retry to reload recent entries.",
    retry: "Retry",
  },
  ko: {
    kicker: "운영",
    title: "배포 로그",
    description: "최근 배포 기록을 확인하고 비동기 화면 상태를 점검합니다.",
    controlsLabel: "화면 상태 시뮬레이션 제어",
    regionLabel: "배포 로그 결과",
    logsListLabel: "최근 배포 로그 목록",
    simulateLoading: "로딩 시뮬레이션",
    simulateEmpty: "빈 상태 시뮬레이션",
    simulateError: "오류 시뮬레이션",
    loadingLogs: "로그 불러오는 중",
    emptyTitle: "아직 배포 내역이 없습니다",
    emptyDescription:
      "새 배포를 시작하거나 샘플 로그를 불러와 최근 기록을 확인하세요.",
    loadSampleLogs: "샘플 로그 불러오기",
    errorTitle: "로그를 불러오지 못했습니다",
    errorDescription:
      "배포 로그 스트림에 연결할 수 없습니다. 다시 시도해 최근 기록을 불러오세요.",
    retry: "다시 시도",
  },
};

function DeploymentLogsView(): ReactElement {
  const { locale } = useGiwa();
  const copy = COPY[locale];
  const [viewState, setViewState] = useState<ViewState>("ready");
  const [logs, setLogs] = useState<readonly DeploymentLogEntry[]>(SAMPLE_LOGS);

  const handleSimulateLoading = (): void => {
    setViewState("loading");
  };

  const handleSimulateEmpty = (): void => {
    setLogs([]);
    setViewState("empty");
  };

  const handleSimulateError = (): void => {
    setViewState("error");
  };

  const handleRestoreReady = (): void => {
    setLogs(SAMPLE_LOGS);
    setViewState("ready");
  };

  return (
    <Stack.Root gap="normal">
      <PageHeader
        kicker={copy.kicker}
        title={copy.title}
        description={copy.description}
        actions={<StatusBadge status={VIEW_STATUS_MAP[viewState]} />}
      />

      <Stack.Root as="section" aria-label={copy.regionLabel} gap="normal">
        <Stack.Root
          direction="row"
          gap="condensed"
          wrap
          role="group"
          aria-label={copy.controlsLabel}
        >
          <Button.Root
            type="button"
            variant="secondary"
            onClick={handleSimulateLoading}
          >
            {copy.simulateLoading}
          </Button.Root>
          <Button.Root
            type="button"
            variant="secondary"
            onClick={handleSimulateEmpty}
          >
            {copy.simulateEmpty}
          </Button.Root>
          <Button.Root
            type="button"
            variant="secondary"
            onClick={handleSimulateError}
          >
            {copy.simulateError}
          </Button.Root>
        </Stack.Root>

        {viewState === "loading" && (
          <Stack.Root role="status" aria-busy="true" gap="condensed">
            <Text textRole="body" tone="muted">
              {copy.loadingLogs}
            </Text>
            <Stack.Root gap="condensed" aria-hidden="true">
              {[0, 1].map((placeholderIndex) => (
                <Card.Root key={placeholderIndex}>
                  <Card.Body>
                    <Stack.Root gap="condensed">
                      <Skeleton.Root variant="pulse">
                        <Text as="p" textRole="title">
                          {"\u00A0"}
                        </Text>
                      </Skeleton.Root>
                      <Skeleton.Root variant="pulse">
                        <Text as="p" textRole="body">
                          {"\u00A0"}
                        </Text>
                      </Skeleton.Root>
                    </Stack.Root>
                  </Card.Body>
                </Card.Root>
              ))}
            </Stack.Root>
          </Stack.Root>
        )}

        {viewState === "empty" && (
          <EmptyState
            titleAs="h2"
            title={copy.emptyTitle}
            description={copy.emptyDescription}
            action={
              <Button.Root
                type="button"
                variant="primary"
                onClick={handleRestoreReady}
              >
                {copy.loadSampleLogs}
              </Button.Root>
            }
          />
        )}

        {viewState === "error" && (
          <Alert.Root tone="critical">
            <Alert.Title>{copy.errorTitle}</Alert.Title>
            <Alert.Description>{copy.errorDescription}</Alert.Description>
            <Alert.Actions>
              <Button.Root
                type="button"
                variant="secondary"
                onClick={handleRestoreReady}
              >
                {copy.retry}
              </Button.Root>
            </Alert.Actions>
          </Alert.Root>
        )}

        {viewState === "ready" && (
          <Stack.Root as="ul" gap="condensed" aria-label={copy.logsListLabel}>
            {logs.map((entry) => (
              <li key={entry.id}>
                <Card.Root>
                  <Card.Header>
                    <Stack.Root
                      direction="row"
                      justify="between"
                      align="center"
                      gap="condensed"
                      wrap
                    >
                      <Stack.Root direction="row" align="center" gap="condensed">
                        <Text textRole="title" as="h2">
                          {entry.id}
                        </Text>
                        <Text textRole="caption" tone="muted">
                          {entry.environment[locale]}
                        </Text>
                      </Stack.Root>
                      <StatusBadge status={entry.status} />
                    </Stack.Root>
                  </Card.Header>
                  <Card.Body>
                    <Stack.Root gap="condensed">
                      <Text textRole="body">{entry.summary[locale]}</Text>
                      <Text textRole="caption" tone="muted">
                        {entry.timestamp[locale]}
                      </Text>
                    </Stack.Root>
                  </Card.Body>
                </Card.Root>
              </li>
            ))}
          </Stack.Root>
        )}
      </Stack.Root>
    </Stack.Root>
  );
}

export interface Task4StateViewsProps {
  readonly locale?: GiwaLocale;
}

export function Task4StateViews({
  locale = "en",
}: Task4StateViewsProps = {}): ReactElement {
  return (
    <GiwaProvider locale={locale}>
      <DeploymentLogsView />
    </GiwaProvider>
  );
}
