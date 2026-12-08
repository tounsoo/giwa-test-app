import { useId, useMemo, useState, type ReactElement } from 'react';
import {
  Badge,
  Card,
  Checkbox,
  EmptyState,
  Field,
  Label,
  ScrollArea,
  Stack,
  StringsProvider,
  Table,
  Text,
  ThemeProvider,
  ToggleGroup,
  VisuallyHidden,
  type BadgeTone,
  type TableSort,
} from '@tounsoo/todae';

export type Task2Locale = 'en' | 'ko';

export type Task2StaffQueueProps = {
  locale?: Task2Locale;
};

type StaffStatus = 'live' | 'staging' | 'blocked';
type StatusFilter = 'all' | 'live' | 'blocked';

type StaffRow = {
  readonly id: string;
  readonly name: string;
  readonly service: string;
  readonly status: StaffStatus;
};

const STAFF_ROWS: readonly StaffRow[] = [
  { id: 'kim-hana', name: 'Kim Hana', service: 'glossary', status: 'live' },
  { id: 'park-minho', name: 'Park Minho', service: 'console', status: 'staging' },
  { id: 'lee-jihoon', name: 'Lee Jihoon', service: 'billing', status: 'blocked' },
  { id: 'choi-sora', name: 'Choi Sora', service: 'audit', status: 'live' },
  { id: 'jung-yuna', name: 'Jung Yuna', service: 'auth', status: 'blocked' },
];

const STATUS_TONE: Readonly<Record<StaffStatus, BadgeTone>> = {
  live: 'success',
  staging: 'warning',
  blocked: 'critical',
};

type Copy = {
  readonly heading: string;
  readonly filterLabel: string;
  readonly filterAll: string;
  readonly filterLive: string;
  readonly filterBlocked: string;
  readonly searchLabel: string;
  readonly searchPlaceholder: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly colSelect: string;
  readonly colMember: string;
  readonly colService: string;
  readonly colStatus: string;
  readonly status: Readonly<Record<StaffStatus, string>>;
  readonly selectMember: (name: string) => string;
  readonly selectedCount: (count: number) => string;
};

const COPY: Readonly<Record<Task2Locale, Copy>> = {
  en: {
    heading: 'Review Queue',
    filterLabel: 'Status filter',
    filterAll: 'All',
    filterLive: 'Live',
    filterBlocked: 'Blocked',
    searchLabel: 'Search',
    searchPlaceholder: 'Filter by member or service',
    emptyTitle: 'No matching items',
    emptyDescription: 'Adjust your search query or status filter to view queue items.',
    colSelect: 'Select',
    colMember: 'Member',
    colService: 'Service',
    colStatus: 'Status',
    status: {
      live: 'Live',
      staging: 'Staging',
      blocked: 'Blocked',
    },
    selectMember: (name) => `Select ${name}`,
    selectedCount: (count) => `${count} selected`,
  },
  ko: {
    heading: '검토 대기열',
    filterLabel: '상태 필터',
    filterAll: '전체',
    filterLive: '운영 중',
    filterBlocked: '차단됨',
    searchLabel: '검색',
    searchPlaceholder: '구성원 또는 서비스로 검색',
    emptyTitle: '일치하는 항목이 없습니다',
    emptyDescription: '검색어 또는 상태 필터를 조정해 대기열 항목을 확인하세요.',
    colSelect: '선택',
    colMember: '구성원',
    colService: '서비스',
    colStatus: '상태',
    status: {
      live: '운영 중',
      staging: '스테이징',
      blocked: '차단됨',
    },
    selectMember: (name) => `${name} 선택`,
    selectedCount: (count) => `${count}개 선택됨`,
  },
};

function nextSortState(current: TableSort): TableSort {
  if (current === 'none') {
    return 'ascending';
  }
  if (current === 'ascending') {
    return 'descending';
  }
  return 'ascending';
}

