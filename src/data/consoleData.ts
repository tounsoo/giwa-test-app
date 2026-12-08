import type { GiwaLocale, GiwaStatus } from "@tounsoo/giwa";

export interface QueueRow {
  readonly id: string;
  readonly title: string;
  readonly language: "ko" | "en" | "es";
  readonly status: GiwaStatus;
  readonly wordCount: number;
}

export interface ConsoleLocaleStrings {
  readonly brand: string;
  readonly navLabel: string;
  readonly navGroupLabel: string;
  readonly sections: {
    readonly queue: string;
    readonly settings: string;
    readonly onboarding: string;
  };
  readonly localeToggle: string;
  readonly themeToDark: string;
  readonly themeToLight: string;
  readonly refreshQueue: string;
  readonly queueRefreshed: string;
  readonly queueHeaderTitle: string;
  readonly queueHeaderDesc: string;
  readonly queueTableCaption: string;
  readonly colTitle: string;
  readonly colLang: string;
  readonly colStatus: string;
  readonly colWords: string;
  readonly statusFacet: string;
  readonly langFacet: string;
  readonly statusOptions: readonly { readonly value: string; readonly label: string }[];
  readonly langOptions: readonly { readonly value: string; readonly label: string }[];
  readonly archiveSelected: string;
  readonly archiveDialogTitle: string;
  readonly archiveDialogDesc: string;
  readonly archiveConfirm: string;
  readonly archivedToast: (n: number) => string;
  readonly emptyQueueTitle: string;
  readonly emptyQueueDesc: string;
  readonly emptySearchDesc: string;
  readonly emptyQueueReset: string;
  readonly settingsHeaderTitle: string;
  readonly settingsHeaderDesc: string;
  readonly termLegend: string;
  readonly termLegendDesc: string;
  readonly termLabel: string;
  readonly termError: string;
  readonly targetLangLabel: string;
  readonly automationLegend: string;
  readonly automationDesc: string;
  readonly autoPublishLabel: string;
  readonly strictGuardLabel: string;
  readonly validationTitle: string;
  readonly validationBody: string;
  readonly resetForm: string;
  readonly saveSettings: string;
  readonly savedToast: string;
  readonly dangerTitle: string;
  readonly dangerDesc: string;
  readonly dangerTrigger: string;
  readonly purgeTitle: string;
  readonly purgeDesc: string;
  readonly purgeConfirm: string;
  readonly purgedToast: string;
  readonly onboardingHeaderTitle: string;
  readonly onboardingHeaderDesc: string;
  readonly steps: readonly string[];
  readonly tipButton: string;
  readonly tipTitle: string;
  readonly tipDesc: string;
  readonly tipClose: string;
  readonly stepNext: string;
  readonly stepFinish: string;
  readonly onboardingDone: string;
  readonly stateHeading: string;
  readonly modeReady: string;
  readonly modeLoading: string;
  readonly modeError: string;
  readonly modeEmpty: string;
  readonly readyBody: string;
  readonly loadingAria: string;
  readonly errorTitle: string;
  readonly errorBody: string;
  readonly retryAction: string;
  readonly retriedToast: string;
  readonly noRelayTitle: string;
  readonly noRelayDesc: string;
  readonly restoreRelay: string;
  readonly commandTrigger: string;
  readonly cmdQueue: string;
  readonly cmdSettings: string;
  readonly cmdOnboarding: string;
  readonly cmdNewJob: string;
  readonly cmdToggleLocale: string;
  readonly cmdToggleTheme: string;
  readonly cmdGroupNav: string;
  readonly cmdGroupActions: string;
  readonly bannerTitle: string;
  readonly bannerDesc: string;
  readonly bannerAction: string;
  readonly newJobButton: string;
  readonly newJobDialogTitle: string;
  readonly newJobDialogDesc: string;
  readonly newJobTitleLabel: string;
  readonly newJobRequiredError: string;
  readonly newJobSubmit: string;
  readonly newJobCreatedToast: (title: string) => string;
  readonly colActions: string;
  readonly rowActions: (title: string) => string;
  readonly inspectAction: string;
  readonly archiveRowAction: string;
  readonly inspectSheetDesc: string;
  readonly inspectCloseBtn: string;
  readonly reviewerLabel: string;
  readonly reviewerOptions: readonly { readonly value: string; readonly label: string }[];
  readonly uploadLabel: string;
  readonly uploadDesc: string;
  readonly faqHeading: string;
  readonly faqItems: readonly {
    readonly id: string;
    readonly title: string;
    readonly content: string;
  }[];
}

