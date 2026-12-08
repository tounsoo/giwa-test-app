import { useId, useRef, useState } from "react";
import {
  ConfirmDialog,
  EmptyState,
  GiwaProvider,
  IconButton,
  Text,
  Toaster,
  createGiwaToaster,
} from "@tounsoo/giwa";
import type { GiwaLocale } from "@tounsoo/giwa";
import { Card, Stack } from "@tounsoo/todae";

type DraftId = "draft-a" | "draft-b";

interface Task3Copy {
  readonly heading: string;
  readonly draftNames: Readonly<Record<DraftId, string>>;
  readonly deleteButtonLabel: (name: string) => string;
  readonly confirmTitle: string;
  readonly confirmDescription: (name: string) => string;
  readonly confirmDelete: string;
  readonly cancel: string;
  readonly deletedAnnouncement: string;
  readonly emptyTitle: string;
  readonly emptyDescription: string;
}

const INITIAL_DRAFT_IDS: readonly DraftId[] = ["draft-a", "draft-b"];

const COPY: Readonly<Record<GiwaLocale, Task3Copy>> = {
  en: {
    heading: "Release Drafts",
    draftNames: {
      "draft-a": "Release Draft A",
      "draft-b": "Release Draft B",
    },
    deleteButtonLabel: (name) => `Delete ${name}`,
    confirmTitle: "Delete this draft?",
    confirmDescription: (name) =>
      `${name} will be permanently removed from release drafts.`,
    confirmDelete: "Delete",
    cancel: "Cancel",
    deletedAnnouncement: "Item deleted",
    emptyTitle: "No release drafts",
    emptyDescription: "All release drafts have been deleted.",
  },
  ko: {
    heading: "배포 초안",
    draftNames: {
      "draft-a": "배포 초안 A",
      "draft-b": "배포 초안 B",
    },
    deleteButtonLabel: (name) => `${name} 삭제`,
    confirmTitle: "이 초안을 삭제할까요?",
    confirmDescription: (name) =>
      `${name} 항목이 배포 초안 목록에서 영구적으로 삭제됩니다.`,
    confirmDelete: "삭제",
    cancel: "취소",
    deletedAnnouncement: "항목이 삭제되었습니다",
    emptyTitle: "배포 초안이 없습니다",
    emptyDescription: "모든 배포 초안이 삭제되었습니다.",
  },
};

function DeleteIcon() {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M2.5 4h11" />
      <path d="M6 4V2.5a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5V4" />
      <path d="M4 4l.75 9a1 1 0 0 0 1 .9h4.5a1 1 0 0 0 1-.9L12 4" />
      <path d="M6.5 6.5v4.5M9.5 6.5v4.5" />
    </svg>
  );
}

export interface Task3ConfirmDeleteProps {
  readonly locale?: GiwaLocale;
}

interface DialogState {
  readonly open: boolean;
  readonly draftId: DraftId | null;
}

export function Task3ConfirmDelete({
  locale = "en",
}: Task3ConfirmDeleteProps) {
  const copy = COPY[locale];
  const headingId = useId();
  const [toaster] = useState(() => createGiwaToaster());
  const [draftIds, setDraftIds] = useState<readonly DraftId[]>(INITIAL_DRAFT_IDS);
  const [dialogState, setDialogState] = useState<DialogState>({
    open: false,
    draftId: null,
  });
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  const activeDraftName =
    dialogState.draftId !== null ? copy.draftNames[dialogState.draftId] : null;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setDialogState((prev) => ({ open: false, draftId: prev.draftId }));
    }
  };

  const handleConfirmDelete = () => {
    const targetId = dialogState.draftId;
    if (targetId === null) {
      return;
    }

    restoreFocusRef.current = null;
    setDraftIds((prev) => prev.filter((id) => id !== targetId));
    setDialogState((prev) => ({ open: false, draftId: prev.draftId }));
    toaster.add({
      tone: "success",
      title: copy.deletedAnnouncement,
    });
  };

  return (
    <GiwaProvider locale={locale}>
      <Stack.Root
        as="section"
        direction="column"
        gap="normal"
        aria-labelledby={headingId}
      >
        <Text id={headingId} as="h1" textRole="headline">
          {copy.heading}
        </Text>

        {draftIds.length > 0 ? (
          <Stack.Root
            as="ul"
            direction="column"
            gap="condensed"
            aria-labelledby={headingId}
          >
            {draftIds.map((draftId) => {
              const draftName = copy.draftNames[draftId];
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
                        <Text as="span" weight="medium">
                          {draftName}
                        </Text>
                        <IconButton
                          type="button"
                          variant="ghost"
                          aria-label={copy.deleteButtonLabel(draftName)}
                          icon={<DeleteIcon />}
                          onClick={(event) => {
                            restoreFocusRef.current = event.currentTarget;
                            setDialogState({ open: true, draftId });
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
            titleAs="h2"
            title={copy.emptyTitle}
            description={copy.emptyDescription}
          />
        )}
      </Stack.Root>

      <ConfirmDialog
        open={dialogState.open}
        onOpenChange={handleOpenChange}
        title={copy.confirmTitle}
        description={
          activeDraftName !== null ? copy.confirmDescription(activeDraftName) : ""
        }
        confirmLabel={copy.confirmDelete}
        cancelLabel={copy.cancel}
        confirmTone="critical"
        restoreFocusRef={restoreFocusRef}
        onConfirm={handleConfirmDelete}
      />

      <Toaster toaster={toaster} />
    </GiwaProvider>
  );
}
