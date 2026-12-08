import {
  Accordion,
  ActionMenu,
  AppShell,
  Banner,
  Button,
  Card,
  Coachmark,
  Combobox,
  CommandPalette,
  ConfirmDialog,
  DataTable,
  EmptyState,
  ErrorState,
  FileUpload,
  FilterBar,
  Form,
  FormActions,
  FormDialog,
  FormField,
  FormSection,
  GiwaProvider,
  IconButton,
  LoadingState,
  Nav,
  PageHeader,
  ResponsiveSheet,
  Select,
  Stack,
  StatusBadge,
  Steps,
  Switch,
  Text,
  TextInput,
  Toaster,
  createGiwaToaster,
  type Appearance,
  type ComboboxOption,
  type CommandPaletteItem,
  type DataTableColumn,
  type FileUploadEntry,
  type FilterFacet,
  type FilterValues,
  type GiwaLocale,
  type GiwaStatus,
  type StepsStatus,
} from "@tounsoo/giwa";
import { useCallback, useMemo, useRef, useState, type FormEvent } from "react";
import { CONSOLE_COPY, INITIAL_QUEUE, type QueueRow } from "../data/consoleData";

type ConsoleSection = "queue" | "settings" | "onboarding";
type RuntimeStateMode = "ready" | "loading" | "error" | "empty";

function findOptionLabel(value: string | null, options: readonly ComboboxOption[]): string {
  if (!value) return "";
  return options.find((opt) => opt.value === value)?.label ?? value;
}

function RefreshGlyph() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13 8a5 5 0 1 1-1.35-3.4M13 2.5V5.5H10"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AppearanceGlyph({ appearance }: { readonly appearance: Appearance }) {
  return appearance === "dark" ? (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 2v1.5M8 12.5V14M2 8h1.5M12.5 8H14" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M12.5 9.8A4.8 4.8 0 0 1 6.2 3.5a5 5 0 1 0 6.3 6.3Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface StaffConsoleProps {
  readonly initialLocale?: GiwaLocale;
  readonly initialAppearance?: Appearance;
}

