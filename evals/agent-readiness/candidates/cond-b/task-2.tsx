import { useMemo, useState } from "react";
import { DataTable, GiwaProvider, PageHeader, StatusBadge } from "@tounsoo/giwa";
import type { DataTableColumn, GiwaLocale, GiwaStrings } from "@tounsoo/giwa";
import { Stack, ToggleGroup } from "@tounsoo/todae";

type QueueStatus = "live" | "staging" | "blocked";
type StatusFilter = "all" | "live" | "blocked";

interface StaffQueueRow {
  readonly id: string;
  readonly name: string;
  readonly service: string;
  readonly status: QueueStatus;
}

export interface Task2StaffQueueProps {
  readonly locale?: GiwaLocale;
}

interface LocaleCopy {
  readonly heading: string;
  readonly filterLabel: string;
  readonly filterAll: string;
  readonly filterLive: string;
  readonly filterBlocked: string;
  readonly searchLabel: string;
  readonly emptyTitle: string;
  readonly tableCaption: string;
  readonly colMember: string;
  readonly colService: string;
  readonly colStatus: string;
  readonly statusLabels: Readonly<Record<QueueStatus, string>>;
}

const STAFF_QUEUE_ROWS: readonly StaffQueueRow[] = [
  { id: "kim-hana", name: "Kim Hana", service: "glossary", status: "live" },
  { id: "park-minho", name: "Park Minho", service: "console", status: "staging" },
  { id: "lee-jihoon", name: "Lee Jihoon", service: "billing", status: "blocked" },
  { id: "choi-sora", name: "Choi Sora", service: "audit", status: "live" },
  { id: "jung-yuna", name: "Jung Yuna", service: "auth", status: "blocked" },
];

const COPY: Readonly<Record<GiwaLocale, LocaleCopy>> = {
  en: {
    heading: "Review Queue",
    filterLabel: "Status filter",
    filterAll: "All",
    filterLive: "Live",
    filterBlocked: "Blocked",
    searchLabel: "Search",
    emptyTitle: "No matching items",
    tableCaption: "Staff queue",
    colMember: "Member",
    colService: "Service",
    colStatus: "Status",
    statusLabels: {
      live: "Live",
      staging: "Staging",
      blocked: "Blocked",
    },
  },
  ko: {
    heading: "검토 대기열",
    filterLabel: "상태 필터",
    filterAll: "전체",
    filterLive: "운영 중",
    filterBlocked: "차단됨",
    searchLabel: "검색",
    emptyTitle: "일치하는 항목이 없습니다",
    tableCaption: "직원 대기열",
    colMember: "구성원",
    colService: "서비스",
    colStatus: "상태",
    statusLabels: {
      live: "운영 중",
      staging: "스테이징",
      blocked: "차단됨",
    },
  },
};

export function Task2StaffQueue({ locale = "en" }: Task2StaffQueueProps) {
  const copy = COPY[locale];
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const giwaStrings = useMemo<Partial<GiwaStrings>>(
    () => ({
      selectedCount: (count) =>
        locale === "ko" ? `${count}개 선택됨` : `${count} selected`,
      selectRow: (label) =>
        locale === "ko" ? `${label} 선택` : `Select ${label}`,
      noResults: copy.emptyTitle,
    }),
    [copy.emptyTitle, locale],
  );

  const filteredRows = useMemo(
    () =>
      statusFilter === "all"
        ? STAFF_QUEUE_ROWS
        : STAFF_QUEUE_ROWS.filter((row) => row.status === statusFilter),
    [statusFilter],
  );

  const columns = useMemo<readonly DataTableColumn<StaffQueueRow>[]>(
    () => [
      {
        key: "member",
        header: copy.colMember,
        cell: (row) => row.name,
        isRowHeader: true,
        sortable: true,
        sortValue: (row) => row.name,
      },
      {
        key: "service",
        header: copy.colService,
        cell: (row) => row.service,
      },
      {
        key: "status",
        header: copy.colStatus,
        cell: (row) => (
          <StatusBadge status={row.status}>
            {copy.statusLabels[row.status]}
          </StatusBadge>
        ),
      },
    ],
    [copy],
  );

  const handleStatusFilterChange = (next: string | null): void => {
    if (next === "all" || next === "live" || next === "blocked") {
      setStatusFilter(next);
      const visibleIds = new Set(
        STAFF_QUEUE_ROWS.filter(
          (row) => next === "all" || row.status === next,
        ).map((row) => row.id),
      );
      setSelectedKeys((prev) => prev.filter((key) => visibleIds.has(key)));
    }
  };

  const matchesSearch = (row: StaffQueueRow, query: string): boolean => {
    const normalized = query.trim().toLowerCase();
    if (normalized === "") {
      return true;
    }
    return (
      row.name.toLowerCase().includes(normalized) ||
      row.service.toLowerCase().includes(normalized) ||
      row.status.toLowerCase().includes(normalized) ||
      copy.statusLabels[row.status].toLowerCase().includes(normalized)
    );
  };

  return (
    <GiwaProvider locale={locale} giwaStrings={giwaStrings}>
      <Stack.Root direction="column" gap="spacious">
        <PageHeader title={copy.heading} headingLevel="h1" />
        <Stack.Root direction="row" gap="normal" align="center" wrap>
          <ToggleGroup.Root
            selectionMode="single"
            required
            value={statusFilter}
            onValueChange={handleStatusFilterChange}
            aria-label={copy.filterLabel}
          >
            <ToggleGroup.Item value="all">{copy.filterAll}</ToggleGroup.Item>
            <ToggleGroup.Item value="live">{copy.filterLive}</ToggleGroup.Item>
            <ToggleGroup.Item value="blocked">
              {copy.filterBlocked}
            </ToggleGroup.Item>
          </ToggleGroup.Root>
        </Stack.Root>
        <DataTable<StaffQueueRow, string>
          caption={copy.tableCaption}
          rows={filteredRows}
          getRowKey={(row) => row.id}
          getRowLabel={(row) => row.name}
          columns={columns}
          searchable
          searchLabel={copy.searchLabel}
          matchesSearch={matchesSearch}
          selectable
          selectedKeys={selectedKeys}
          onSelectedKeysChange={setSelectedKeys}
          emptyTitle={copy.emptyTitle}
        />
      </Stack.Root>
    </GiwaProvider>
  );
}
