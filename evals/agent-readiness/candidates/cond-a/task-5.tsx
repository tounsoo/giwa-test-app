import { useState, type MouseEvent } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  DataList,
  Grid,
  Nav,
  Separator,
  Stack,
  StringsProvider,
  Table,
  Text,
  ThemeProvider,
} from '@tounsoo/todae';

export type Task5Locale = 'en' | 'ko';

export type Task5AppShellProps = {
  locale?: Task5Locale;
};

type ViewId = 'overview' | 'activity' | 'policies';

type CopyBundle = {
  brandTitle: string;
  environmentBadge: string;
  primaryNav: string;
  workspaceGroup: string;
  help: string;
  documentationOpened: string;
  documentationDescription: string;
  dismiss: string;
  views: Record<
    ViewId,
    {
      label: string;
      subtitle: string;
    }
  >;
  overview: {
    activeServicesLabel: string;
    activeServicesValue: string;
    activeServicesStatus: string;
    incidentsLabel: string;
    incidentsValue: string;
    incidentsStatus: string;
    complianceLabel: string;
    complianceValue: string;
    complianceStatus: string;
    environmentHeading: string;
    regionTerm: string;
    regionValue: string;
    channelTerm: string;
    channelValue: string;
    lastSyncTerm: string;
    lastSyncValue: string;
  };
  activity: {
    tableCaption: string;
    colEvent: string;
    colActor: string;
    colStatus: string;
    colTime: string;
    rows: readonly {
      id: string;
      event: string;
      actor: string;
      status: string;
      tone: 'success' | 'info' | 'warning';
      time: string;
    }[];
  };
  policies: {
    heading: string;
    items: readonly {
      id: string;
      term: string;
      details: string;
      status: string;
      tone: 'success' | 'info';
    }[];
  };
};

