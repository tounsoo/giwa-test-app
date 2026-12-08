import { useId, useState } from "react";
import {
  FormActions,
  FormField,
  FormSection,
  GiwaProvider,
  PageHeader,
  type GiwaLocale,
} from "@tounsoo/giwa";
import {
  Alert,
  Button,
  Field,
  Form,
  Stack,
  Switch,
  type FormRootProps,
} from "@tounsoo/todae";

export interface Task1SettingsFormProps {
  readonly locale?: GiwaLocale;
}

interface FormErrorState {
  readonly displayName?: "required" | undefined;
  readonly contactEmail?: "required" | "invalid" | undefined;
}

interface SettingsCopy {
  readonly heading: string;
  readonly pageDescription: string;
  readonly profileLegend: string;
  readonly profileDescription: string;
  readonly displayNameLabel: string;
  readonly displayNameDescription: string;
  readonly displayNameRequiredError: string;
  readonly contactEmailLabel: string;
  readonly contactEmailDescription: string;
  readonly contactEmailRequiredError: string;
  readonly contactEmailInvalidError: string;
  readonly weeklyDigestLabel: string;
  readonly resetLabel: string;
  readonly saveLabel: string;
  readonly errorSummaryTitle: string;
  readonly savedMessage: string;
}

const COPY: Readonly<Record<GiwaLocale, SettingsCopy>> = {
  en: {
    heading: "Settings",
    pageDescription: "Manage your account profile and notification preferences.",
    profileLegend: "Profile",
    profileDescription: "Update the details associated with your account.",
    displayNameLabel: "Display Name",
    displayNameDescription: "Name shown to other members in your workspace.",
    displayNameRequiredError: "Enter a Display Name before saving.",
    contactEmailLabel: "Contact Email",
    contactEmailDescription: "Address used for account notices and updates.",
    contactEmailRequiredError: "Enter a Contact Email before saving.",
    contactEmailInvalidError: "Enter a valid Contact Email containing @ and a domain.",
    weeklyDigestLabel: "Weekly Digest",
    resetLabel: "Reset",
    saveLabel: "Save Settings",
    errorSummaryTitle: "Please fix the validation errors below.",
    savedMessage: "Settings saved",
  },
  ko: {
    heading: "설정",
    pageDescription: "계정 프로필 및 알림 기본 설정을 관리합니다.",
    profileLegend: "프로필",
    profileDescription: "계정에 연결된 기본 정보를 수정합니다.",
    displayNameLabel: "표시 이름",
    displayNameDescription: "워크스페이스의 다른 구성원에게 보이는 이름입니다.",
    displayNameRequiredError: "표시 이름을 입력해 주세요.",
    contactEmailLabel: "연락처 이메일",
    contactEmailDescription: "계정 안내와 알림을 받을 이메일 주소입니다.",
    contactEmailRequiredError: "연락처 이메일을 입력해 주세요.",
    contactEmailInvalidError: "@와 도메인(.)이 포함된 올바른 연락처 이메일을 입력해 주세요.",
    weeklyDigestLabel: "주간 요약",
    resetLabel: "초기화",
    saveLabel: "설정 저장",
    errorSummaryTitle: "아래 입력 항목의 오류를 수정해 주세요.",
    savedMessage: "설정이 저장되었습니다",
  },
};

function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

function validateForm(displayName: string, contactEmail: string): FormErrorState {
  const errors: {
    displayName?: "required" | undefined;
    contactEmail?: "required" | "invalid" | undefined;
  } = {};

  if (displayName.trim().length === 0) {
    errors.displayName = "required";
  }

  const trimmedEmail = contactEmail.trim();
  if (trimmedEmail.length === 0) {
    errors.contactEmail = "required";
  } else if (!isValidEmail(trimmedEmail)) {
    errors.contactEmail = "invalid";
  }

  return errors;
}

