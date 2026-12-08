import { useId, useRef, useState, type FormEvent } from 'react';
import {
  Alert,
  Button,
  Card,
  ErrorMessage,
  Field,
  Fieldset,
  Label,
  Stack,
  Switch,
  Text,
  ThemeProvider,
} from '@tounsoo/todae';

export type Task1SettingsFormLocale = 'en' | 'ko';

export type Task1SettingsFormProps = {
  locale?: Task1SettingsFormLocale;
};

type DisplayNameError = 'required';
type ContactEmailError = 'required' | 'invalid';

type FormValidationErrors = {
  displayName?: DisplayNameError;
  contactEmail?: ContactEmailError;
};

type Messages = {
  heading: string;
  profileLegend: string;
  displayNameLabel: string;
  contactEmailLabel: string;
  weeklyDigestLabel: string;
  saveSettings: string;
  reset: string;
  settingsSaved: string;
  displayNameRequired: string;
  contactEmailRequired: string;
  contactEmailInvalid: string;
};

const MESSAGES: Record<Task1SettingsFormLocale, Messages> = {
  en: {
    heading: 'Settings',
    profileLegend: 'Profile',
    displayNameLabel: 'Display Name',
    contactEmailLabel: 'Contact Email',
    weeklyDigestLabel: 'Weekly Digest',
    saveSettings: 'Save Settings',
    reset: 'Reset',
    settingsSaved: 'Settings saved',
    displayNameRequired: 'Display Name is required.',
    contactEmailRequired: 'Contact Email is required.',
    contactEmailInvalid: 'Contact Email must include @ and . to be valid.',
  },
  ko: {
    heading: '설정',
    profileLegend: '프로필',
    displayNameLabel: '표시 이름',
    contactEmailLabel: '연락처 이메일',
    weeklyDigestLabel: '주간 요약',
    saveSettings: '설정 저장',
    reset: '초기화',
    settingsSaved: '설정이 저장되었습니다',
    displayNameRequired: '표시 이름을 입력해 주세요.',
    contactEmailRequired: '연락처 이메일을 입력해 주세요.',
    contactEmailInvalid: '연락처 이메일에는 @와 .이 포함되어야 합니다.',
  },
};

function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) {
    return false;
  }
  const dotIndex = trimmed.indexOf('.', atIndex + 2);
  if (dotIndex === -1 || trimmed.endsWith('.')) {
    return false;
  }
  return !/\s/.test(trimmed);
}

function validateForm(displayName: string, contactEmail: string): FormValidationErrors {
  const nextErrors: FormValidationErrors = {};
  if (displayName.trim() === '') {
    nextErrors.displayName = 'required';
  }
  if (contactEmail.trim() === '') {
    nextErrors.contactEmail = 'required';
  } else if (!isValidEmail(contactEmail)) {
    nextErrors.contactEmail = 'invalid';
  }
  return nextErrors;
}

