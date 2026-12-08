import { useMemo, useState } from "react";
import {
  DataTable,
  GIWA_LOCALES,
  GiwaProvider,
  PageHeader,
  StatusBadge,
  type DataTableColumn,
  type GiwaLocale,
} from "@tounsoo/giwa";
import { Button, Stack, ToggleGroup } from "@tounsoo/todae";

type StaffStatus = "live" | "staging" | "blocked";
type StatusFilter = "all" | "live" | "blocked";

interface StaffQueueRow {
  readonly id: string;
  readonly name: string;
  readonly service: string;
  readonly status: StaffStatus;
}

interface QueueCopy {
  readonly heading: string;
  readonly tableCaption: string;
  readonly filterGroupLabel: string;
  readonly filters: Readonly<Record<StatusFilter, string>>;
  readonly searchLabel: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
  readonly clearSelection: string;
  readonly columns: {
    readonly member: string;
    readonly service: string;
    readonly status: string;
  };
  readonly statusLabels: Readonly<Record<StaffStatus, string>>;
  readonly selectedCount: (count: number) => string;
}

const STAFF_QUEUE_ROWS: readonly StaffQueueRow[] = [
  { id: "kim-hana", name: "Kim Hana", service: "glossary", status: "live" },
  { id: "park-minho", name: "Park Minho", service: "console", status: "staging" },
  { id: "lee-jihoon", name: "Lee Jihoon", service: "billing", status: "blocked" },
  { id: "choi-sora", name: "Choi Sora", service: "audit", status: "live" },
  { id: "jung-yuna", name: "Jung Yuna", service: "auth", status: "blocked" },
];

const COPY_BY_LOCALE: Readonly<Record<GiwaLocale, QueueCopy>> = {
  en: {
    heading: "Review Queue",
    tableCaption: "Staff queue",
    filterGroupLabel: "Filter by status",
    filters: {
      all: "All",
      live: "Live",
      blocked: "Blocked",
    },
    searchLabel: "Search",
    emptyTitle: "No matching items",
    emptyDescription: "Adjust the status filter or search query to see matching members.",
    clearSelection: "Clear selection",
    columns: {
      member: "Member",
      service: "Service",
      status: "Status",
    },
    statusLabels: {
      live: "Live",
      staging: "Staging",
      blocked: "Blocked",
    },
    selectedCount: (count) => `${count} selected`,
  },
  ko: {
    heading: "검토 대기열",
    tableCaption: "직원 대기열",
    filterGroupLabel: "상태 필터",
    filters: {
      all: "전체",
      live: "운영 중",
      blocked: "차단됨",
    },
    searchLabel: "검색",
    emptyTitle: "일치하는 항목이 없습니다",
    emptyDescription: "상태 필터나 검색어를 조정해 일치하는 구성원을 확인하세요.",
    clearSelection: "선택 해제",
    columns: {
      member: "구성원",
      service: "서비스",
      status: "상태",
    },
    statusLabels: {
      live: "운영 중",
      staging: "스테이징",
      blocked: "차단됨",
    },
    selectedCount: (count) => `${count}개 선택됨`,
  },
};

function isStatusFilter(value: string | null): value is StatusFilter {
  return value === "all" || value === "live" || value === "blocked";
}

function filterByStatus(
  rows: readonly StaffQueueRow[],
  filter: StatusFilter,
): readonly StaffQueueRow[] {
  if (filter === "all") {
    return rows;
  }
  return rows.filter((row) => row.status === filter);
}

export interface Task2StaffQueueProps {
  readonly locale?: GiwaLocale;
}

export function Task2StaffQueue({ locale = "en" }: Task2StaffQueueProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const copy = COPY_BY_LOCALE[locale];
  const baseGiwaStrings = GIWA_LOCALES[locale].giwa;

  const giwaStrings = useMemo(
    () => ({
      ...baseGiwaStrings,
      selectedCount: copy.selectedCount,
    }),
    [baseGiwaStrings, copy],
  );

  const filteredRows = useMemo(
    () => filterByStatus(STAFF_QUEUE_ROWS, statusFilter),
    [statusFilter],
  );

  const columns = useMemo<readonly DataTableColumn<StaffQueueRow>[]>(
    () => [
      {
        key: "member",
        header: copy.columns.member,
        cell: (row) => row.name,
        isRowHeader: true,
        sortable: true,
        sortValue: (row) => row.name,
      },
      {
        key: "service",
        header: copy.columns.service,
        cell: (row) => row.service,
      },
      {
        key: "status",
        header: copy.columns.status,
        cell: (row) => (
          <StatusBadge status={row.status}>
            {copy.statusLabels[row.status]}
          </StatusBadge>
        ),
      },
    ],
    [copy],
  );

  function handleFilterChange(nextValue: string | null) {
    if (!isStatusFilter(nextValue)) {
      return;
    }
    setStatusFilter(nextValue);
    const visibleIds = new Set(
      filterByStatus(STAFF_QUEUE_ROWS, nextValue).map((row) => row.id),
    );
    setSelectedKeys((prev) => prev.filter((id) => visibleIds.has(id)));
  }

  return (
    <GiwaProvider locale={locale} giwaStrings={giwaStrings}>
      <Stack.Root
        as="section"
        aria-label={copy.heading}
        direction="column"
        gap="spacious"
      >
        <PageHeader title={copy.heading} />
        <ToggleGroup.Root
          aria-label={copy.filterGroupLabel}
          selectionMode="single"
          required
          value={statusFilter}
          onValueChange={handleFilterChange}
        >
          <ToggleGroup.Item value="all">{copy.filters.all}</ToggleGroup.Item>
          <ToggleGroup.Item value="live">{copy.filters.live}</ToggleGroup.Item>
          <ToggleGroup.Item value="blocked">
            {copy.filters.blocked}
          </ToggleGroup.Item>
        </ToggleGroup.Root>
        <DataTable<StaffQueueRow, string>
          caption={copy.tableCaption}
          rows={filteredRows}
          getRowKey={(row) => row.id}
          getRowLabel={(row) => row.name}
          columns={columns}
          searchable
          searchLabel={copy.searchLabel}
          matchesSearch={(row, query) => {
            const normalized = query.trim().toLowerCase();
            if (normalized.length === 0) {
              return true;
            }
            return (
              row.name.toLowerCase().includes(normalized) ||
              row.service.toLowerCase().includes(normalized) ||
              row.status.toLowerCase().includes(normalized) ||
              copy.statusLabels[row.status].toLowerCase().includes(normalized)
            );
          }}
          selectable
          selectedKeys={selectedKeys}
          onSelectedKeysChange={setSelectedKeys}
          bulkActions={(_keys, clear) => (
            <Button.Root variant="secondary" onClick={clear}>
              {copy.clearSelection}
            </Button.Root>
          )}
          emptyTitle={copy.emptyTitle}
          emptyDescription={copy.emptyDescription}
        />
      </Stack.Root>
    </GiwaProvider>
  );
}