export function Task2StaffQueue({ locale = 'en' }: Task2StaffQueueProps): ReactElement {
  const copy = COPY[locale];
  const headingId = useId();
  const searchInputId = useId();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [memberSort, setMemberSort] = useState<TableSort>('none');
  const [selectedIds, setSelectedIds] = useState<ReadonlySet<string>>(() => new Set());

  const visibleRows = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = STAFF_ROWS.filter((row) => {
      if (statusFilter === 'live' && row.status !== 'live') {
        return false;
      }
      if (statusFilter === 'blocked' && row.status !== 'blocked') {
        return false;
      }
      if (normalizedQuery.length > 0) {
        const statusText = copy.status[row.status].toLowerCase();
        const matches =
          row.name.toLowerCase().includes(normalizedQuery) ||
          row.service.toLowerCase().includes(normalizedQuery) ||
          row.status.toLowerCase().includes(normalizedQuery) ||
          statusText.includes(normalizedQuery);
        if (!matches) {
          return false;
        }
      }
      return true;
    });

    if (memberSort === 'none') {
      return filtered;
    }

    return [...filtered].sort((a, b) => {
      const comparison = a.name.localeCompare(b.name, 'en');
      return memberSort === 'ascending' ? comparison : -comparison;
    });
  }, [copy.status, memberSort, searchQuery, statusFilter]);

  const handleStatusFilterChange = (value: string | null) => {
    if (value === 'all' || value === 'live' || value === 'blocked') {
      setStatusFilter(value);
    }
  };

  const handleMemberSortClick = () => {
    setMemberSort((prev) => nextSortState(prev));
  };

  const handleRowCheckedChange = (id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  };

  const selectedCount = selectedIds.size;

  return (
    <ThemeProvider>
      <StringsProvider strings={{}}>
        <Card.Root>
          <Card.Header>
            <Stack.Root direction="row" justify="between" align="center" wrap gap="normal">
              <Text.Root as="h1" id={headingId} weight="bold">
                {copy.heading}
              </Text.Root>
              {selectedCount >= 1 ? (
                <Text.Root as="span" role="status" tone="muted" weight="medium">
                  {copy.selectedCount(selectedCount)}
                </Text.Root>
              ) : null}
            </Stack.Root>
          </Card.Header>
          <Card.Body>
            <Stack.Root direction="column" gap="normal">
              <Stack.Root direction="row" justify="between" align="end" wrap gap="normal">
                <ToggleGroup.Root
                  selectionMode="single"
                  required
                  value={statusFilter}
                  onValueChange={handleStatusFilterChange}
                  aria-label={copy.filterLabel}
                >
                  <ToggleGroup.Item value="all">{copy.filterAll}</ToggleGroup.Item>
                  <ToggleGroup.Item value="live">{copy.filterLive}</ToggleGroup.Item>
                  <ToggleGroup.Item value="blocked">{copy.filterBlocked}</ToggleGroup.Item>
                </ToggleGroup.Root>

                <Field.Group>
                  <Label.Root htmlFor={searchInputId}>{copy.searchLabel}</Label.Root>
                  <Field.Root id={searchInputId}>
                    <Field.TextInput
                      type="text"
                      value={searchQuery}
                      onValueChange={setSearchQuery}
                      placeholder={copy.searchPlaceholder}
                    />
                  </Field.Root>
                </Field.Group>
              </Stack.Root>

              {visibleRows.length === 0 ? (
                <EmptyState.Root>
                  <EmptyState.Title as="h2">{copy.emptyTitle}</EmptyState.Title>
                  <EmptyState.Description>{copy.emptyDescription}</EmptyState.Description>
                </EmptyState.Root>
              ) : (
                <ScrollArea.Root axis="inline">
                  <Table.Root aria-labelledby={headingId}>
                    <Table.Head>
                      <Table.Row>
                        <Table.HeaderCell scope="col">
                          <VisuallyHidden.Root>{copy.colSelect}</VisuallyHidden.Root>
                        </Table.HeaderCell>
                        <Table.HeaderCell scope="col" sort={memberSort}>
                          <Table.SortButton onClick={handleMemberSortClick}>
                            {copy.colMember}
                          </Table.SortButton>
                        </Table.HeaderCell>
                        <Table.HeaderCell scope="col">{copy.colService}</Table.HeaderCell>
                        <Table.HeaderCell scope="col">{copy.colStatus}</Table.HeaderCell>
                      </Table.Row>
                    </Table.Head>
                    <Table.Body>
                      {visibleRows.map((row) => {
                        const isSelected = selectedIds.has(row.id);
                        return (
                          <Table.Row key={row.id} selected={isSelected}>
                            <Table.Cell>
                              <Checkbox.Root
                                checked={isSelected}
                                onCheckedChange={(checked) =>
                                  handleRowCheckedChange(row.id, checked)
                                }
                              >
                                <VisuallyHidden.Root>{copy.selectMember(row.name)}</VisuallyHidden.Root>
                              </Checkbox.Root>
                            </Table.Cell>
                            <Table.Cell>{row.name}</Table.Cell>
                            <Table.Cell>{row.service}</Table.Cell>
                            <Table.Cell>
                              <Badge.Root tone={STATUS_TONE[row.status]}>
                                {copy.status[row.status]}
                              </Badge.Root>
                            </Table.Cell>
                          </Table.Row>
                        );
                      })}
                    </Table.Body>
                  </Table.Root>
                </ScrollArea.Root>
              )}
            </Stack.Root>
          </Card.Body>
        </Card.Root>
      </StringsProvider>
    </ThemeProvider>
  );
}