const COPY: Record<Task5Locale, CopyBundle> = {
  en: {
    brandTitle: 'Giwa Ops',
    environmentBadge: 'Production',
    primaryNav: 'Primary navigation',
    workspaceGroup: 'Workspace',
    help: 'Help',
    documentationOpened: 'Documentation opened',
    documentationDescription:
      'Operations runbooks and policy documentation are ready for review.',
    dismiss: 'Dismiss',
    views: {
      overview: {
        label: 'Overview',
        subtitle: 'Service health, deployment readiness, and environment metadata.',
      },
      activity: {
        label: 'Activity',
        subtitle: 'Recent operational events, rollouts, and audit logs.',
      },
      policies: {
        label: 'Policies',
        subtitle: 'Active workspace guardrails and compliance enforcement rules.',
      },
    },
    overview: {
      activeServicesLabel: 'Active services',
      activeServicesValue: '12 / 12',
      activeServicesStatus: 'Healthy',
      incidentsLabel: 'Open incidents',
      incidentsValue: '0',
      incidentsStatus: 'Clear',
      complianceLabel: 'Policy compliance',
      complianceValue: '99.4%',
      complianceStatus: 'Verified',
      environmentHeading: 'Environment details',
      regionTerm: 'Region',
      regionValue: 'ap-northeast-2 (Seoul)',
      channelTerm: 'Release channel',
      channelValue: 'Stable v2.4',
      lastSyncTerm: 'Last verification',
      lastSyncValue: '2026-12-08 09:00 KST',
    },
    activity: {
      tableCaption: 'Recent workspace operational activity',
      colEvent: 'Event',
      colActor: 'Actor',
      colStatus: 'Status',
      colTime: 'Time',
      rows: [
        {
          id: 'evt-1',
          event: 'Edge policy bundle deployed',
          actor: 'release-bot',
          status: 'Completed',
          tone: 'success',
          time: '12m ago',
        },
        {
          id: 'evt-2',
          event: 'Certificate rotation scheduled',
          actor: 'sec-ops',
          status: 'Pending',
          tone: 'info',
          time: '1h ago',
        },
        {
          id: 'evt-3',
          event: 'Read replica failover drill',
          actor: 'sre-oncall',
          status: 'Review',
          tone: 'warning',
          time: '3h ago',
        },
      ],
    },
    policies: {
      heading: 'Governance policies',
      items: [
        {
          id: 'pol-1',
          term: 'Dual approval for production deploys',
          details: 'Requires two independent reviewer sign-offs before rollout.',
          status: 'Enforced',
          tone: 'success',
        },
        {
          id: 'pol-2',
          term: 'Automated accessibility verification',
          details: 'Blocks releases with WCAG AA or keyboard navigation regressions.',
          status: 'Enforced',
          tone: 'success',
        },
        {
          id: 'pol-3',
          term: 'Session token rotation',
          details: 'Rotates short-lived operator credentials every 4 hours.',
          status: 'Scheduled',
          tone: 'info',
        },
      ],
    },
  },
  ko: {
    brandTitle: '기와 운영',
    environmentBadge: '프로덕션',
    primaryNav: '기본 내비게이션',
    workspaceGroup: '워크스페이스',
    help: '도움말',
    documentationOpened: '문서를 열었습니다',
    documentationDescription:
      '운영 런북과 정책 문서를 확인할 수 있습니다.',
    dismiss: '닫기',
    views: {
      overview: {
        label: '개요',
        subtitle: '서비스 상태, 배포 준비도 및 환경 메타데이터를 확인합니다.',
      },
      activity: {
        label: '활동',
        subtitle: '최근 운영 이벤트, 배포 및 감사 로그를 확인합니다.',
      },
      policies: {
        label: '정책',
        subtitle: '활성 워크스페이스 가드레일과 규정 준수 규칙을 관리합니다.',
      },
    },
    overview: {
      activeServicesLabel: '활성 서비스',
      activeServicesValue: '12 / 12',
      activeServicesStatus: '정상',
      incidentsLabel: '진행 중인 장애',
      incidentsValue: '0',
      incidentsStatus: '없음',
      complianceLabel: '정책 준수율',
      complianceValue: '99.4%',
      complianceStatus: '검증됨',
      environmentHeading: '환경 상세 정보',
      regionTerm: '리전',
      regionValue: 'ap-northeast-2 (서울)',
      channelTerm: '릴리스 채널',
      channelValue: '안정화 v2.4',
      lastSyncTerm: '최근 검증',
      lastSyncValue: '2026-12-08 09:00 KST',
    },
    activity: {
      tableCaption: '최근 워크스페이스 운영 활동',
      colEvent: '이벤트',
      colActor: '수행 주체',
      colStatus: '상태',
      colTime: '시간',
      rows: [
        {
          id: 'evt-1',
          event: '엣지 정책 번들 배포',
          actor: 'release-bot',
          status: '완료',
          tone: 'success',
          time: '12분 전',
        },
        {
          id: 'evt-2',
          event: '인증서 교체 예약',
          actor: 'sec-ops',
          status: '대기 중',
          tone: 'info',
          time: '1시간 전',
        },
        {
          id: 'evt-3',
          event: '읽기 복제본 장애 조치 점검',
          actor: 'sre-oncall',
          status: '검토 필요',
          tone: 'warning',
          time: '3시간 전',
        },
      ],
    },
    policies: {
      heading: '거버넌스 정책',
      items: [
        {
          id: 'pol-1',
          term: '프로덕션 배포 이중 승인',
          details: '배포 전 두 명의 독립적인 검토자 승인이 필요합니다.',
          status: '적용됨',
          tone: 'success',
        },
        {
          id: 'pol-2',
          term: '자동 접근성 검증',
          details: 'WCAG AA 또는 키보드 내비게이션 회귀가 있는 릴리스를 차단합니다.',
          status: '적용됨',
          tone: 'success',
        },
        {
          id: 'pol-3',
          term: '세션 토큰 교체',
          details: '4시간마다 단기 운영자 자격 증명을 자동으로 교체합니다.',
          status: '예약됨',
          tone: 'info',
        },
      ],
    },
  },
};

