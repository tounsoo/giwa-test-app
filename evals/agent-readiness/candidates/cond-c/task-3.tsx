import { useRef, useState, type MouseEvent } from "react";
import {
  ConfirmDialog,
  EmptyState,
  GiwaProvider,
  IconButton,
  PageHeader,
  Text,
  Toaster,
  createGiwaToaster,
  type GiwaLocale,
} from "@tounsoo/giwa";
import { Card, Stack } from "@tounsoo/todae";

type DraftId = "a" | "b";

interface LocaleCopy {
  readonly heading: string;
  readonly listLabel: string;
  readonly draftLabels: Readonly<Record<DraftId, string>>;
  readonly deleteAriaLabel: (name: string) => string;
  readonly confirmTitle: string;
  readonly confirmDescription: (name: string) => string;
  readonly confirmFallbackDescription: string;
  readonly confirmDelete: string;
  readonly cancel: string;
  readonly itemDeleted: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
}

const COPY: Readonly<Record<GiwaLocale, LocaleCopy>> = {
  en: {
    heading: "Release Drafts",
    listLabel: "Release Drafts",
    draftLabels: {
      a: "Release Draft A",
      b: "Release Draft B",
    },
    deleteAriaLabel: (name) => `Delete ${name}`,
    confirmTitle: "Delete this draft?",
    confirmDescription: (name) =>
      `Are you sure you want to delete ${name}? This action cannot be undone.`,
    confirmFallbackDescription: "This action cannot be undone.",
    confirmDelete: "Delete",
    cancel: "Cancel",
    itemDeleted: "Item deleted",
    emptyTitle: "No release drafts",
    emptyDescription: "All release drafts have been deleted.",
  },
  ko: {
    heading: "배포 초안",
    listLabel: "배포 초안",
    draftLabels: {
      a: "배포 초안 A",
      b: "배포 초안 B",
    },
    deleteAriaLabel: (name) => `${name} 삭제`,
    confirmTitle: "이 초안을 삭제할까요?",
    confirmDescription: (name) =>
      `${name} 항목을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`,
    confirmFallbackDescription: "이 작업은 되돌릴 수 없습니다.",
    confirmDelete: "삭제",
    cancel: "취소",
    itemDeleted: "항목이 삭제되었습니다",
    emptyTitle: "배포 초안이 없습니다",
    emptyDescription: "모든 배포 초안이 삭제되었습니다.",
  },
};

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M3.5 4.5h9M6.25 4.5V3.25c0-.41.34-.75.75-.75h2c.41 0 .75.34.75.75V4.5m-4.5 0l.5 8c.02.41.36.75.77.75h2.96c.41 0 .75-.34.77-.75l.5-8"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface Task3ConfirmDeleteProps {
  readonly locale?: GiwaLocale;
}

export function Task3ConfirmDelete({ locale = "en" }: Task3ConfirmDeleteProps) {
  const [toaster] = useState(() => createGiwaToaster());
  const [draftIds, setDraftIds] = useState<readonly DraftId[]>(["a", "b"]);
  const [pendingDraftId, setPendingDraftId] = useState<DraftId | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const triggerRefs = useRef<Map<DraftId, HTMLButtonElement | null>>(new Map());
  const restoreFocusRef = useRef<HTMLButtonElement | null>(null);

  const copy = COPY[locale];
  const pendingDraftLabel =
    pendingDraftId === null ? null : copy.draftLabels[pendingDraftId];

  const handleRequestDelete = (
    draftId: DraftId,
    event: MouseEvent<HTMLButtonElement>,
  ) => {
    restoreFocusRef.current =
      triggerRefs.current.get(draftId) ?? event.currentTarget;
    setPendingDraftId(draftId);
    setDialogOpen(true);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    setDialogOpen(nextOpen);
    if (!nextOpen) {
      setPendingDraftId(null);
    }
  };

  const handleConfirmDelete = () => {
    if (pendingDraftId === null) {
      return;
    }
    const targetId = pendingDraftId;
    setDraftIds((current) => current.filter((id) => id !== targetId));
    setDialogOpen(false);
    setPendingDraftId(null);
    toaster.add({
      tone: "success",
      title: copy.itemDeleted,
    });
  };

  return (
    <GiwaProvider locale={locale}>
      <main>
        <Stack.Root gap="spacious">
          <PageHeader headingLevel="h1" title={copy.heading} />
          {draftIds.length > 0 ? (
            <Stack.Root as="ul" aria-label={copy.listLabel} gap="normal">
              {draftIds.map((draftId) => {
                const draftLabel = copy.draftLabels[draftId];
                return (
                  <li key={draftId}>
                    <Card.Root>
                      <Card.Body>
                        <Stack.Root
                          direction="row"
                          align="center"
                          justify="between"
                          gap="normal"
                        >
                          <Text textRole="body" as="span">
                            {draftLabel}
                          </Text>
                          <IconButton
                            ref={(node) => {
                              if (node) {
                                triggerRefs.current.set(draftId, node);
                              } else {
                                triggerRefs.current.delete(draftId);
                              }
                            }}
                            aria-label={copy.deleteAriaLabel(draftLabel)}
                            variant="critical"
                            icon={<TrashIcon />}
                            onClick={(event) => {
                              handleRequestDelete(draftId, event);
                            }}
                          />
                        </Stack.Root>
                      </Card.Body>
                    </Card.Root>
                  </li>
                );
              })}
            </Stack.Root>
          ) : (
            <EmptyState
              title={copy.emptyTitle}
              description={copy.emptyDescription}
              titleAs="h2"
            />
          )}
        </Stack.Root>
      </main>
      <ConfirmDialog
        open={dialogOpen}
        onOpenChange={handleOpenChange}
        restoreFocusRef={restoreFocusRef}
        title={copy.confirmTitle}
        description={
          pendingDraftLabel === null
            ? copy.confirmFallbackDescription
            : copy.confirmDescription(pendingDraftLabel)
        }
        confirmTone="critical"
        confirmLabel={copy.confirmDelete}
        cancelLabel={copy.cancel}
        onConfirm={handleConfirmDelete}
      />
      <Toaster toaster={toaster} />
    </GiwaProvider>
  );
}
