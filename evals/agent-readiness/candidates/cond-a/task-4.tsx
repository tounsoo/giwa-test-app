import { useId, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Code,
  EmptyState,
  Loader,
  Skeleton,
  Stack,
  Table,
  Text,
  ThemeProvider,
  VisuallyHidden,
} from '@tounsoo/todae';

export type Task4Locale = 'en' | 'ko';

export type Task4StateViewsProps = {
  locale?: Task4Locale;
};

type ViewState = 'ready' | 'loading' | 'empty' | 'error';

type LogEntry = {
  readonly id: string;
  readonly environment: string;
  readonly statusLabel: string;
  readonly tone: 'success' | 'info';
  readonly summary: string;
};

type CopyStrings = {
  readonly heading: string;
  readonly controlsLabel: string;
  readonly simulateLoading: string;
  readonly simulateEmpty: string;
  readonly simulateError: string;
  readonly loadingText: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly loadSampleLogs: string;
  readonly errorTitle: string;
  readonly errorDescription: string;
  readonly retry: string;
  readonly tableCaption: string;
  readonly colId: string;
  readonly colEnvironment: string;
  readonly colStatus: string;
  readonly colSummary: string;
  readonly logs: readonly LogEntry[];
};

const COPY: Record<Task4Locale, CopyStrings> = {
  en: {
    heading: 'Deployment Logs',
    controlsLabel: 'Log view state controls',
    simulateLoading: 'Simulate Loading',
    simulateEmpty: 'Simulate Empty',
    simulateError: 'Simulate Error',
    loadingText: 'Loading logs',
    emptyTitle: 'No deployments yet',
    emptyDescription: 'Recent deployment events will appear here once a release runs.',
    loadSampleLogs: 'Load Sample Logs',
    errorTitle: 'Failed to load logs',
    errorDescription: 'Could not retrieve the latest deployment logs from the server.',
    retry: 'Retry',
    tableCaption: 'Recent deployment log entries',
    colId: 'Deployment',
    colEnvironment: 'Environment',
    colStatus: 'Status',
    colSummary: 'Summary',
    logs: [
      {
        id: 'deploy-101',
        environment: 'production',
        statusLabel: 'Succeeded',
        tone: 'success',
        summary: 'Rolled out release bundle to primary cluster',
      },
      {
        id: 'deploy-102',
        environment: 'staging',
        statusLabel: 'Completed',
        tone: 'info',
        summary: 'Verified health checks and traffic shift',
      },
    ],
  },
  ko: {
    heading: '배포 로그',
    controlsLabel: '로그 보기 상태 전환',
    simulateLoading: '로딩 시뮬레이션',
    simulateEmpty: '빈 상태 시뮬레이션',
    simulateError: '오류 시뮬레이션',
    loadingText: '로그 불러오는 중',
    emptyTitle: '아직 배포 내역이 없습니다',
    emptyDescription: '배포가 실행되면 최근 배포 내역이 여기에 표시됩니다.',
    loadSampleLogs: '샘플 로그 불러오기',
    errorTitle: '로그를 불러오지 못했습니다',
    errorDescription: '서버에서 최신 배포 로그를 가져오지 못했습니다.',
    retry: '다시 시도',
    tableCaption: '최근 배포 로그 목록',
    colId: '배포 ID',
    colEnvironment: '환경',
    colStatus: '상태',
    colSummary: '요약',
    logs: [
      {
        id: 'deploy-101',
        environment: '프로덕션',
        statusLabel: '성공',
        tone: 'success',
        summary: '기본 클러스터에 릴리스 번들 배포 완료',
      },
      {
        id: 'deploy-102',
        environment: '스테이징',
        statusLabel: '완료',
        tone: 'info',
        summary: '상태 점검 및 트래픽 전환 확인 완료',
      },
    ],
  },
};

