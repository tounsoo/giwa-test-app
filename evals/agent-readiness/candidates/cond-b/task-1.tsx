import { type ComponentPropsWithRef, useId, useRef, useState } from "react";
import {
  FormActions,
  FormField,
  FormSection,
  type GiwaLocale,
  GiwaProvider,
  PageHeader,
} from "@tounsoo/giwa";
import { Alert, Button, Card, Field, Stack, Switch } from "@tounsoo/todae";

export interface Task1SettingsFormProps {
  readonly locale?: GiwaLocale | undefined;
}

type DisplayNameErrorKind = "required";
type ContactEmailErrorKind = "required" | "invalidFormat";

interface ValidationErrors {
  readonly displayName?: DisplayNameErrorKind | undefined;
  readonly contactEmail?: ContactEmailErrorKind | undefined;
}

interface CopyBundle {
  readonly heading: string;
  readonly profileLegend: string;
  readonly displayNameLabel: string;
  readonly contactEmailLabel: string;
  readonly weeklyDigestLabel: string;
  readonly saveSettings: string;
  readonly reset: string;
  readonly displayNameRequired: string;
  readonly contactEmailRequired: string;
  readonly contactEmailInvalid: string;
  readonly savedStatus: string;
}

const COPY: Readonly<Record<GiwaLocale, CopyBundle>> = {
  en: {
    heading: "Settings",
    profileLegend: "Profile",
    displayNameLabel: "Display Name",
    contactEmailLabel: "Contact Email",
    weeklyDigestLabel: "Weekly Digest",
    saveSettings: "Save Settings",
    reset: "Reset",
    displayNameRequired: "Display Name is required.",
    contactEmailRequired: "Contact Email is required.",
    contactEmailInvalid: "Enter a valid Contact Email address containing @ and .",
    savedStatus: "Settings saved",
  },
  ko: {
    heading: "설정",
    profileLegend: "프로필",
    displayNameLabel: "표시 이름",
    contactEmailLabel: "연락처 이메일",
    weeklyDigestLabel: "주간 요약",
    saveSettings: "설정 저장",
    reset: "초기화",
    displayNameRequired: "표시 이름을 입력해 주세요.",
    contactEmailRequired: "연락처 이메일을 입력해 주세요.",
    contactEmailInvalid: "올바른 연락처 이메일 주소를 입력해 주세요 (@와 . 포함).",
    savedStatus: "설정이 저장되었습니다",
  },
};

export function Task1SettingsForm({ locale = "en" }: Task1SettingsFormProps) {
  const copy = COPY[locale];

  const displayNameId = useId();
  const contactEmailId = useId();
  const weeklyDigestId = useId();

  const displayNameRef = useRef<HTMLInputElement>(null);
  const contactEmailRef = useRef<HTMLInputElement>(null);

  const [displayName, setDisplayName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [saved, setSaved] = useState(false);

  const handleSubmit: NonNullable<ComponentPropsWithRef<"form">["onSubmit"]> = (
    event,
  ) => {
    event.preventDefault();

    const trimmedDisplayName = displayName.trim();
    const trimmedEmail = contactEmail.trim();

    const displayNameError: DisplayNameErrorKind | undefined =
      trimmedDisplayName.length === 0 ? "required" : undefined;

    let contactEmailError: ContactEmailErrorKind | undefined;
    if (trimmedEmail.length === 0) {
      contactEmailError = "required";
    } else if (!trimmedEmail.includes("@") || !trimmedEmail.includes(".")) {
      contactEmailError = "invalidFormat";
    }

    if (displayNameError !== undefined || contactEmailError !== undefined) {
      setErrors({
        displayName: displayNameError,
        contactEmail: contactEmailError,
      });
      setSaved(false);

      if (displayNameError !== undefined) {
        displayNameRef.current?.focus();
      } else if (contactEmailError !== undefined) {
        contactEmailRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSaved(true);
  };

  function handleReset() {
    setDisplayName("");
    setContactEmail("");
    setWeeklyDigest(false);
    setErrors({});
    setSaved(false);
  }

  const displayNameErrorText =
    errors.displayName === "required" ? copy.displayNameRequired : undefined;
  const contactEmailErrorText =
    errors.contactEmail === "required"
      ? copy.contactEmailRequired
      : errors.contactEmail === "invalidFormat"
        ? copy.contactEmailInvalid
        : undefined;

  return (
    <GiwaProvider locale={locale}>
      <Stack.Root direction="column" gap="spacious">
        <PageHeader title={copy.heading} headingLevel="h1" />

        <Card.Root>
          <Card.Body>
            <form noValidate aria-label={copy.heading} onSubmit={handleSubmit}>
              <Stack.Root direction="column" gap="normal">
                {saved ? (
                  <Alert.Root tone="success">
                    <Alert.Title>{copy.savedStatus}</Alert.Title>
                  </Alert.Root>
                ) : null}

                <FormSection legend={copy.profileLegend}>
                  <Stack.Root direction="column" gap="normal">
                    <FormField
                      id={displayNameId}
                      name="displayName"
                      label={copy.displayNameLabel}
                      error={displayNameErrorText}
                      invalid={displayNameErrorText !== undefined}
                    >
                      <Field.TextInput
                        ref={displayNameRef}
                        type="text"
                        autoComplete="name"
                        value={displayName}
                        onValueChange={(value) => {
                          setDisplayName(value);
                          setSaved(false);
                          if (errors.displayName !== undefined) {
                            setErrors((prev) => ({
                              ...prev,
                              displayName: undefined,
                            }));
                          }
                        }}
                        required
                      />
                    </FormField>

                    <FormField
                      id={contactEmailId}
                      name="contactEmail"
                      label={copy.contactEmailLabel}
                      error={contactEmailErrorText}
                      invalid={contactEmailErrorText !== undefined}
                    >
                      <Field.TextInput
                        ref={contactEmailRef}
                        type="email"
                        autoComplete="email"
                        value={contactEmail}
                        onValueChange={(value) => {
                          setContactEmail(value);
                          setSaved(false);
                          if (errors.contactEmail !== undefined) {
                            setErrors((prev) => ({
                              ...prev,
                              contactEmail: undefined,
                            }));
                          }
                        }}
                        required
                      />
                    </FormField>

                    <Switch.Root
                      id={weeklyDigestId}
                      name="weeklyDigest"
                      checked={weeklyDigest}
                      onCheckedChange={(checked) => {
                        setWeeklyDigest(checked);
                        setSaved(false);
                      }}
                    >
                      {copy.weeklyDigestLabel}
                    </Switch.Root>
                  </Stack.Root>
                </FormSection>

                <FormActions
                  primary={
                    <Button.Root type="submit" variant="primary">
                      {copy.saveSettings}
                    </Button.Root>
                  }
                  secondary={
                    <Button.Root
                      type="button"
                      variant="secondary"
                      onClick={handleReset}
                    >
                      {copy.reset}
                    </Button.Root>
                  }
                />
              </Stack.Root>
            </form>
          </Card.Body>
        </Card.Root>
      </Stack.Root>
    </GiwaProvider>
  );
}
