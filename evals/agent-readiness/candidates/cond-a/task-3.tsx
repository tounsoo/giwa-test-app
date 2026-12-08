import { useId, useRef, useState } from 'react';
import {
  Button,
  Card,
  Dialog,
  EmptyState,
  Stack,
  StringsProvider,
  Text,
  ThemeProvider,
  Toast,
  createToaster,
} from '@tounsoo/todae';

export type Task3ConfirmDeleteProps = {
  locale?: 'en' | 'ko';
};

type DraftId = 'draft-a' | 'draft-b';

type LocaleCopy = {
  heading: string;
  drafts: Record<DraftId, string>;
  deleteAriaLabel: (name: string) => string;
  dialogTitle: string;
  dialogDescription: (name: string) => string;
  confirmDelete: string;
  cancel: string;
  itemDeleted: string;
  notificationsLabel: string;
  emptyTitle: string;
  emptyDescription: string;
  todaeStrings: {
    close: string;
    dismiss: string;
  };
};

const INITIAL_DRAFT_IDS: readonly DraftId[] = ['draft-a', 'draft-b'];

const COPY: Record<'en' | 'ko', LocaleCopy> = {
  en: {
    heading: 'Release Drafts',
    drafts: {
      'draft-a': 'Release Draft A',
      'draft-b': 'Release Draft B',
    },
    deleteAriaLabel: (name) => `Delete ${name}`,
    dialogTitle: 'Delete this draft?',
    dialogDescription: (name) =>
      `Are you sure you want to delete ${name}? This action cannot be undone.`,
    confirmDelete: 'Delete',
    cancel: 'Cancel',
    itemDeleted: 'Item deleted',
    notificationsLabel: 'Status notifications',
    emptyTitle: 'No release drafts',
    emptyDescription: 'All release drafts have been deleted.',
    todaeStrings: {
      close: 'Close',
      dismiss: 'Dismiss',
    },
  },
  ko: {
    heading: '배포 초안',
    drafts: {
      'draft-a': '배포 초안 A',
      'draft-b': '배포 초안 B',
    },
    deleteAriaLabel: (name) => `${name} 삭제`,
    dialogTitle: '이 초안을 삭제할까요?',
    dialogDescription: (name) =>
      `${name}를 삭제하면 이 작업은 되돌릴 수 없습니다.`,
    confirmDelete: '삭제',
    cancel: '취소',
    itemDeleted: '항목이 삭제되었습니다',
    notificationsLabel: '상태 알림',
    emptyTitle: '배포 초안이 없습니다',
    emptyDescription: '모든 배포 초안이 삭제되었습니다.',
    todaeStrings: {
      close: '닫기',
      dismiss: '닫기',
    },
  },
};

function TrashIcon() {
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
      <path d="M2.5 4h11" />
      <path d="M6 4V2.75A.75.75 0 0 1 6.75 2h2.5a.75.75 0 0 1 .75.75V4" />
      <path d="M4 4l.75 9a1 1 0 0 0 1 .92h4.5a1 1 0 0 0 1-.92L12 4" />
      <path d="M6.75 7v4" />
      <path d="M9.25 7v4" />
    </svg>
  );
}

export function Task3ConfirmDelete({ locale = 'en' }: Task3ConfirmDeleteProps) {
  const copy = COPY[locale];
  const headingId = useId();
  const [toaster] = useState(() => createToaster());
  const [draftIds, setDraftIds] = useState<readonly DraftId[]>(() => [
    ...INITIAL_DRAFT_IDS,
  ]);
  const [pendingDeleteId, setPendingDeleteId] = useState<DraftId | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const restoreFocusRef = useRef<HTMLButtonElement | null>(null);

  const handleRequestDelete = (
    draftId: DraftId,
    triggerElement: HTMLButtonElement,
  ) => {
    restoreFocusRef.current = triggerRefs.current[draftId] ?? triggerElement;
    setPendingDeleteId(draftId);
    setDialogOpen(true);
  };

  const handleDialogOpenChange = (nextOpen: boolean) => {
    setDialogOpen(nextOpen);
  };

  const handleConfirmDelete = () => {
    if (!pendingDeleteId) {
      return;
    }

    const deletedId = pendingDeleteId;
    restoreFocusRef.current = null;
    setDraftIds((prev) => prev.filter((id) => id !== deletedId));
    setDialogOpen(false);
    toaster.add({
      id: 'draft-deleted',
      tone: 'success',
      title: copy.itemDeleted,
    });
  };

  return (
    <ThemeProvider>
      <StringsProvider strings={copy.todaeStrings}>
        <Stack.Root as="div" gap="normal">
          <Text.Root as="h1" id={headingId} weight="bold">
            {copy.heading}
          </Text.Root>

          {draftIds.length > 0 ? (
            <Stack.Root as="ul" gap="condensed" aria-labelledby={headingId}>
              {draftIds.map((draftId) => {
                const draftName = copy.drafts[draftId];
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
                          <Text.Root as="span" weight="medium">
                            {draftName}
                          </Text.Root>
                          <Button.Root
                            type="button"
                            variant="ghost"
                            aria-label={copy.deleteAriaLabel(draftName)}
                            ref={(node) => {
                              triggerRefs.current[draftId] = node;
                            }}
                            onClick={(event) =>
                              handleRequestDelete(draftId, event.currentTarget)
                            }
                          >
                            <Button.Icon aria-hidden="true">
                              <TrashIcon />
                            </Button.Icon>
                          </Button.Root>
                        </Stack.Root>
                      </Card.Body>
                    </Card.Root>
                  </li>
                );
              })}
            </Stack.Root>
          ) : (
            <EmptyState.Root>
              <EmptyState.Title as="p">{copy.emptyTitle}</EmptyState.Title>
              <EmptyState.Description>
                {copy.emptyDescription}
              </EmptyState.Description>
            </EmptyState.Root>
          )}
        </Stack.Root>

        <Dialog.Root
          open={dialogOpen}
          onOpenChange={handleDialogOpenChange}
          role="alertdialog"
          restoreFocusRef={restoreFocusRef}
        >
          <Dialog.Header>
            <Dialog.Title>{copy.dialogTitle}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>
              {pendingDeleteId
                ? copy.dialogDescription(copy.drafts[pendingDeleteId])
                : ''}
            </Dialog.Description>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close type="button" variant="secondary">
              {copy.cancel}
            </Dialog.Close>
            <Button.Root
              type="button"
              variant="critical"
              onClick={handleConfirmDelete}
            >
              {copy.confirmDelete}
            </Button.Root>
          </Dialog.Footer>
        </Dialog.Root>

        <Toast.Region toaster={toaster} aria-label={copy.notificationsLabel}>
          {(toast) => (
            <Toast.Root key={toast.id} tone={toast.tone}>
              <Toast.Title>{toast.title}</Toast.Title>
              <Toast.Close />
            </Toast.Root>
          )}
        </Toast.Region>
      </StringsProvider>
    </ThemeProvider>
  );
}