export const INITIAL_QUEUE: readonly QueueRow[] = [
  {
    id: "q-1",
    title: "Sunday Worship — Romans 8",
    language: "ko",
    status: "live",
    wordCount: 4120,
  },
  {
    id: "q-2",
    title: "Evening Prayer — Psalm 23",
    language: "es",
    status: "staging",
    wordCount: 1980,
  },
  {
    id: "q-3",
    title: "Leadership Briefing — Ephesians 4",
    language: "en",
    status: "draft",
    wordCount: 2540,
  },
  {
    id: "q-4",
    title: "Youth Retreat — John 15",
    language: "ko",
    status: "blocked",
    wordCount: 3110,
  },
  {
    id: "q-5",
    title: "Midweek Study — Hebrews 11",
    language: "ko",
    status: "live",
    wordCount: 2890,
  },
  {
    id: "q-6",
    title: "Early Morning Prayer — Isaiah 40",
    language: "en",
    status: "staging",
    wordCount: 1450,
  },
];

export const CONSOLE_COPY: Readonly<Record<GiwaLocale, ConsoleLocaleStrings>> = {
  en: {
    brand: "Staff Console",
    navLabel: "Console navigation",
    navGroupLabel: "Workspaces",
    sections: {
      queue: "Translation Queue",
      settings: "Glossary & Settings",
      onboarding: "Onboarding & States",
    },
    localeToggle: "한국어 (KO)",
    themeToDark: "Switch to dark appearance",
    themeToLight: "Switch to light appearance",
    refreshQueue: "Refresh queue",
    queueRefreshed: "Queue metrics refreshed",
    queueHeaderTitle: "Translation Queue",
    queueHeaderDesc: "Monitor live sermon caption streams, filter statuses, and archive runs.",
    queueTableCaption: "Active and staged sermon translation jobs",
    colTitle: "Service",
    colLang: "Language",
    colStatus: "Status",
    colWords: "Words",
    statusFacet: "Status",
    langFacet: "Language",
    statusOptions: [
      { value: "live", label: "Live" },
      { value: "staging", label: "Staging" },
      { value: "draft", label: "Draft" },
      { value: "blocked", label: "Blocked" },
      { value: "archived", label: "Archived" },
    ],
    langOptions: [
      { value: "ko", label: "Korean" },
      { value: "en", label: "English" },
      { value: "es", label: "Spanish" },
    ],
    archiveSelected: "Archive selected",
    archiveDialogTitle: "Archive selected jobs?",
    archiveDialogDesc: "Archived jobs move out of active caption routing permanently.",
    archiveConfirm: "Archive jobs",
    archivedToast: (n: number) => `${n} job(s) moved to archived.`,
    emptyQueueTitle: "No matching translation jobs",
    emptyQueueDesc: "Clear active facet filters to inspect all streams.",
    emptySearchDesc: "Clear your table search query to inspect available streams.",
    emptyQueueReset: "Reset queue filters",
    settingsHeaderTitle: "Glossary & Workspace Settings",
    settingsHeaderDesc: "Maintain standardized liturgical terms and live broadcast defaults.",
    termLegend: "Add Standard Glossary Entry",
    termLegendDesc: "Entries distribute immediately to active booth displays.",
    termLabel: "Source phrase",
    termError: "Enter a source phrase before saving.",
    targetLangLabel: "Target language",
    automationLegend: "Broadcast Automation",
    automationDesc: "Control automatic verification gates during live service.",
    autoPublishLabel: "Auto-publish reviewed terms",
    strictGuardLabel: "Require pastoral review before archive",
    validationTitle: "Review required fields",
    validationBody: "Complete the highlighted term input before saving.",
    resetForm: "Reset defaults",
    saveSettings: "Save glossary & settings",
    savedToast: "Glossary & settings saved",
    dangerTitle: "Danger Zone",
    dangerDesc: "Clear staged booth overrides across all campus rooms.",
    dangerTrigger: "Purge room overrides",
    purgeTitle: "Purge all staged room overrides?",
    purgeDesc: "This permanently discards unsynced booth terminology edits.",
    purgeConfirm: "Purge overrides",
    purgedToast: "Room overrides purged cleanly.",
    onboardingHeaderTitle: "Onboarding & Runtime States",
    onboardingHeaderDesc: "Interactive operator setup tour alongside standardized state views.",
    steps: ["Verify booth mic", "Bind glossary pack", "Open staging stream"],
    tipButton: "Show booth tip",
    tipTitle: "Booth setup tip",
    tipDesc: "Pin this room profile before opening caption output to interpreters.",
    tipClose: "Dismiss tip",
    stepNext: "Next step",
    stepFinish: "Finish onboarding",
    onboardingDone: "Booth onboarding complete.",
    stateHeading: "Service Health Preview",
    modeReady: "Ready",
    modeLoading: "Loading",
    modeError: "Error",
    modeEmpty: "Empty",
    readyBody: "All primary caption relays are connected with zero packet loss.",
    loadingAria: "Checking caption relay status...",
    errorTitle: "Caption relay offline",
    errorBody: "Primary encoder heartbeat timed out. Retry relay handshake.",
    retryAction: "Retry handshake",
    retriedToast: "Relay handshake queued",
    noRelayTitle: "No active relays",
    noRelayDesc: "Start a service relay or restore default room monitoring.",
    restoreRelay: "Restore monitoring",
    commandTrigger: "Commands",
    cmdQueue: "Go to Translation Queue",
    cmdSettings: "Go to Glossary & Settings",
    cmdOnboarding: "Go to Onboarding & States",
    cmdNewJob: "New translation job",
    cmdToggleLocale: "Switch language (EN / KO)",
    cmdToggleTheme: "Toggle dark / light appearance",
    cmdGroupNav: "Navigation",
    cmdGroupActions: "Actions",
    bannerTitle: "Sunday morning caption relay synced",
    bannerDesc: "Low-latency WebRTC backup relay is armed for main and youth rooms.",
    bannerAction: "Open telemetry check",
    newJobButton: "New job",
    newJobDialogTitle: "New translation job",
    newJobDialogDesc: "Queue a sermon stream or rehearsal script for captioning.",
    newJobTitleLabel: "Service title",
    newJobRequiredError: "Enter a service title before adding to the queue.",
    newJobSubmit: "Add to queue",
    newJobCreatedToast: (title: string) => `Added "${title}" to queue`,
    colActions: "Actions",
    rowActions: (title: string) => `Actions for ${title}`,
    inspectAction: "Inspect details",
    archiveRowAction: "Archive job",
    inspectSheetDesc: "Live stream metadata and caption booth routing.",
    inspectCloseBtn: "Done",
    reviewerLabel: "Lead reviewer",
    reviewerOptions: [
      { value: "minji", label: "Minji Park" },
      { value: "daniel", label: "Daniel Kim" },
      { value: "hana", label: "Hana Lee" },
    ],
    uploadLabel: "Import glossary batch",
    uploadDesc: "Drop up to 3 UTF-8 text or CSV glossary packs (max 4 KB each).",
    faqHeading: "Broadcast Review Policies",
    faqItems: [
      {
        id: "faq-review",
        title: "When does auto-publish run?",
        content:
          "Approved theological terms publish immediately when strict pastoral guard is off.",
      },
      {
        id: "faq-archive",
        title: "How long are archived caption logs retained?",
        content: "Archived service streams remain queryable for 90 days in campus booth backups.",
      },
    ],
  },
  ko: {
    brand: "스태프 콘솔",
    navLabel: "콘솔 내비게이션",
    navGroupLabel: "작업 영역",
    sections: {
      queue: "번역 대기열",
      settings: "용어집 및 설정",
      onboarding: "온보딩과 상태 보기",
    },
    localeToggle: "English (EN)",
    themeToDark: "다크 모드로 전환",
    themeToLight: "라이트 모드로 전환",
    refreshQueue: "대기열 새로고침",
    queueRefreshed: "대기열 지표를 새로고침했습니다",
    queueHeaderTitle: "실시간 번역 대기열",
    queueHeaderDesc: "예배별 자막 송출 상태를 필터링하고 선택 항목을 일괄 보관 처리합니다.",
    queueTableCaption: "활성 및 스테이징 설교 번역 작업 목록",
    colTitle: "예배명",
    colLang: "언어",
    colStatus: "상태",
    colWords: "단어 수",
    statusFacet: "상태",
    langFacet: "언어",
    statusOptions: [
      { value: "live", label: "운영 중" },
      { value: "staging", label: "스테이징" },
      { value: "draft", label: "초안" },
      { value: "blocked", label: "차단됨" },
      { value: "archived", label: "보관됨" },
    ],
    langOptions: [
      { value: "ko", label: "한국어" },
      { value: "en", label: "영어" },
      { value: "es", label: "스페인어" },
    ],
    archiveSelected: "선택 항목 보관",
    archiveDialogTitle: "선택한 작업을 보관할까요?",
    archiveDialogDesc: "보관 처리된 작업은 실시간 자막 송출 목록에서 영구 제외됩니다.",
    archiveConfirm: "작업 보관",
    archivedToast: (n: number) => `${n}건의 작업을 보관 상태로 이동했습니다.`,
    emptyQueueTitle: "조건에 맞는 작업이 없습니다",
    emptyQueueDesc: "활성 필터를 초기화하여 전체 예배 대기열을 다시 확인하세요.",
    emptySearchDesc: "검색어를 지우면 조건에 맞는 예배 대기열이 표시됩니다.",
    emptyQueueReset: "대기열 필터 초기화",
    settingsHeaderTitle: "용어집 및 방송실 설정",
    settingsHeaderDesc: "표준 신학 용어를 등록하고 실시간 송출 기본값을 설정합니다.",
    termLegend: "표준 용어 등록",
    termLegendDesc: "저장 즉시 진행 중인 방송실 화면에 반영됩니다.",
    termLabel: "원문 표현",
    termError: "저장하기 전에 원문 표현을 입력하세요.",
    targetLangLabel: "대상 언어",
    automationLegend: "송출 자동화",
    automationDesc: "예배 중 검수 완료된 용어의 자동 반영 여부를 제어합니다.",
    autoPublishLabel: "검수된 용어 자동 게시",
    strictGuardLabel: "보관 전 목회팀 승인 필수",
    validationTitle: "필수 입력을 확인하세요",
    validationBody: "강조된 원문 표현을 입력한 뒤 다시 저장해 주세요.",
    resetForm: "기본값 복원",
    saveSettings: "용어 및 설정 저장",
    savedToast: "용어와 설정을 저장했습니다",
    dangerTitle: "위험 작업 구역",
    dangerDesc: "모든 캠퍼스 방송실의 임시 스테이징 용어를 영구 삭제합니다.",
    dangerTrigger: "방송실 임시 데이터 삭제",
    purgeTitle: "임시 방송실 용어를 모두 삭제할까요?",
    purgeDesc: "동기화되지 않은 임시 용어 수정 내역이 영구 삭제됩니다.",
    purgeConfirm: "영구 삭제",
    purgedToast: "방송실 임시 데이터를 삭제했습니다.",
    onboardingHeaderTitle: "온보딩과 시스템 상태",
    onboardingHeaderDesc: "방송실 초기 점검 투어와 로딩·오류·빈 상태 표준 패턴을 확인합니다.",
    steps: ["오디오 입력 점검", "용어집 연결", "스테이징 송출 시작"],
    tipButton: "방송실 안내 보기",
    tipTitle: "방송실 초기 설정 팁",
    tipDesc: "통역팀 접속 전에 기본 방 프로필을 고정해 두면 전환 지연을 줄일 수 있습니다.",
    tipClose: "안내 닫기",
    stepNext: "다음 단계",
    stepFinish: "온보딩 완료",
    onboardingDone: "방송실 온보딩이 완료되었습니다.",
    stateHeading: "중계 서버 상태 미리보기",
    modeReady: "정상",
    modeLoading: "불러오는 중",
    modeError: "오류",
    modeEmpty: "빈 상태",
    readyBody: "모든 기본 자막 중계기가 손실 없이 정상 연결되어 있습니다.",
    loadingAria: "자막 중계기 상태를 확인하는 중...",
    errorTitle: "자막 중계기 연결 끊김",
    errorBody: "기본 인코더 응답 시간이 초과되었습니다. 중계 연결을 다시 시도하세요.",
    retryAction: "연결 재시도",
    retriedToast: "중계기 연결을 다시 시도했습니다",
    noRelayTitle: "활성 중계기 없음",
    noRelayDesc: "새 서비스 중계기를 시작하거나 기본 모니터링을 복원하세요.",
    restoreRelay: "모니터링 복원",
    commandTrigger: "명령 실행",
    cmdQueue: "번역 대기열로 이동",
    cmdSettings: "용어집 및 설정으로 이동",
    cmdOnboarding: "온보딩과 상태 보기로 이동",
    cmdNewJob: "새 번역 작업 추가",
    cmdToggleLocale: "언어 전환 (KO / EN)",
    cmdToggleTheme: "다크 / 라이트 모드 전환",
    cmdGroupNav: "탐색",
    cmdGroupActions: "작업",
    bannerTitle: "주일 오전 자막 중계기가 동기화되었습니다",
    bannerDesc: "본당 및 청년부실의 저지연 WebRTC 백업 중계가 대기 상태입니다.",
    bannerAction: "상태 점검 보기",
    newJobButton: "새 작업",
    newJobDialogTitle: "새 번역 작업 등록",
    newJobDialogDesc: "자막 송출 대기열에 새 예배 스트림이나 리허설 원고를 추가합니다.",
    newJobTitleLabel: "예배 제목",
    newJobRequiredError: "대기열에 추가하기 전에 예배 제목을 입력하세요.",
    newJobSubmit: "대기열에 추가",
    newJobCreatedToast: (title: string) => `"${title}" 작업을 대기열에 추가했습니다`,
    colActions: "작업",
    rowActions: (title: string) => `${title} 작업 메뉴`,
    inspectAction: "상세 정보 보기",
    archiveRowAction: "작업 보관",
    inspectSheetDesc: "실시간 자막 스트림 정보와 방송실 라우팅을 확인합니다.",
    inspectCloseBtn: "완료",
    reviewerLabel: "담당 검수자",
    reviewerOptions: [
      { value: "minji", label: "박민지 (Minji)" },
      { value: "daniel", label: "김다니엘 (Daniel)" },
      { value: "hana", label: "이하늬 (Hana)" },
    ],
    uploadLabel: "용어집 일괄 업로드",
    uploadDesc: "UTF-8 텍스트 또는 CSV 용어집 파일을 최대 3개(개당 4 KB 이하)까지 업로드하세요.",
    faqHeading: "송출 및 검수 운영 정책",
    faqItems: [
      {
        id: "faq-review",
        title: "자동 게시는 언제 적용되나요?",
        content: "목회팀 승인 필수가 꺼져 있으면 검수 완료 용어가 즉시 방송실에 반영됩니다.",
      },
      {
        id: "faq-archive",
        title: "보관된 자막 기록은 얼마나 유지되나요?",
        content: "보관 처리된 예배 자막 스트림은 캠퍼스 백업에 90일간 보관됩니다.",
      },
    ],
  },
};
