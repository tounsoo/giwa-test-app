import {
  Alert,
  Button,
  Card,
  Coachmark,
  Field,
  Form,
  Nav,
  Skeleton,
  Stack,
  Steps,
  Switch,
  type Appearance,
  type StepsStatus,
} from "@tounsoo/todae";
import {
  AppShell,
  ConfirmDialog,
  createGiwaToaster,
  DataTable,
  EmptyState,
  FilterBar,
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  IconButton,
  PageHeader,
  StatusBadge,
  Text,
  Toaster,
  type DataTableColumn,
  type FilterFacet,
  type FilterValues,
  type GiwaLocale,
} from "@tounsoo/giwa";
import { useMemo, useRef, useState, type FormEvent } from "react";
import { CONSOLE_COPY, INITIAL_QUEUE, type QueueRow } from "../data/consoleData";

type ConsoleSection = "queue" | "settings" | "onboarding";
type RuntimeStateMode = "ready" | "loading" | "error" | "empty";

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

  const t = CONSOLE_COPY[locale];

  // Section 1: Queue state
  const [queueRows, setQueueRows] = useState<readonly QueueRow[]>(INITIAL_QUEUE);
  const [filters, setFilters] = useState<FilterValues>({});
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false);
  const [archiveConfirmed, setArchiveConfirmed] = useState(false);
  const archiveTriggerRef = useRef<HTMLButtonElement | null>(null);
  const refreshQueueButtonRef = useRef<HTMLButtonElement | null>(null);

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
        sortValue: (row) => row.language,
        cell: (row) => row.language.toUpperCase(),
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
    ],
    [locale, t.colLang, t.colStatus, t.colTitle, t.colWords],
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

  // Section 2: Glossary & Settings state
  const [termPhrase, setTermPhrase] = useState("Sanctification");
  const [targetLang, setTargetLang] = useState("ko");
  const [autoPublish, setAutoPublish] = useState(true);
  const [strictGuard, setStrictGuard] = useState(false);
  const [settingsSubmitted, setSettingsSubmitted] = useState(false);
  const [purgeOpen, setPurgeOpen] = useState(false);
  const purgeButtonRef = useRef<HTMLButtonElement | null>(null);

  const termError = settingsSubmitted && termPhrase.trim().length === 0 ? t.termError : undefined;

  function handleSaveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSettingsSubmitted(true);
    if (termPhrase.trim().length === 0) return;
    staffToaster.add({ tone: "success", title: t.savedToast });
  }

  function handleResetSettings() {
    setTermPhrase("Sanctification");
    setTargetLang("ko");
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

  return (
    <GiwaProvider locale={locale} appearance={appearance}>
      <AppShell
        brand={t.brand}
        headerActions={
          <div className="staff-console-toolbar">
            <StatusBadge status={runtimeMode === "error" ? "blocked" : "live"} />
            <Button.Root
              type="button"
              variant="secondary"
              onClick={() => setLocale((prev) => (prev === "en" ? "ko" : "en"))}
            >
              {t.localeToggle}
            </Button.Root>
            <IconButton
              aria-label={appearance === "light" ? t.themeToDark : t.themeToLight}
              icon={<AppearanceGlyph appearance={appearance} />}
              variant="ghost"
              onClick={() => setAppearance((prev) => (prev === "light" ? "dark" : "light"))}
            />
          </div>
        }
        sidebar={
          <Nav.Root aria-label={t.navLabel}>
            <Nav.Group label={t.navGroupLabel}>
              {(["queue", "settings", "onboarding"] as const).map((key) => (
                <Nav.Item key={key}>
                  <Nav.Link
                    href={`#${key}`}
                    aria-current={section === key ? "page" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      setSection(key);
                    }}
                  >
                    {t.sections[key]}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav.Group>
          </Nav.Root>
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
                  <IconButton
                    ref={refreshQueueButtonRef}
                    aria-label={t.refreshQueue}
                    icon={<RefreshGlyph />}
                    variant="secondary"
                    onClick={() => staffToaster.add({ tone: "info", title: t.queueRefreshed })}
                  />
                }
              />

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
                    <Button.Root
                      ref={archiveTriggerRef}
                      type="button"
                      variant="critical"
                      onClick={() => {
                        setArchiveConfirmed(false);
                        setArchiveConfirmOpen(true);
                      }}
                    >
                      {t.archiveSelected}
                    </Button.Root>
                  ) : null;
                }}
                emptyState={
                  hasActiveFilters ? (
                    <EmptyState
                      titleAs="h2"
                      title={t.emptyQueueTitle}
                      description={t.emptyQueueDesc}
                      action={
                        <Button.Root
                          type="button"
                          variant="secondary"
                          onClick={() => handleFiltersChange({})}
                        >
                          {t.emptyQueueReset}
                        </Button.Root>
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
            </>
          ) : null}

          {section === "settings" ? (
            <>
              <PageHeader
                headingLevel="h1"
                title={t.settingsHeaderTitle}
                description={t.settingsHeaderDesc}
              />

              <Form.Root onSubmit={handleSaveSettings}>
                <Stack.Root gap="normal">
                  {termError ? (
                    <Alert.Root tone="critical">
                      <Alert.Title>{t.validationTitle}</Alert.Title>
                      <Alert.Description>{t.validationBody}</Alert.Description>
                    </Alert.Root>
                  ) : null}

                  <FormSection legend={t.termLegend} description={t.termLegendDesc}>
                    <FormField label={t.termLabel} error={termError} id="console-term-phrase">
                      <Field.TextInput value={termPhrase} onValueChange={setTermPhrase} />
                    </FormField>

                    <FormField label={t.targetLangLabel} id="console-target-lang">
                      <Field.Select value={targetLang} onValueChange={setTargetLang}>
                        <option value="ko">Korean (한국어)</option>
                        <option value="en">English</option>
                        <option value="es">Spanish (Español)</option>
                      </Field.Select>
                    </FormField>
                  </FormSection>

                  <FormSection legend={t.automationLegend} description={t.automationDesc}>
                    <Stack.Root gap="condensed">
                      <Switch.Root checked={autoPublish} onCheckedChange={setAutoPublish}>
                        {t.autoPublishLabel}
                      </Switch.Root>
                      <Switch.Root checked={strictGuard} onCheckedChange={setStrictGuard}>
                        {t.strictGuardLabel}
                      </Switch.Root>
                    </Stack.Root>
                  </FormSection>

                  <FormActions
                    align="between"
                    secondary={
                      <Button.Root type="button" variant="secondary" onClick={handleResetSettings}>
                        {t.resetForm}
                      </Button.Root>
                    }
                    primary={
                      <Button.Root type="submit" variant="primary">
                        {t.saveSettings}
                      </Button.Root>
                    }
                  />
                </Stack.Root>
              </Form.Root>

              <Card.Root>
                <Card.Header>
                  <Text textRole="title" as="h2">
                    {t.dangerTitle}
                  </Text>
                </Card.Header>
                <Card.Body>
                  <Stack.Root gap="normal">
                    <Text textRole="body">{t.dangerDesc}</Text>
                    <Button.Root
                      ref={purgeButtonRef}
                      type="button"
                      variant="critical"
                      onClick={() => setPurgeOpen(true)}
                    >
                      {t.dangerTrigger}
                    </Button.Root>
                  </Stack.Root>
                </Card.Body>
              </Card.Root>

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

              <Stack.Root gap="normal">
                <Steps.Root variant="progress">
                  {t.steps.map((label, idx) => (
                    <Steps.Item key={label} status={stepStatus(idx)}>
                      {label}
                    </Steps.Item>
                  ))}
                </Steps.Root>

                <div className="staff-console-toolbar">
                  <Button.Root
                    ref={tipButtonRef}
                    type="button"
                    variant="secondary"
                    onClick={() => setTipOpen(true)}
                  >
                    {t.tipButton}
                  </Button.Root>
                  <Button.Root
                    type="button"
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
                  </Button.Root>
                </div>

                {onboardingDone ? <Text textRole="body">{t.onboardingDone}</Text> : null}

                <Coachmark.Root
                  open={tipOpen}
                  hidden={!tipOpen || undefined}
                  onOpenChange={(open) => setTipOpen(open)}
                  targetRef={tipButtonRef}
                  restoreFocusRef={tipButtonRef}
                  aria-label={t.tipTitle}
                >
                  <Coachmark.Title>{t.tipTitle}</Coachmark.Title>
                  <Coachmark.Description>{t.tipDesc}</Coachmark.Description>
                  <Coachmark.Footer>
                    <Coachmark.Close>{t.tipClose}</Coachmark.Close>
                  </Coachmark.Footer>
                </Coachmark.Root>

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
                      <Button.Root
                        key={mode}
                        type="button"
                        variant="secondary"
                        aria-pressed={runtimeMode === mode}
                        onClick={() => setRuntimeMode(mode)}
                      >
                        {label}
                      </Button.Root>
                    ))}
                  </div>

                  {runtimeMode === "ready" ? (
                    <Alert.Root tone="success">
                      <Alert.Title>{t.modeReady}</Alert.Title>
                      <Alert.Description>{t.readyBody}</Alert.Description>
                    </Alert.Root>
                  ) : null}

                  {runtimeMode === "loading" ? (
                    <Stack.Root
                      role="status"
                      aria-busy="true"
                      aria-label={t.loadingAria}
                      gap="condensed"
                    >
                      <Text textRole="caption" tone="muted">
                        {t.loadingBody}
                      </Text>
                      <Skeleton.Root variant="pulse" aria-hidden="true">
                        <span aria-hidden="true">Relay telemetry line</span>
                      </Skeleton.Root>
                    </Stack.Root>
                  ) : null}

                  {runtimeMode === "error" ? (
                    <Alert.Root tone="critical">
                      <Alert.Title>{t.errorTitle}</Alert.Title>
                      <Alert.Description>{t.errorBody}</Alert.Description>
                      <Alert.Actions>
                        <Button.Root
                          type="button"
                          variant="secondary"
                          onClick={() => {
                            setRuntimeMode("ready");
                            staffToaster.add({ tone: "info", title: t.retriedToast });
                          }}
                        >
                          {t.retryAction}
                        </Button.Root>
                      </Alert.Actions>
                    </Alert.Root>
                  ) : null}

                  {runtimeMode === "empty" ? (
                    <EmptyState
                      titleAs="h3"
                      title={t.noRelayTitle}
                      description={t.noRelayDesc}
                      action={
                        <Button.Root
                          type="button"
                          variant="secondary"
                          onClick={() => setRuntimeMode("ready")}
                        >
                          {t.restoreRelay}
                        </Button.Root>
                      }
                    />
                  ) : null}
                </div>
              </Stack.Root>
            </>
          ) : null}
        </div>
        <Toaster toaster={staffToaster} />
      </AppShell>
    </GiwaProvider>
  );
}