export function StaffConsole({
  initialLocale = "en",
  initialAppearance = "light",
}: StaffConsoleProps) {
  const [staffToaster] = useState(() => createGiwaToaster());
  const [locale, setLocale] = useState<GiwaLocale>(initialLocale);
  const [appearance, setAppearance] = useState<Appearance>(initialAppearance);
  const [section, setSection] = useState<ConsoleSection>("queue");
  const [paletteOpen, setPaletteOpen] = useState(false);

  const t = CONSOLE_COPY[locale];

  // Section 1: Queue state
  const [queueRows, setQueueRows] = useState<readonly QueueRow[]>(INITIAL_QUEUE);
  const [filters, setFilters] = useState<FilterValues>({});
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
  const [archiveConfirmed, setArchiveConfirmed] = useState(false);
  const archiveTriggerRef = useRef<HTMLButtonElement | null>(null);
  const refreshQueueButtonRef = useRef<HTMLButtonElement | null>(null);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [newJobOpen, setNewJobOpen] = useState(false);
  const [newJobTitle, setNewJobTitle] = useState("");
  const [newJobError, setNewJobError] = useState<string | undefined>(undefined);
  const newJobButtonRef = useRef<HTMLButtonElement | null>(null);
  const newJobDialogRef = useRef<HTMLDialogElement | null>(null);
  const nextJobIdRef = useRef(1);
  const [inspectedRowId, setInspectedRowId] = useState<string | null>(null);
  const [inspectOpen, setInspectOpen] = useState(false);
  const actionContainerRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const inspectRestoreRef = useRef<HTMLElement | null>(null);

  const facets: readonly FilterFacet[] = useMemo(
    () => [
      {
        key: "status",
        label: t.statusFacet,
        options: t.statusOptions.map((o) => ({ value: o.value, label: o.label })),
      },
      {
        key: "language",
        label: t.langFacet,
        options: t.langOptions.map((o) => ({ value: o.value, label: o.label })),
      },
    ],
    [t.langFacet, t.langOptions, t.statusFacet, t.statusOptions],
  );

  const hasActiveFilters = useMemo(
    () => Object.values(filters).some((vals) => vals.length > 0),
    [filters],
  );

  const filteredRows = useMemo(() => {
    const statusFilter = filters["status"] ?? [];
    const langFilter = filters["language"] ?? [];
    return queueRows.filter((row) => {
      if (statusFilter.length > 0 && !statusFilter.includes(row.status)) return false;
      if (langFilter.length > 0 && !langFilter.includes(row.language)) return false;
      return true;
    });
  }, [filters, queueRows]);

  const visibleSelectedKeys = useMemo(() => {
    const visibleIds = new Set(filteredRows.map((row) => row.id));
    return selectedKeys.filter((id) => visibleIds.has(id));
  }, [filteredRows, selectedKeys]);

  const inspectedRow = useMemo(
    () => queueRows.find((row) => row.id === inspectedRowId) ?? null,
    [inspectedRowId, queueRows],
  );

  const langLabelByCode = useMemo(
    () => new Map<string, string>(t.langOptions.map((opt) => [opt.value, opt.label])),
    [t.langOptions],
  );

  const inspectedLangLabel = useMemo(() => {
    if (!inspectedRow) return "";
    return langLabelByCode.get(inspectedRow.language) ?? inspectedRow.language.toUpperCase();
  }, [inspectedRow, langLabelByCode]);

  function handleNewJobOpenChange(nextOpen: boolean) {
    setNewJobOpen(nextOpen);
    if (!nextOpen) {
      setNewJobTitle("");
      setNewJobError(undefined);
      newJobDialogRef.current?.querySelector("form")?.reset();
    }
  }

  const queueColumns: readonly DataTableColumn<QueueRow>[] = useMemo(
    () => [
      {
        key: "title",
        header: t.colTitle,
        isRowHeader: true,
        sortable: true,
        sortValue: (row) => row.title,
        cell: (row) => row.title,
      },
      {
        key: "language",
        header: t.colLang,
        sortable: true,
        sortValue: (row) => langLabelByCode.get(row.language) ?? row.language.toUpperCase(),
        cell: (row) => langLabelByCode.get(row.language) ?? row.language.toUpperCase(),
      },
      {
        key: "status",
        header: t.colStatus,
        sortable: true,
        sortValue: (row) => row.status,
        cell: (row) => <StatusBadge status={row.status} />,
      },
      {
        key: "wordCount",
        header: t.colWords,
        align: "end",
        sortable: true,
        sortValue: (row) => row.wordCount,
        cell: (row) => row.wordCount.toLocaleString(locale === "ko" ? "ko-KR" : "en-US"),
      },
      {
        key: "actions",
        header: t.colActions,
        align: "end",
        cell: (row) => (
          <div
            ref={(el) => {
              if (el) actionContainerRefs.current.set(row.id, el);
              else actionContainerRefs.current.delete(row.id);
            }}
          >
            <ActionMenu
              triggerLabel={t.rowActions(row.title)}
              items={[
                {
                  id: "inspect",
                  label: t.inspectAction,
                  onSelect: () => {
                    const triggerEl = actionContainerRefs.current
                      .get(row.id)
                      ?.querySelector<HTMLElement>("button");
                    inspectRestoreRef.current = triggerEl ?? refreshQueueButtonRef.current;
                    setInspectedRowId(row.id);
                    setInspectOpen(true);
                  },
                },
                {
                  id: "archive",
                  label: t.archiveRowAction,
                  tone: "critical",
                  disabled: row.status === "archived",
                  onSelect: () => {
                    if (row.status === "archived") return;
                    setQueueRows((prev) =>
                      prev.map((item) =>
                        item.id === row.id ? { ...item, status: "archived" } : item,
                      ),
                    );
                    setSelectedKeys((prev) => prev.filter((id) => id !== row.id));
                    staffToaster.add({ tone: "success", title: t.archivedToast(1) });
                  },
                },
              ]}
            />
          </div>
        ),
      },
    ],
    [langLabelByCode, locale, staffToaster, t],
  );

  function handleFiltersChange(next: FilterValues) {
    setFilters(next);
    setSelectedKeys([]);
  }

  function handleArchiveConfirm() {
    const archivableIds = new Set(
      filteredRows
        .filter((row) => visibleSelectedKeys.includes(row.id) && row.status !== "archived")
        .map((row) => row.id),
    );
    const count = archivableIds.size;
    if (count === 0) {
      setArchiveConfirmOpen(false);
      return;
    }
    setArchiveConfirmed(true);
    setQueueRows((prev) =>
      prev.map((row) => (archivableIds.has(row.id) ? { ...row, status: "archived" } : row)),
    );
    setSelectedKeys([]);
    setArchiveConfirmOpen(false);
    staffToaster.add({ tone: "success", title: t.archivedToast(count) });
  }

  function handleNewJobSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newJobTitle.trim();
    if (trimmed.length === 0) {
      setNewJobError(t.newJobRequiredError);
      return;
    }
    const nextId = `q-custom-${String(nextJobIdRef.current)}`;
    nextJobIdRef.current += 1;
    setQueueRows((prev) => [
      ...prev,
      {
        id: nextId,
        title: trimmed,
        language: "ko",
        status: "draft",
        wordCount: 850,
      },
    ]);
    handleNewJobOpenChange(false);
    staffToaster.add({ tone: "success", title: t.newJobCreatedToast(trimmed) });
  }

  // Section 2: Glossary & Settings state
  const [termPhrase, setTermPhrase] = useState("Sanctification");
  const [targetLang, setTargetLang] = useState("ko");
  const [assignedReviewer, setAssignedReviewer] = useState<string | null>("minji");
  const [customReviewers, setCustomReviewers] = useState<readonly ComboboxOption[]>([]);
  const createdReviewerLabelsRef = useRef(new Map<string, string>());
  const [reviewerInput, setReviewerInput] = useState<string>(() =>
    findOptionLabel("minji", CONSOLE_COPY[initialLocale].reviewerOptions),
  );
  const [glossaryFiles, setGlossaryFiles] = useState<readonly FileUploadEntry[]>([]);
  const nextUploadIdRef = useRef(1);
  const [autoPublish, setAutoPublish] = useState(true);
  const [strictGuard, setStrictGuard] = useState(false);
  const [settingsSubmitted, setSettingsSubmitted] = useState(false);
  const [purgeOpen, setPurgeOpen] = useState(false);
  const purgeButtonRef = useRef<HTMLButtonElement | null>(null);

  const reviewerOptions = useMemo<readonly ComboboxOption[]>(
    () => [...t.reviewerOptions, ...customReviewers],
    [customReviewers, t.reviewerOptions],
  );

  const termError = settingsSubmitted && termPhrase.trim().length === 0 ? t.termError : undefined;

  const handleToggleLocale = useCallback(() => {
    const nextLocale: GiwaLocale = locale === "en" ? "ko" : "en";
    const nextMergedOptions = [...CONSOLE_COPY[nextLocale].reviewerOptions, ...customReviewers];
    setLocale(nextLocale);
    if (assignedReviewer) {
      setReviewerInput(findOptionLabel(assignedReviewer, nextMergedOptions));
    }
    if (newJobError) {
      setNewJobError(CONSOLE_COPY[nextLocale].newJobRequiredError);
    }
  }, [assignedReviewer, customReviewers, locale, newJobError]);

  function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsSubmitted(true);
    if (termPhrase.trim().length === 0) return;
    staffToaster.add({ tone: "success", title: t.savedToast });
  }

  function handleResetSettings() {
    setTermPhrase("Sanctification");
    setTargetLang("ko");
    setAssignedReviewer("minji");
    setReviewerInput(findOptionLabel("minji", reviewerOptions));
    setAutoPublish(true);
    setStrictGuard(false);
    setSettingsSubmitted(false);
  }

  // Section 3: Onboarding & Runtime States
  const [stepIndex, setStepIndex] = useState(0);
  const [onboardingDone, setOnboardingDone] = useState(false);
  const [tipOpen, setTipOpen] = useState(false);
  const tipButtonRef = useRef<HTMLButtonElement | null>(null);
  const [runtimeMode, setRuntimeMode] = useState<RuntimeStateMode>("ready");

  function stepStatus(index: number): StepsStatus {
    if (onboardingDone || index < stepIndex) return "done";
    if (index === stepIndex) return "current";
    return "pending";
  }

  const paletteCommands: readonly CommandPaletteItem[] = useMemo(
    () => [
      {
        id: "go-queue",
        label: t.cmdQueue,
        group: t.cmdGroupNav,
        keywords: ["queue", "대기열"],
        onSelect: () => setSection("queue"),
      },
      {
        id: "go-settings",
        label: t.cmdSettings,
        group: t.cmdGroupNav,
        keywords: ["settings", "glossary", "용어집", "설정"],
        onSelect: () => setSection("settings"),
      },
      {
        id: "go-onboarding",
        label: t.cmdOnboarding,
        group: t.cmdGroupNav,
        keywords: ["onboarding", "states", "온보딩", "상태"],
        onSelect: () => setSection("onboarding"),
      },
      {
        id: "new-job",
        label: t.cmdNewJob,
        group: t.cmdGroupActions,
        shortcut: ["N"],
        keywords: ["job", "create", "작업", "추가"],
        onSelect: () => {
          setSection("queue");
          setNewJobOpen(true);
        },
      },
      {
        id: "toggle-locale",
        label: t.cmdToggleLocale,
        group: t.cmdGroupActions,
        keywords: ["locale", "language", "korean", "english", "언어"],
        onSelect: handleToggleLocale,
      },
      {
        id: "toggle-theme",
        label: t.cmdToggleTheme,
        group: t.cmdGroupActions,
        keywords: ["theme", "dark", "light", "테마"],
        onSelect: () => setAppearance((prev) => (prev === "light" ? "dark" : "light")),
      },
    ],
    [t, handleToggleLocale],
  );

  const headerStatus: GiwaStatus =
    runtimeMode === "error"
      ? "blocked"
      : runtimeMode === "loading"
        ? "staging"
        : runtimeMode === "empty"
          ? "draft"
          : "live";

  return (
    <GiwaProvider locale={locale} appearance={appearance}>
      <AppShell
        brand={t.brand}
        headerActions={
          <div className="staff-console-toolbar">
            <StatusBadge status={headerStatus} />
            <Button onClick={() => setPaletteOpen(true)}>{t.commandTrigger}</Button>
            <Button onClick={handleToggleLocale}>{t.localeToggle}</Button>
            <IconButton
              aria-label={appearance === "light" ? t.themeToDark : t.themeToLight}
              icon={<AppearanceGlyph appearance={appearance} />}
              variant="ghost"
              onClick={() => setAppearance((prev) => (prev === "light" ? "dark" : "light"))}
            />
          </div>
        }
        sidebar={
          <Nav
            aria-label={t.navLabel}
            groups={[
              {
                id: "workspaces",
                label: t.navGroupLabel,
                items: (["queue", "settings", "onboarding"] as const).map((key) => ({
                  id: key,
                  label: t.sections[key],
                  href: `#${key}`,
                  current: section === key,
                  onSelect: () => setSection(key),
                })),
              },
            ]}
          />
        }
      >
        <div className="staff-console-main">
          {section === "queue" ? (
            <>
              <PageHeader
                headingLevel="h1"
                title={t.queueHeaderTitle}
                description={t.queueHeaderDesc}
                actions={
                  <div className="staff-console-toolbar">
                    <Button
                      ref={newJobButtonRef}
                      variant="primary"
                      onClick={() => setNewJobOpen(true)}
                    >
                      {t.newJobButton}
                    </Button>
                    <IconButton
                      ref={refreshQueueButtonRef}
                      aria-label={t.refreshQueue}
                      icon={<RefreshGlyph />}
                      variant="secondary"
                      onClick={() => staffToaster.add({ tone: "info", title: t.queueRefreshed })}
                    />
                  </div>
                }
              />

              {!bannerDismissed ? (
                <Banner
                  tone="info"
                  title={t.bannerTitle}
                  description={t.bannerDesc}
                  dismissible
                  onDismiss={() => setBannerDismissed(true)}
                  action={
                    <Button onClick={() => setSection("onboarding")}>{t.bannerAction}</Button>
                  }
                />
              ) : null}

              <FilterBar
                facets={facets}
                value={filters}
                onValueChange={handleFiltersChange}
                filteredCount={filteredRows.length}
                totalCount={queueRows.length}
                onClearAll={() => handleFiltersChange({})}
              />

              <DataTable
                caption={t.queueTableCaption}
                rows={filteredRows}
                getRowKey={(row) => row.id}
                getRowLabel={(row) => row.title}
                columns={queueColumns}
                searchable
                selectable
                selectedKeys={visibleSelectedKeys}
                onSelectedKeysChange={setSelectedKeys}
                pageSize={4}
                bulkActions={(keys) => {
                  const hasArchivable = filteredRows.some(
                    (row) => keys.includes(row.id) && row.status !== "archived",
                  );
                  return hasArchivable ? (
                    <Button
                      ref={archiveTriggerRef}
                      variant="critical"
                      onClick={() => {
                        setArchiveConfirmed(false);
                        setArchiveConfirmOpen(true);
                      }}
                    >
                      {t.archiveSelected}
                    </Button>
                  ) : null;
                }}
                emptyState={
                  hasActiveFilters ? (
                    <EmptyState
                      titleAs="h2"
                      title={t.emptyQueueTitle}
                      description={t.emptyQueueDesc}
                      action={
                        <Button onClick={() => handleFiltersChange({})}>{t.emptyQueueReset}</Button>
                      }
                    />
                  ) : (
                    <EmptyState
                      titleAs="h2"
                      title={t.emptyQueueTitle}
                      description={t.emptySearchDesc}
                    />
                  )
                }
              />

              <ConfirmDialog
                open={archiveConfirmOpen}
                onOpenChange={setArchiveConfirmOpen}
                title={t.archiveDialogTitle}
                description={t.archiveDialogDesc}
                confirmLabel={t.archiveConfirm}
                confirmTone="critical"
                restoreFocusRef={archiveConfirmed ? refreshQueueButtonRef : archiveTriggerRef}
                onConfirm={handleArchiveConfirm}
              />

              <FormDialog
                ref={newJobDialogRef}
                open={newJobOpen}
                onOpenChange={handleNewJobOpenChange}
                restoreFocusRef={newJobButtonRef}
                title={t.newJobDialogTitle}
                description={t.newJobDialogDesc}
                submitLabel={t.newJobSubmit}
                errorSummary={newJobError}
                onSubmit={handleNewJobSubmit}
              >
                <FormField
                  label={t.newJobTitleLabel}
                  error={newJobError}
                  autoError
                  id="console-new-job-title"
                >
                  <TextInput
                    name="serviceTitle"
                    value={newJobTitle}
                    onValueChange={(nextValue) => {
                      setNewJobTitle(nextValue);
                      if (newJobError && nextValue.trim().length > 0) {
                        setNewJobError(undefined);
                      }
                    }}
                    required
                  />
                </FormField>
              </FormDialog>

              <ResponsiveSheet
                open={inspectOpen && inspectedRow !== null}
                onOpenChange={setInspectOpen}
                restoreFocusRef={inspectRestoreRef}
                title={inspectedRow?.title ?? t.inspectAction}
                description={t.inspectSheetDesc}
                footer={
                  <Button variant="primary" onClick={() => setInspectOpen(false)}>
                    {t.inspectCloseBtn}
                  </Button>
                }
              >
                {inspectedRow ? (
                  <Stack gap="condensed">
                    <Text textRole="body">{`${t.colLang}: ${inspectedLangLabel}`}</Text>
                    <div>
                      <StatusBadge status={inspectedRow.status} />
                    </div>
                    <Text textRole="body">
                      {`${t.colWords}: ${inspectedRow.wordCount.toLocaleString(locale === "ko" ? "ko-KR" : "en-US")}`}
                    </Text>
                  </Stack>
                ) : null}
              </ResponsiveSheet>
            </>
          ) : null}

          {section === "settings" ? (
            <>
              <PageHeader
                headingLevel="h1"
                title={t.settingsHeaderTitle}
                description={t.settingsHeaderDesc}
              />

              <Form onSubmit={handleSaveSettings}>
                <Stack gap="normal">
                  {termError ? (
                    <Banner
                      tone="critical"
                      title={t.validationTitle}
                      description={t.validationBody}
                    />
                  ) : null}

                  <FormSection legend={t.termLegend} description={t.termLegendDesc}>
                    <FormField label={t.termLabel} error={termError} id="console-term-phrase">
                      <TextInput value={termPhrase} onValueChange={setTermPhrase} />
                    </FormField>

                    <FormField label={t.targetLangLabel} id="console-target-lang">
                      <Select
                        value={targetLang}
                        onValueChange={setTargetLang}
                        options={[
                          { value: "ko", label: "Korean (한국어)" },
                          { value: "en", label: "English" },
                          { value: "es", label: "Spanish (Español)" },
                        ]}
                      />
                    </FormField>

                    <Combobox
                      label={t.reviewerLabel}
                      options={reviewerOptions}
                      value={assignedReviewer}
                      inputValue={reviewerInput}
                      onInputValueChange={setReviewerInput}
                      onValueChange={(nextValue) => {
                        setAssignedReviewer(nextValue);
                        const resolvedLabel = nextValue
                          ? (reviewerOptions.find((opt) => opt.value === nextValue)?.label ??
                            createdReviewerLabelsRef.current.get(nextValue) ??
                            nextValue)
                          : "";
                        setReviewerInput(resolvedLabel);
                      }}
                      allowCreate
                      onCreate={(name) => {
                        const cleanName = name.trim();
                        const createdId = `custom-${cleanName.toLowerCase().replace(/\s+/g, "-")}`;
                        createdReviewerLabelsRef.current.set(createdId, cleanName);
                        setCustomReviewers((prev) =>
                          prev.some((entry) => entry.value === createdId)
                            ? prev
                            : [...prev, { value: createdId, label: cleanName }],
                        );
                        setReviewerInput(cleanName);
                        return createdId;
                      }}
                    />
                  </FormSection>

                  <FormSection legend={t.automationLegend} description={t.automationDesc}>
                    <Stack gap="condensed">
                      <Switch checked={autoPublish} onCheckedChange={setAutoPublish}>
                        {t.autoPublishLabel}
                      </Switch>
                      <Switch checked={strictGuard} onCheckedChange={setStrictGuard}>
                        {t.strictGuardLabel}
                      </Switch>
                    </Stack>
                  </FormSection>

                  <FormActions
                    align="between"
                    secondary={<Button onClick={handleResetSettings}>{t.resetForm}</Button>}
                    primary={
                      <Button type="submit" variant="primary">
                        {t.saveSettings}
                      </Button>
                    }
                  />
                </Stack>
              </Form>

              <Card>
                <FileUpload
                  label={t.uploadLabel}
                  description={t.uploadDesc}
                  accept=".txt,.csv,text/plain,text/csv"
                  maxFiles={3}
                  maxSize={4096}
                  files={glossaryFiles}
                  onFilesAdded={(accepted) => {
                    setGlossaryFiles((prev) => [
                      ...prev,
                      ...accepted.map((file) => {
                        const id = `upload-${String(nextUploadIdRef.current)}`;
                        nextUploadIdRef.current += 1;
                        return { id, file, status: "ready" as const };
                      }),
                    ]);
                  }}
                  onRemove={(id) => {
                    setGlossaryFiles((prev) => prev.filter((item) => item.id !== id));
                  }}
                />
              </Card>

              <Card title={t.faqHeading}>
                <Accordion items={t.faqItems} type="single" collapsible />
              </Card>

              <Card title={t.dangerTitle}>
                <Stack gap="normal">
                  <Text textRole="body">{t.dangerDesc}</Text>
                  <Button
                    ref={purgeButtonRef}
                    variant="critical"
                    onClick={() => setPurgeOpen(true)}
                  >
                    {t.dangerTrigger}
                  </Button>
                </Stack>
              </Card>

              <ConfirmDialog
                open={purgeOpen}
                onOpenChange={setPurgeOpen}
                title={t.purgeTitle}
                description={t.purgeDesc}
                confirmLabel={t.purgeConfirm}
                confirmTone="critical"
                restoreFocusRef={purgeButtonRef}
                onConfirm={() => {
                  setPurgeOpen(false);
                  staffToaster.add({ tone: "info", title: t.purgedToast });
                }}
              />
            </>
          ) : null}

          {section === "onboarding" ? (
            <>
              <PageHeader
                headingLevel="h1"
                title={t.onboardingHeaderTitle}
                description={t.onboardingHeaderDesc}
              />

              <Stack gap="normal">
                <Steps
                  variant="progress"
                  steps={t.steps.map((label, idx) => ({
                    id: String(idx),
                    label,
                    status: stepStatus(idx),
                  }))}
                />

                <div className="staff-console-toolbar">
                  <Button ref={tipButtonRef} onClick={() => setTipOpen(true)}>
                    {t.tipButton}
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => {
                      if (stepIndex < t.steps.length - 1) {
                        setStepIndex((prev) => prev + 1);
                      } else {
                        setOnboardingDone(true);
                      }
                    }}
                  >
                    {stepIndex === t.steps.length - 1 ? t.stepFinish : t.stepNext}
                  </Button>
                </div>

                {onboardingDone ? <Text textRole="body">{t.onboardingDone}</Text> : null}

                <Coachmark
                  open={tipOpen}
                  onOpenChange={(open) => setTipOpen(open)}
                  targetRef={tipButtonRef}
                  restoreFocusRef={tipButtonRef}
                  title={t.tipTitle}
                  description={t.tipDesc}
                  closeLabel={t.tipClose}
                />

                <div className="staff-console-cards">
                  <Text textRole="title" as="h2">
                    {t.stateHeading}
                  </Text>
                  <div className="staff-console-toolbar">
                    {(
                      [
                        ["ready", t.modeReady],
                        ["loading", t.modeLoading],
                        ["error", t.modeError],
                        ["empty", t.modeEmpty],
                      ] as const
                    ).map(([mode, label]) => (
                      <Button
                        key={mode}
                        aria-pressed={runtimeMode === mode}
                        onClick={() => setRuntimeMode(mode)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>

                  {runtimeMode === "ready" ? (
                    <Banner tone="success" title={t.modeReady} description={t.readyBody} />
                  ) : null}

                  {runtimeMode === "loading" ? (
                    <LoadingState variant="skeleton" lines={3} aria-label={t.loadingAria} />
                  ) : null}

                  {runtimeMode === "error" ? (
                    <ErrorState
                      title={t.errorTitle}
                      description={t.errorBody}
                      errorCode="E_RELAY_TIMEOUT"
                      retryLabel={t.retryAction}
                      onRetry={() => {
                        setRuntimeMode("ready");
                        staffToaster.add({ tone: "info", title: t.retriedToast });
                      }}
                    />
                  ) : null}

                  {runtimeMode === "empty" ? (
                    <EmptyState
                      titleAs="h3"
                      title={t.noRelayTitle}
                      description={t.noRelayDesc}
                      action={
                        <Button onClick={() => setRuntimeMode("ready")}>{t.restoreRelay}</Button>
                      }
                    />
                  ) : null}
                </div>
              </Stack>
            </>
          ) : null}
        </div>
        <CommandPalette
          open={paletteOpen}
          onOpenChange={(nextOpen) => setPaletteOpen(nextOpen)}
          commands={paletteCommands}
        />
        <Toaster toaster={staffToaster} />
      </AppShell>
    </GiwaProvider>
  );
}