export function Task4StateViews({ locale = 'en' }: Task4StateViewsProps) {
  const [viewState, setViewState] = useState<ViewState>('ready');
  const headingId = useId();
  const loadingTextId = useId();
  const headingRef = useRef<HTMLElement | null>(null);
  const t = COPY[locale];

  const handleRestoreReady = () => {
    setViewState('ready');
    headingRef.current?.focus();
  };

  return (
    <ThemeProvider>
      <Stack.Root
        as="section"
        lang={locale}
        aria-labelledby={headingId}
        gap="normal"
      >
        <Stack.Root
          direction="row"
          align="center"
          justify="between"
          gap="condensed"
          wrap
        >
          <Text.Root
            as="h1"
            id={headingId}
            weight="bold"
            tabIndex={-1}
            ref={headingRef}
          >
            {t.heading}
          </Text.Root>

          <Button.Group aria-label={t.controlsLabel}>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState('loading')}
            >
              {t.simulateLoading}
            </Button.Root>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState('empty')}
            >
              {t.simulateEmpty}
            </Button.Root>
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setViewState('error')}
            >
              {t.simulateError}
            </Button.Root>
          </Button.Group>
        </Stack.Root>

        {viewState === 'ready' ? (
          <Card.Root>
            <Card.Body>
              <Table.Root>
                <Table.Caption>
                  <VisuallyHidden.Root>{t.tableCaption}</VisuallyHidden.Root>
                </Table.Caption>
                <Table.Head>
                  <Table.Row>
                    <Table.HeaderCell scope="col">{t.colId}</Table.HeaderCell>
                    <Table.HeaderCell scope="col">{t.colEnvironment}</Table.HeaderCell>
                    <Table.HeaderCell scope="col">{t.colStatus}</Table.HeaderCell>
                    <Table.HeaderCell scope="col">{t.colSummary}</Table.HeaderCell>
                  </Table.Row>
                </Table.Head>
                <Table.Body>
                  {t.logs.map((entry) => (
                    <Table.Row key={entry.id}>
                      <Table.Cell>
                        <Code.Root>{entry.id}</Code.Root>
                      </Table.Cell>
                      <Table.Cell>{entry.environment}</Table.Cell>
                      <Table.Cell>
                        <Badge.Root tone={entry.tone}>{entry.statusLabel}</Badge.Root>
                      </Table.Cell>
                      <Table.Cell>{entry.summary}</Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Root>
            </Card.Body>
          </Card.Root>
        ) : null}

        {viewState === 'loading' ? (
          <Card.Root>
            <Card.Body>
              <Stack.Root
                role="status"
                aria-busy="true"
                gap="normal"
              >
                <Stack.Root direction="row" align="center" gap="condensed">
                  <Loader.Root aria-labelledby={loadingTextId} />
                  <Text.Root id={loadingTextId} weight="medium">
                    {t.loadingText}
                  </Text.Root>
                </Stack.Root>
                <Stack.Root gap="condensed" aria-hidden="true">
                  <Skeleton.Root>
                    <Text.Root>{'\u00A0'}</Text.Root>
                  </Skeleton.Root>
                  <Skeleton.Root>
                    <Text.Root>{'\u00A0'}</Text.Root>
                  </Skeleton.Root>
                </Stack.Root>
              </Stack.Root>
            </Card.Body>
          </Card.Root>
        ) : null}

        {viewState === 'empty' ? (
          <Card.Root>
            <Card.Body>
              <EmptyState.Root>
                <EmptyState.Title as="h2">{t.emptyTitle}</EmptyState.Title>
                <EmptyState.Description>
                  <Text.Root as="p" tone="muted">
                    {t.emptyDescription}
                  </Text.Root>
                </EmptyState.Description>
                <EmptyState.Actions>
                  <Button.Root
                    type="button"
                    variant="primary"
                    onClick={handleRestoreReady}
                  >
                    {t.loadSampleLogs}
                  </Button.Root>
                </EmptyState.Actions>
              </EmptyState.Root>
            </Card.Body>
          </Card.Root>
        ) : null}

        {viewState === 'error' ? (
          <Alert.Root tone="critical">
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
    </ThemeProvider>
  );
}