const VIEW_ORDER: readonly ViewId[] = ['overview', 'activity', 'policies'];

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
      <circle cx="8" cy="8" r="6.5" />
      <path d="M6.25 6.25a1.75 1.75 0 0 1 3.35.7c0 1.1-1.6 1.45-1.6 2.3" />
      <circle cx="8" cy="11.5" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Task5AppShell({ locale = 'en' }: Task5AppShellProps) {
  const [activeView, setActiveView] = useState<ViewId>('overview');
  const [helpOpen, setHelpOpen] = useState(false);

  const t = COPY[locale];
  const currentView = t.views[activeView];

  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    viewId: ViewId,
  ) => {
    event.preventDefault();
    setActiveView(viewId);
  };

  return (
    <ThemeProvider>
      <StringsProvider strings={{ dismiss: t.dismiss }}>
        <Stack.Root
          direction="column"
          gap="none"
          style={{ minHeight: '100vh' }}
        >
          <Stack.Root
            as="header"
            direction="row"
            align="center"
            justify="between"
            gap="normal"
            style={{ padding: '0.75rem 1.5rem' }}
          >
            <Stack.Root direction="row" align="center" gap="condensed">
              <Text.Root as="strong" weight="bold">
                {t.brandTitle}
              </Text.Root>
              <Badge.Root tone="info">{t.environmentBadge}</Badge.Root>
            </Stack.Root>
            <Button.Root
              type="button"
              variant="ghost"
              aria-label={t.help}
              aria-expanded={helpOpen}
              onClick={() => setHelpOpen((prev) => !prev)}
            >
              <Button.Icon>
                <HelpIcon />
              </Button.Icon>
            </Button.Root>
          </Stack.Root>

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1.5rem',
              padding: '1.5rem',
              alignItems: 'flex-start',
              flex: 1,
            }}
          >
            <Nav.Root
              aria-label={t.primaryNav}
              style={{ flex: '0 0 14rem' }}
            >
              <Nav.Group label={t.workspaceGroup}>
                {VIEW_ORDER.map((viewId) => {
                  const isActive = activeView === viewId;
                  return (
                    <Nav.Item key={viewId}>
                      <Nav.Link
                        href={`#${viewId}`}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={(event) => handleNavClick(event, viewId)}
                      >
                        {t.views[viewId].label}
                      </Nav.Link>
                    </Nav.Item>
                  );
                })}
              </Nav.Group>
            </Nav.Root>

            <main style={{ flex: '1 1 24rem', minWidth: 0 }}>
              <Stack.Root direction="column" gap="spacious">
                {helpOpen ? (
                  <Alert.Root tone="info">
                    <Alert.Title>{t.documentationOpened}</Alert.Title>
                    <Alert.Description>
                      {t.documentationDescription}
                    </Alert.Description>
                    <Alert.Close
                      aria-label={t.dismiss}
                      onClick={() => setHelpOpen(false)}
                    />
                  </Alert.Root>
                ) : null}

                <Stack.Root direction="column" gap="condensed">
                  <Text.Root as="h1" weight="bold">
                    {currentView.label}
                  </Text.Root>
                  <Text.Root as="p" tone="muted">
                    {currentView.subtitle}
                  </Text.Root>
                </Stack.Root>

                <Separator.Root />

                {activeView === 'overview' ? (
                  <Stack.Root direction="column" gap="normal">
                    <Grid.Root minItemSize="12rem">
                      <Card.Root>
                        <Card.Header>
                          <Text.Root as="h2" variant="label" tone="muted">
                            {t.overview.activeServicesLabel}
                          </Text.Root>
                        </Card.Header>
                        <Card.Body>
                          <Stack.Root
                            direction="row"
                            align="center"
                            justify="between"
                            gap="condensed"
                          >
                            <Text.Root as="p" weight="bold">
                              {t.overview.activeServicesValue}
                            </Text.Root>
                            <Badge.Root tone="success">
                              {t.overview.activeServicesStatus}
                            </Badge.Root>
                          </Stack.Root>
                        </Card.Body>
                      </Card.Root>

                      <Card.Root>
                        <Card.Header>
                          <Text.Root as="h2" variant="label" tone="muted">
                            {t.overview.incidentsLabel}
                          </Text.Root>
                        </Card.Header>
                        <Card.Body>
                          <Stack.Root
                            direction="row"
                            align="center"
                            justify="between"
                            gap="condensed"
                          >
                            <Text.Root as="p" weight="bold">
                              {t.overview.incidentsValue}
                            </Text.Root>
                            <Badge.Root tone="neutral">
                              {t.overview.incidentsStatus}
                            </Badge.Root>
                          </Stack.Root>
                        </Card.Body>
                      </Card.Root>

                      <Card.Root>
                        <Card.Header>
                          <Text.Root as="h2" variant="label" tone="muted">
                            {t.overview.complianceLabel}
                          </Text.Root>
                        </Card.Header>
                        <Card.Body>
                          <Stack.Root
                            direction="row"
                            align="center"
                            justify="between"
                            gap="condensed"
                          >
                            <Text.Root as="p" weight="bold">
                              {t.overview.complianceValue}
                            </Text.Root>
                            <Badge.Root tone="info">
                              {t.overview.complianceStatus}
                            </Badge.Root>
                          </Stack.Root>
                        </Card.Body>
                      </Card.Root>
                    </Grid.Root>

                    <Card.Root>
                      <Card.Header>
                        <Text.Root as="h2" weight="medium">
                          {t.overview.environmentHeading}
                        </Text.Root>
                      </Card.Header>
                      <Card.Body>
                        <DataList.Root orientation="horizontal">
                          <DataList.Item>
                            <DataList.Term>{t.overview.regionTerm}</DataList.Term>
                            <DataList.Details>
                              {t.overview.regionValue}
                            </DataList.Details>
                          </DataList.Item>
                          <DataList.Item>
                            <DataList.Term>{t.overview.channelTerm}</DataList.Term>
                            <DataList.Details>
                              {t.overview.channelValue}
                            </DataList.Details>
                          </DataList.Item>
                          <DataList.Item>
                            <DataList.Term>{t.overview.lastSyncTerm}</DataList.Term>
                            <DataList.Details>
                              {t.overview.lastSyncValue}
                            </DataList.Details>
                          </DataList.Item>
                        </DataList.Root>
                      </Card.Body>
                    </Card.Root>
                  </Stack.Root>
                ) : null}

                {activeView === 'activity' ? (
                  <Card.Root>
                    <Card.Body>
                      <Table.Root>
                        <Table.Caption>{t.activity.tableCaption}</Table.Caption>
                        <Table.Head>
                          <Table.Row>
                            <Table.HeaderCell scope="col">
                              {t.activity.colEvent}
                            </Table.HeaderCell>
                            <Table.HeaderCell scope="col">
                              {t.activity.colActor}
                            </Table.HeaderCell>
                            <Table.HeaderCell scope="col">
                              {t.activity.colStatus}
                            </Table.HeaderCell>
                            <Table.HeaderCell scope="col">
                              {t.activity.colTime}
                            </Table.HeaderCell>
                          </Table.Row>
                        </Table.Head>
                        <Table.Body>
                          {t.activity.rows.map((row) => (
                            <Table.Row key={row.id}>
                              <Table.Cell>{row.event}</Table.Cell>
                              <Table.Cell>{row.actor}</Table.Cell>
                              <Table.Cell>
                                <Badge.Root tone={row.tone}>
                                  {row.status}
                                </Badge.Root>
                              </Table.Cell>
                              <Table.Cell>{row.time}</Table.Cell>
                            </Table.Row>
                          ))}
                        </Table.Body>
                      </Table.Root>
                    </Card.Body>
                  </Card.Root>
                ) : null}

                {activeView === 'policies' ? (
                  <Card.Root>
                    <Card.Header>
                      <Text.Root as="h2" weight="medium">
                        {t.policies.heading}
                      </Text.Root>
                    </Card.Header>
                    <Card.Body>
                      <DataList.Root orientation="vertical">
                        {t.policies.items.map((item) => (
                          <DataList.Item key={item.id}>
                            <DataList.Term>
                              <span
                                style={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '0.5rem',
                                }}
                              >
                                <span>{item.term}</span>
                                <Badge.Root tone={item.tone}>
                                  {item.status}
                                </Badge.Root>
                              </span>
                            </DataList.Term>
                            <DataList.Details>{item.details}</DataList.Details>
                          </DataList.Item>
                        ))}
                      </DataList.Root>
                    </Card.Body>
                  </Card.Root>
                ) : null}
              </Stack.Root>
            </main>
          </div>
        </Stack.Root>
      </StringsProvider>
    </ThemeProvider>
  );
}