export function Task1SettingsForm({ locale = 'en' }: Task1SettingsFormProps) {
  const t = MESSAGES[locale];

  const [displayName, setDisplayName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [saved, setSaved] = useState(false);

  const headingId = useId();
  const displayNameId = useId();
  const displayNameErrorId = useId();
  const contactEmailId = useId();
  const contactEmailErrorId = useId();

  const displayNameRef = useRef<HTMLInputElement>(null);
  const contactEmailRef = useRef<HTMLInputElement>(null);

  const displayNameErrorText =
    errors.displayName === 'required' ? t.displayNameRequired : undefined;
  const contactEmailErrorText =
    errors.contactEmail === 'required'
      ? t.contactEmailRequired
      : errors.contactEmail === 'invalid'
        ? t.contactEmailInvalid
        : undefined;

  function handleDisplayNameChange(value: string): void {
    setDisplayName(value);
    if (saved) {
      setSaved(false);
    }
    if (errors.displayName !== undefined && value.trim() !== '') {
      setErrors((prev) => ({ ...prev, displayName: undefined }));
    }
  }

  function handleContactEmailChange(value: string): void {
    setContactEmail(value);
    if (saved) {
      setSaved(false);
    }
    if (errors.contactEmail !== undefined) {
      if (errors.contactEmail === 'required' && value.trim() !== '') {
        setErrors((prev) => ({ ...prev, contactEmail: undefined }));
      } else if (errors.contactEmail === 'invalid' && isValidEmail(value)) {
        setErrors((prev) => ({ ...prev, contactEmail: undefined }));
      }
    }
  }

  function handleWeeklyDigestChange(checked: boolean): void {
    setWeeklyDigest(checked);
    if (saved) {
      setSaved(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const nextErrors = validateForm(displayName, contactEmail);

    if (nextErrors.displayName !== undefined || nextErrors.contactEmail !== undefined) {
      setErrors(nextErrors);
      setSaved(false);
      if (nextErrors.displayName !== undefined) {
        displayNameRef.current?.focus();
      } else if (nextErrors.contactEmail !== undefined) {
        contactEmailRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSaved(true);
  }

  function handleReset(): void {
    setDisplayName('');
    setContactEmail('');
    setWeeklyDigest(false);
    setErrors({});
    setSaved(false);
  }

  return (
    <ThemeProvider>
      <div lang={locale}>
        <Stack.Root direction="column" gap="normal">
          <Text.Root as="h1" id={headingId}>
            {t.heading}
          </Text.Root>

          <Card.Root>
            <Card.Body>
              <form
                noValidate
                aria-labelledby={headingId}
                onSubmit={handleSubmit}
                onReset={handleReset}
              >
                <Stack.Root direction="column" gap="normal">
                  {saved ? (
                    <Alert.Root tone="success">
                      <Alert.Title>{t.settingsSaved}</Alert.Title>
                    </Alert.Root>
                  ) : null}

                  <Fieldset.Root>
                    <Fieldset.Legend>{t.profileLegend}</Fieldset.Legend>

                    <Stack.Root direction="column" gap="normal">
                      <Field.Group>
                        <Label.Root htmlFor={displayNameId}>
                          {t.displayNameLabel}
                        </Label.Root>
                        <Field.Root
                          id={displayNameId}
                          name="displayName"
                          invalid={displayNameErrorText !== undefined}
                          aria-describedby={
                            displayNameErrorText !== undefined
                              ? displayNameErrorId
                              : undefined
                          }
                        >
                          <Field.TextInput
                            ref={displayNameRef}
                            type="text"
                            required
                            autoComplete="name"
                            value={displayName}
                            onValueChange={handleDisplayNameChange}
                          />
                        </Field.Root>
                        {displayNameErrorText !== undefined ? (
                          <ErrorMessage.Root id={displayNameErrorId}>
                            {displayNameErrorText}
                          </ErrorMessage.Root>
                        ) : null}
                      </Field.Group>

                      <Field.Group>
                        <Label.Root htmlFor={contactEmailId}>
                          {t.contactEmailLabel}
                        </Label.Root>
                        <Field.Root
                          id={contactEmailId}
                          name="contactEmail"
                          invalid={contactEmailErrorText !== undefined}
                          aria-describedby={
                            contactEmailErrorText !== undefined
                              ? contactEmailErrorId
                              : undefined
                          }
                        >
                          <Field.TextInput
                            ref={contactEmailRef}
                            type="email"
                            required
                            autoComplete="email"
                            spellCheck={false}
                            autoCapitalize="none"
                            value={contactEmail}
                            onValueChange={handleContactEmailChange}
                          />
                        </Field.Root>
                        {contactEmailErrorText !== undefined ? (
                          <ErrorMessage.Root id={contactEmailErrorId}>
                            {contactEmailErrorText}
                          </ErrorMessage.Root>
                        ) : null}
                      </Field.Group>

                      <Switch.Root
                        name="weeklyDigest"
                        checked={weeklyDigest}
                        onCheckedChange={handleWeeklyDigestChange}
                      >
                        {t.weeklyDigestLabel}
                      </Switch.Root>
                    </Stack.Root>
                  </Fieldset.Root>

                  <Stack.Root direction="row" gap="normal">
                    <Button.Root type="submit" variant="primary">
                      {t.saveSettings}
                    </Button.Root>
                    <Button.Root
                      type="button"
                      variant="secondary"
                      onClick={handleReset}
                    >
                      {t.reset}
                    </Button.Root>
                  </Stack.Root>
                </Stack.Root>
              </form>
            </Card.Body>
          </Card.Root>
        </Stack.Root>
      </div>
    </ThemeProvider>
  );
}