export function Task1SettingsForm({ locale = "en" }: Task1SettingsFormProps = {}) {
  const headingId = useId();
  const copy = COPY[locale];

  const [displayName, setDisplayName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [errors, setErrors] = useState<FormErrorState>({});
  const [saved, setSaved] = useState(false);

  const displayNameError =
    errors.displayName === "required" ? copy.displayNameRequiredError : undefined;
  const contactEmailError =
    errors.contactEmail === "required"
      ? copy.contactEmailRequiredError
      : errors.contactEmail === "invalid"
        ? copy.contactEmailInvalidError
        : undefined;
  const hasErrors = Boolean(displayNameError || contactEmailError);

  const processSubmit = () => {
    const nextErrors = validateForm(displayName, contactEmail);
    if (nextErrors.displayName || nextErrors.contactEmail) {
      setErrors(nextErrors);
      setSaved(false);
      return;
    }

    setErrors({});
    setSaved(true);
  };

  const handleSubmitCapture: NonNullable<FormRootProps["onSubmitCapture"]> = (event) => {
    const nativeEvent: Event = event.nativeEvent;
    const submitter =
      "submitter" in nativeEvent && nativeEvent.submitter instanceof HTMLElement
        ? nativeEvent.submitter
        : null;
    const bypassesNativeCheck =
      submitter !== null &&
      (submitter.hasAttribute("formnovalidate") ||
        ("formNoValidate" in submitter && submitter.formNoValidate === true));

    if (!bypassesNativeCheck) {
      event.preventDefault();
      event.stopPropagation();
      processSubmit();
    }
  };

  const handleSubmit: NonNullable<FormRootProps["onSubmit"]> = (event) => {
    event.preventDefault();
    processSubmit();
  };

  const handleDisplayNameChange = (value: string) => {
    setDisplayName(value);
    setSaved(false);
    if (errors.displayName) {
      setErrors((prev) => ({ ...prev, displayName: undefined }));
    }
  };

  const handleContactEmailChange = (value: string) => {
    setContactEmail(value);
    setSaved(false);
    if (errors.contactEmail) {
      setErrors((prev) => ({ ...prev, contactEmail: undefined }));
    }
  };

  const handleWeeklyDigestChange = (checked: boolean) => {
    setWeeklyDigest(checked);
    setSaved(false);
  };

  const handleReset = () => {
    setDisplayName("");
    setContactEmail("");
    setWeeklyDigest(false);
    setErrors({});
    setSaved(false);
  };

  return (
    <GiwaProvider locale={locale}>
      <main>
        <Stack.Root gap="spacious">
          <PageHeader
            title={<span id={headingId}>{copy.heading}</span>}
            description={copy.pageDescription}
          />

          <Form.Root
            aria-labelledby={headingId}
            onSubmitCapture={handleSubmitCapture}
            onSubmit={handleSubmit}
          >
            <Stack.Root gap="spacious">
              {hasErrors ? (
                <Alert.Root tone="critical">
                  <Alert.Title>{copy.errorSummaryTitle}</Alert.Title>
                </Alert.Root>
              ) : null}

              <div aria-live="polite">
                {saved ? (
                  <Alert.Root tone="success">
                    <Alert.Title>{copy.savedMessage}</Alert.Title>
                  </Alert.Root>
                ) : null}
              </div>

              <FormSection
                legend={copy.profileLegend}
                description={copy.profileDescription}
              >
                <FormField
                  name="displayName"
                  label={copy.displayNameLabel}
                  description={copy.displayNameDescription}
                  error={displayNameError}
                >
                  <Field.TextInput
                    type="text"
                    value={displayName}
                    onValueChange={handleDisplayNameChange}
                    required
                    autoComplete="name"
                  />
                </FormField>

                <FormField
                  name="contactEmail"
                  label={copy.contactEmailLabel}
                  description={copy.contactEmailDescription}
                  error={contactEmailError}
                >
                  <Field.TextInput
                    type="email"
                    value={contactEmail}
                    onValueChange={handleContactEmailChange}
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                  />
                </FormField>

                <Switch.Root
                  name="weeklyDigest"
                  checked={weeklyDigest}
                  onCheckedChange={handleWeeklyDigestChange}
                >
                  {copy.weeklyDigestLabel}
                </Switch.Root>
              </FormSection>

              <FormActions
                align="end"
                secondary={
                  <Button.Root
                    type="button"
                    variant="secondary"
                    onClick={handleReset}
                  >
                    {copy.resetLabel}
                  </Button.Root>
                }
                primary={
                  <Button.Root
                    type="submit"
                    variant="primary"
                    formNoValidate
                  >
                    {copy.saveLabel}
                  </Button.Root>
                }
              />
            </Stack.Root>
          </Form.Root>
        </Stack.Root>
      </main>
    </GiwaProvider>
  );
}
