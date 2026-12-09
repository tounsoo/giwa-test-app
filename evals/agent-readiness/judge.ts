import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { availableParallelism, tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { lintText } from "@tounsoo/giwa/lint/core";
import ts from "typescript";

const execFileAsync = promisify(execFile);

export const FROZEN_JUDGE_SHA256 =
  "f18c822bc122ad544f5bf9bbdfc9cce9cdf1bacb02fc8f55a6325097fcf655b6";

type ConditionId = "cond-a" | "cond-b" | "cond-c";
type TaskId = "task-1" | "task-2" | "task-3" | "task-4" | "task-5";

function isTaskId(value: string): value is TaskId {
  return (
    value === "task-1" ||
    value === "task-2" ||
    value === "task-3" ||
    value === "task-4" ||
    value === "task-5"
  );
}

interface JudgeCriteria {
  readonly version: string;
  readonly evalName: string;
  readonly frozenAt: string;
  readonly conditions: Readonly<Record<ConditionId, { readonly label: string }>>;
  readonly scoring: {
    readonly maxScore: number;
    readonly weights: {
      readonly functional: number;
      readonly accessibility: number;
      readonly typecheck: number;
      readonly giwaLint: number;
    };
    readonly penalties: {
      readonly typeErrorPenalty: number;
      readonly giwaLintViolationPenalty: number;
    };
    readonly nonMigrationExcludedRuleIds: readonly string[];
  };
  readonly guards: {
    readonly condCMaxTypeErrors: number;
    readonly condCMaxLintViolations: number;
    readonly condCMaxAxeViolations: number;
    readonly condCMinFunctionalPassRate: number;
    readonly condCMustBeatCondBMean: boolean;
    readonly condCMustBeatCondAMean: boolean;
    readonly condCNoTaskDropBelowCondA: boolean;
  };
}

interface ProbeOutcome {
  readonly functionalPassed: number;
  readonly functionalTotal: number;
  readonly a11yPassed: number;
  readonly a11yTotal: number;
  readonly axeViolationCount: number;
  readonly probeError: string | null;
}

interface CandidateScore {
  readonly condition: ConditionId;
  readonly task: TaskId;
  readonly candidatePath: string;
  readonly functionalPassed: number;
  readonly functionalTotal: number;
  readonly a11yPassed: number;
  readonly a11yTotal: number;
  readonly axeViolationCount: number;
  readonly typeErrorCount: number;
  readonly lintViolationCount: number;
  readonly nonMigrationLintCount: number;
  readonly lintRuleCounts: Readonly<Record<string, number>>;
  readonly linesOfCode: number;
  readonly breakdown: {
    readonly functional: number;
    readonly accessibility: number;
    readonly typecheck: number;
    readonly giwaLint: number;
  };
  readonly totalScore: number;
  readonly probeError: string | null;
}

interface ConditionSummary {
  readonly condition: ConditionId;
  readonly label: string;
  readonly meanScore: number;
  readonly meanFunctionalScore: number;
  readonly meanAccessibilityScore: number;
  readonly meanTypecheckScore: number;
  readonly meanGiwaLintScore: number;
  readonly totalTypeErrors: number;
  readonly totalLintViolations: number;
  readonly totalNonMigrationLintViolations: number;
  readonly totalAxeViolations: number;
  readonly totalLinesOfCode: number;
  readonly functionalPassRate: number;
}

interface EvalResults {
  readonly evalName: string;
  readonly criteriaVersion: string;
  readonly judgeSha256: string;
  readonly candidates: readonly CandidateScore[];
  readonly summaries: readonly ConditionSummary[];
  readonly guardChecks: {
    readonly passed: boolean;
    readonly guardRegressions: number;
    readonly failures: readonly string[];
  };
}

const CONDITIONS: readonly ConditionId[] = ["cond-a", "cond-b", "cond-c"];
const TASKS: readonly TaskId[] = ["task-1", "task-2", "task-3", "task-4", "task-5"];
const FALLBACK_TEST_COUNTS: Readonly<
  Record<TaskId, { readonly func: number; readonly a11y: number }>
> = {
  "task-1": { func: 4, a11y: 1 },
  "task-2": { func: 4, a11y: 1 },
  "task-3": { func: 3, a11y: 1 },
  "task-4": { func: 4, a11y: 1 },
  "task-5": { func: 3, a11y: 1 },
};

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "../..");
const CRITERIA_PATH = path.join(SCRIPT_DIR, "judge-criteria.json");
const SCORES_PATH = path.join(SCRIPT_DIR, "results/scores.json");
const RESULTS_MD_PATH = path.join(SCRIPT_DIR, "RESULTS.md");

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function assertFrozenCriteria(): { readonly criteria: JudgeCriteria; readonly sha256: string } {
  const raw = readFileSync(CRITERIA_PATH, "utf8");
  const actualSha = createHash("sha256").update(raw).digest("hex");
  if (actualSha !== FROZEN_JUDGE_SHA256) {
    throw new Error(
      `FROZEN JUDGE TAMPER DETECTED: expected SHA-256 ${FROZEN_JUDGE_SHA256}, got ${actualSha}. Aborting evaluation.`,
    );
  }
  const parsed = JSON.parse(raw) as JudgeCriteria;
  return { criteria: parsed, sha256: actualSha };
}

function loadCompilerOptions(): ts.CompilerOptions {
  const tsconfigPath = path.join(REPO_ROOT, "tsconfig.json");
  const configFile = ts.readConfigFile(tsconfigPath, (filePath) => ts.sys.readFile(filePath));
  if (configFile.error) {
    throw new Error(
      `Failed to read tsconfig.json: ${ts.flattenDiagnosticMessageText(configFile.error.messageText, "\n")}`,
    );
  }
  const parsed = ts.parseJsonConfigFileContent(configFile.config, ts.sys, REPO_ROOT);
  return parsed.options;
}

type TypeErrorCounter = (candidateAbsPath: string) => number;

function createTypeErrorCounter(options: ts.CompilerOptions): TypeErrorCounter {
  const host = ts.createCompilerHost(options);
  const sharedSourceFiles = new Map<string, ts.SourceFile>();
  const originalGetSourceFile = host.getSourceFile.bind(host);
  const canonicalize = (fileName: string): string =>
    host.getCanonicalFileName(path.resolve(fileName));
  const candidateDirPrefix = `${canonicalize(path.join(REPO_ROOT, "evals/agent-readiness/candidates"))}${path.sep}`;
  const isCandidateFile = (canonicalPath: string): boolean =>
    canonicalPath.startsWith(candidateDirPrefix);

  host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
    const canonicalPath = canonicalize(fileName);
    const candidateFile = isCandidateFile(canonicalPath);
    if (!candidateFile && !shouldCreateNewSourceFile) {
      const cached = sharedSourceFiles.get(canonicalPath);
      if (cached) return cached;
    }
    const sourceFile = originalGetSourceFile(
      fileName,
      languageVersion,
      onError,
      shouldCreateNewSourceFile,
    );
    if (!candidateFile && sourceFile) {
      sharedSourceFiles.set(canonicalPath, sourceFile);
    }
    return sourceFile;
  };

  const viteEnvPath = path.join(REPO_ROOT, "src/vite-env.d.ts");
  let previousProgram: ts.Program | undefined;

  return (candidateAbsPath: string): number => {
    if (!existsSync(candidateAbsPath)) {
      return 1;
    }
    const files = existsSync(viteEnvPath) ? [candidateAbsPath, viteEnvPath] : [candidateAbsPath];
    const program = ts.createProgram(files, options, host, previousProgram);
    previousProgram = program;
    const sourceFile = program.getSourceFile(candidateAbsPath);
    const diagnostics = ts.getPreEmitDiagnostics(program, sourceFile);
    return diagnostics.length;
  };
}

function countLinesOfCode(source: string): number {
  return source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0).length;
}

interface VitestAssertion {
  readonly title?: string;
  readonly status?: string;
  readonly failureMessages?: readonly string[];
}

interface VitestSuite {
  readonly name?: string;
  readonly status?: string;
  readonly message?: string;
  readonly assertionResults?: readonly VitestAssertion[];
}

interface VitestJsonReport {
  readonly testResults?: readonly VitestSuite[];
}

function makeFallbackErrorOutcome(
  fallback: { readonly func: number; readonly a11y: number },
  probeError: string,
): ProbeOutcome {
  return {
    functionalPassed: 0,
    functionalTotal: fallback.func,
    a11yPassed: 0,
    a11yTotal: fallback.a11y,
    axeViolationCount: fallback.a11y,
    probeError,
  };
}

function parseSuiteOutcome(
  suite: VitestSuite | undefined,
  candidateRel: string,
  fallback: { readonly func: number; readonly a11y: number },
): ProbeOutcome {
  if (!suite) {
    return makeFallbackErrorOutcome(fallback, `Zero probe assertions ran for ${candidateRel}`);
  }

  const suiteErrors: string[] = [];
  if (suite.status === "failed" && (suite.assertionResults?.length ?? 0) === 0) {
    suiteErrors.push(suite.message ?? "Suite transform or import failure");
  }

  const assertions = suite.assertionResults ?? [];
  if (assertions.length === 0) {
    return makeFallbackErrorOutcome(
      fallback,
      suiteErrors.join(" | ") || `Zero probe assertions ran for ${candidateRel}`,
    );
  }

  let functionalPassed = 0;
  let functionalTotal = 0;
  let a11yPassed = 0;
  let a11yTotal = 0;
  let axeViolationCount = 0;

  for (const assertion of assertions) {
    const title = assertion.title ?? "";
    const passed = assertion.status === "passed";
    if (title.startsWith("[a11y]")) {
      a11yTotal += 1;
      if (passed) {
        a11yPassed += 1;
      } else {
        const joined = (assertion.failureMessages ?? []).join("\n");
        const match = /AXE_VIOLATION_COUNT:(\d+)/.exec(joined);
        axeViolationCount += match?.[1] ? Number(match[1]) : 1;
      }
    } else {
      functionalTotal += 1;
      if (passed) {
        functionalPassed += 1;
      }
    }
  }

  return {
    functionalPassed,
    functionalTotal,
    a11yPassed,
    a11yTotal,
    axeViolationCount,
    probeError: suiteErrors.length > 0 ? suiteErrors.join(" | ") : null,
  };
}

async function runConditionProbes(
  condition: ConditionId,
): Promise<ReadonlyMap<TaskId, ProbeOutcome>> {
  const outcomes = new Map<TaskId, ProbeOutcome>();
  const presentTasks: TaskId[] = [];

  for (const task of TASKS) {
    const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
    const candidateAbs = path.join(REPO_ROOT, candidateRel);
    if (!existsSync(candidateAbs)) {
      outcomes.set(
        task,
        makeFallbackErrorOutcome(
          FALLBACK_TEST_COUNTS[task],
          `Missing candidate file: ${candidateRel}`,
        ),
      );
    } else {
      presentTasks.push(task);
    }
  }

  if (presentTasks.length === 0) {
    return outcomes;
  }

  let tempDir: string | undefined;

  try {
    tempDir = mkdtempSync(path.join(tmpdir(), "giwa-eval-probe-"));
    const configFile = path.join(tempDir, `${condition}.config.mjs`);
    const outputFile = path.join(tempDir, `${condition}.json`);
    const vpBin = path.join(REPO_ROOT, "node_modules/.bin/vp");
    const includeFiles = presentTasks.map(
      (task) => `evals/agent-readiness/probes/${task}.probe.tsx`,
    );
    const maxWorkers = Math.max(1, Math.min(presentTasks.length, availableParallelism()));

    const configSource = [
      'import path from "node:path";',
      `const REPO_ROOT = ${JSON.stringify(REPO_ROOT)};`,
      `const CONDITION = ${JSON.stringify(condition)};`,
      "export default {",
      "  plugins: [",
      "    {",
      '      name: "giwa-eval-candidate-resolver",',
      '      enforce: "pre",',
      "      resolveId(source, importer) {",
      '        if (source !== "@eval-candidate" || !importer) return null;',
      '        const cleanImporter = importer.split("?")[0] ?? importer;',
      "        const match = /(?:^|[\\\\/])(task-\\d+)\\.probe\\.tsx$/.exec(cleanImporter);",
      "        if (!match?.[1]) return null;",
      '        return path.join(REPO_ROOT, "evals/agent-readiness/candidates", CONDITION, `${match[1]}.tsx`);',
      "      },",
      "    },",
      "  ],",
      "  test: {",
      "    isolate: true,",
      `    maxWorkers: ${maxWorkers},`,
      `    fileParallelism: ${maxWorkers > 1},`,
      '    environment: "jsdom",',
      `    setupFiles: [${JSON.stringify(path.join(REPO_ROOT, "tests/setup.ts"))}],`,
      `    include: ${JSON.stringify(includeFiles)},`,
      "  },",
      "};",
      "",
    ].join("\n");

    writeFileSync(configFile, configSource, "utf8");

    let execErrorDetail: string | null = null;
    try {
      await execFileAsync(
        vpBin,
        ["test", "--config", configFile, "--reporter=json", `--outputFile=${outputFile}`],
        {
          cwd: REPO_ROOT,
          maxBuffer: 10 * 1024 * 1024,
          timeout: 180_000,
        },
      );
    } catch (error: unknown) {
      // Non-zero exit is expected whenever any test assertion inside a probe fails.
      if (error instanceof Error) {
        const execStdout =
          "stdout" in error && typeof error.stdout === "string" ? error.stdout.trim() : "";
        execErrorDetail = execStdout ? `${error.message} | ${execStdout}` : error.message;
      } else {
        execErrorDetail = String(error);
      }
    }

    if (!existsSync(outputFile)) {
      const detailSuffix = execErrorDetail ? ` (${execErrorDetail})` : "";
      for (const task of presentTasks) {
        const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
        outcomes.set(
          task,
          makeFallbackErrorOutcome(
            FALLBACK_TEST_COUNTS[task],
            `Vitest did not emit JSON report for ${candidateRel}${detailSuffix}`,
          ),
        );
      }
      return outcomes;
    }

    const parsedReport: unknown = JSON.parse(readFileSync(outputFile, "utf8"));
    const report: VitestJsonReport | null =
      typeof parsedReport === "object" && parsedReport !== null && !Array.isArray(parsedReport)
        ? (parsedReport as VitestJsonReport)
        : null;
    if (!report) {
      for (const task of presentTasks) {
        const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
        outcomes.set(
          task,
          makeFallbackErrorOutcome(
            FALLBACK_TEST_COUNTS[task],
            `Invalid JSON report shape emitted for ${candidateRel}`,
          ),
        );
      }
      return outcomes;
    }

    const suiteByTask = new Map<TaskId, VitestSuite>();
    for (const suite of report.testResults ?? []) {
      const cleanName = (suite.name ?? "").split("?")[0] ?? suite.name ?? "";
      const match = /(?:^|[\\/])(task-\d+)\.probe\.tsx$/.exec(cleanName);
      if (match?.[1] && isTaskId(match[1])) {
        suiteByTask.set(match[1], suite);
      }
    }

    for (const task of presentTasks) {
      const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
      outcomes.set(
        task,
        parseSuiteOutcome(suiteByTask.get(task), candidateRel, FALLBACK_TEST_COUNTS[task]),
      );
    }

    return outcomes;
  } finally {
    if (tempDir) {
      rmSync(tempDir, { recursive: true, force: true });
    }
  }
}

function scoreCandidate(
  condition: ConditionId,
  task: TaskId,
  criteria: JudgeCriteria,
  typeErrorCount: number,
  probe: ProbeOutcome,
): CandidateScore {
  const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
  const candidateAbs = path.join(REPO_ROOT, candidateRel);
  const source = existsSync(candidateAbs) ? readFileSync(candidateAbs, "utf8") : "";

  const diagnostics = source.length > 0 ? lintText(source, candidateRel) : [];
  const lintRuleCounts: Record<string, number> = {};
  let nonMigrationLintCount = 0;

  for (const diag of diagnostics) {
    lintRuleCounts[diag.ruleId] = (lintRuleCounts[diag.ruleId] ?? 0) + 1;
    if (!criteria.scoring.nonMigrationExcludedRuleIds.includes(diag.ruleId)) {
      nonMigrationLintCount += 1;
    }
  }

  const linesOfCode = countLinesOfCode(source);

  const weights = criteria.scoring.weights;
  const penalties = criteria.scoring.penalties;

  const functionalScore =
    probe.functionalTotal > 0
      ? round2((probe.functionalPassed / probe.functionalTotal) * weights.functional)
      : 0;
  const accessibilityScore =
    probe.a11yTotal > 0 ? round2((probe.a11yPassed / probe.a11yTotal) * weights.accessibility) : 0;
  const typecheckScore = Math.max(
    0,
    weights.typecheck - typeErrorCount * penalties.typeErrorPenalty,
  );
  const giwaLintScore = Math.max(
    0,
    weights.giwaLint - diagnostics.length * penalties.giwaLintViolationPenalty,
  );
  const totalScore = round2(functionalScore + accessibilityScore + typecheckScore + giwaLintScore);

  return {
    condition,
    task,
    candidatePath: candidateRel,
    functionalPassed: probe.functionalPassed,
    functionalTotal: probe.functionalTotal,
    a11yPassed: probe.a11yPassed,
    a11yTotal: probe.a11yTotal,
    axeViolationCount: probe.axeViolationCount,
    typeErrorCount,
    lintViolationCount: diagnostics.length,
    nonMigrationLintCount,
    lintRuleCounts,
    linesOfCode,
    breakdown: {
      functional: functionalScore,
      accessibility: accessibilityScore,
      typecheck: typecheckScore,
      giwaLint: giwaLintScore,
    },
    totalScore,
    probeError: probe.probeError,
  };
}

function summarizeConditions(
  candidates: readonly CandidateScore[],
  criteria: JudgeCriteria,
): readonly ConditionSummary[] {
  return CONDITIONS.map((condition) => {
    const items = candidates.filter((item) => item.condition === condition);
    const count = items.length || 1;
    const sum = (picker: (item: CandidateScore) => number): number =>
      items.reduce((acc, item) => acc + picker(item), 0);

    const funcPassed = sum((item) => item.functionalPassed);
    const funcTotal = sum((item) => item.functionalTotal) || 1;

    return {
      condition,
      label: criteria.conditions[condition].label,
      meanScore: round2(sum((item) => item.totalScore) / count),
      meanFunctionalScore: round2(sum((item) => item.breakdown.functional) / count),
      meanAccessibilityScore: round2(sum((item) => item.breakdown.accessibility) / count),
      meanTypecheckScore: round2(sum((item) => item.breakdown.typecheck) / count),
      meanGiwaLintScore: round2(sum((item) => item.breakdown.giwaLint) / count),
      totalTypeErrors: sum((item) => item.typeErrorCount),
      totalLintViolations: sum((item) => item.lintViolationCount),
      totalNonMigrationLintViolations: sum((item) => item.nonMigrationLintCount),
      totalAxeViolations: sum((item) => item.axeViolationCount),
      totalLinesOfCode: sum((item) => item.linesOfCode),
      functionalPassRate: round2(funcPassed / funcTotal),
    };
  });
}

function evaluateGuards(
  candidates: readonly CandidateScore[],
  summaries: readonly ConditionSummary[],
  criteria: JudgeCriteria,
): {
  readonly passed: boolean;
  readonly guardRegressions: number;
  readonly failures: readonly string[];
} {
  const failures: string[] = [];
  const condA = summaries.find((item) => item.condition === "cond-a");
  const condB = summaries.find((item) => item.condition === "cond-b");
  const condC = summaries.find((item) => item.condition === "cond-c");

  if (!condA || !condB || !condC) {
    return { passed: false, guardRegressions: 1, failures: ["Missing condition summary"] };
  }

  if (condC.totalTypeErrors > criteria.guards.condCMaxTypeErrors) {
    failures.push(
      `cond-c type errors ${condC.totalTypeErrors} > ${criteria.guards.condCMaxTypeErrors}`,
    );
  }
  if (condC.totalLintViolations > criteria.guards.condCMaxLintViolations) {
    failures.push(
      `cond-c lint violations ${condC.totalLintViolations} > ${criteria.guards.condCMaxLintViolations}`,
    );
  }
  if (condC.totalAxeViolations > criteria.guards.condCMaxAxeViolations) {
    failures.push(
      `cond-c axe violations ${condC.totalAxeViolations} > ${criteria.guards.condCMaxAxeViolations}`,
    );
  }
  if (condC.functionalPassRate < criteria.guards.condCMinFunctionalPassRate) {
    failures.push(
      `cond-c functional pass rate ${condC.functionalPassRate} < ${criteria.guards.condCMinFunctionalPassRate}`,
    );
  }
  if (criteria.guards.condCMustBeatCondBMean && !(condC.meanScore > condB.meanScore)) {
    failures.push(`cond-c mean ${condC.meanScore} did not beat cond-b mean ${condB.meanScore}`);
  }
  if (criteria.guards.condCMustBeatCondAMean && !(condC.meanScore > condA.meanScore)) {
    failures.push(`cond-c mean ${condC.meanScore} did not beat cond-a mean ${condA.meanScore}`);
  }
  if (criteria.guards.condCNoTaskDropBelowCondA) {
    for (const task of TASKS) {
      const aTask = candidates.find((c) => c.condition === "cond-a" && c.task === task);
      const cTask = candidates.find((c) => c.condition === "cond-c" && c.task === task);
      if (aTask && cTask && cTask.breakdown.functional < aTask.breakdown.functional) {
        failures.push(
          `cond-c functional drop on ${task}: ${cTask.breakdown.functional} < cond-a ${aTask.breakdown.functional}`,
        );
      }
    }
  }

  return {
    passed: failures.length === 0,
    guardRegressions: failures.length,
    failures,
  };
}

function renderResultsMarkdown(results: EvalResults): string {
  const condA = results.summaries.find((s) => s.condition === "cond-a");
  const condB = results.summaries.find((s) => s.condition === "cond-b");
  const condC = results.summaries.find((s) => s.condition === "cond-c");

  const lines: string[] = [
    "# Giwa Agent-Readiness Eval Results",
    "",
    `- **Eval**: \`${results.evalName}\` (criteria \`v${results.criteriaVersion}\`)`,
    `- **Frozen Judge SHA-256**: \`${results.judgeSha256}\``,
    `- **Runs**: 15 paired fresh-context candidates (5 tasks × 3 conditions)`,
    `- **Guard Regressions**: ${results.guardChecks.guardRegressions} (${results.guardChecks.passed ? "PASS" : "FAIL"})`,
    "",
    "## Summary by Condition",
    "",
    "| Condition | Description | Mean Score (/100) | Functional (/35) | A11y (/25) | Typecheck (/15) | Giwa Lint (/25) | Non-Migration Lint | Axe Violations | Total LOC |",
    "| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];

  for (const summary of results.summaries) {
    lines.push(
      `| \`${summary.condition}\` | ${summary.label} | **${summary.meanScore.toFixed(2)}** | ${summary.meanFunctionalScore.toFixed(2)} | ${summary.meanAccessibilityScore.toFixed(2)} | ${summary.meanTypecheckScore.toFixed(2)} | ${summary.meanGiwaLintScore.toFixed(2)} | ${summary.totalNonMigrationLintViolations} | ${summary.totalAxeViolations} | ${summary.totalLinesOfCode} |`,
    );
  }

  lines.push(
    "",
    "## Ablation Deltas",
    "",
    `- **Condition C vs Condition A (Full Agent-Ready Giwa vs Raw Todae)**: \`${condA && condC ? (condC.meanScore - condA.meanScore >= 0 ? "+" : "") + (condC.meanScore - condA.meanScore).toFixed(2) : "n/a"}\` points`,
    `- **Condition C vs Condition B (Agent Surfaces vs Types-Only Giwa)**: \`${condB && condC ? (condC.meanScore - condB.meanScore >= 0 ? "+" : "") + (condC.meanScore - condB.meanScore).toFixed(2) : "n/a"}\` points`,
    `- **Condition B vs Condition A (Component Wrappers Alone vs Raw Todae)**: \`${condA && condB ? (condB.meanScore - condA.meanScore >= 0 ? "+" : "") + (condB.meanScore - condA.meanScore).toFixed(2) : "n/a"}\` points`,
    "",
    "## Per-Task Breakdown",
    "",
    "| Task | Condition | Total | Functional | A11y | TS Errors | Giwa Lint | Non-Migration Lint | Axe Violations | LOC |",
    "| --- | --- | ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |",
  );

  for (const item of results.candidates) {
    lines.push(
      `| \`${item.task}\` | \`${item.condition}\` | ${item.totalScore.toFixed(2)} | ${item.functionalPassed}/${item.functionalTotal} (${item.breakdown.functional.toFixed(2)}) | ${item.a11yPassed}/${item.a11yTotal} (${item.breakdown.accessibility.toFixed(2)}) | ${item.typeErrorCount} | ${item.lintViolationCount} | ${item.nonMigrationLintCount} | ${item.axeViolationCount} | ${item.linesOfCode} |`,
    );
  }

  if (results.guardChecks.failures.length > 0) {
    lines.push("", "## Guard Failures", "");
    for (const failure of results.guardChecks.failures) {
      lines.push(`- ${failure}`);
    }
  }

  lines.push("");
  return lines.join("\n");
}

async function evaluateAll(criteria: JudgeCriteria, sha256: string): Promise<EvalResults> {
  const compilerOptions = loadCompilerOptions();
  const countTypeErrors = createTypeErrorCounter(compilerOptions);
  const typeErrorCounts = new Map<string, number>();

  for (const condition of CONDITIONS) {
    for (const task of TASKS) {
      const candidateAbs = path.join(
        REPO_ROOT,
        `evals/agent-readiness/candidates/${condition}/${task}.tsx`,
      );
      typeErrorCounts.set(`${condition}/${task}`, countTypeErrors(candidateAbs));
    }
  }

  const conditionOutcomes = new Map<ConditionId, ReadonlyMap<TaskId, ProbeOutcome>>();
  for (const condition of CONDITIONS) {
    conditionOutcomes.set(condition, await runConditionProbes(condition));
  }

  const candidates: CandidateScore[] = [];
  for (const condition of CONDITIONS) {
    const outcomes = conditionOutcomes.get(condition);
    for (const task of TASKS) {
      const candidateRel = `evals/agent-readiness/candidates/${condition}/${task}.tsx`;
      const probe =
        outcomes?.get(task) ??
        makeFallbackErrorOutcome(
          FALLBACK_TEST_COUNTS[task],
          `Zero probe assertions ran for ${candidateRel}`,
        );
      const typeErrorCount = typeErrorCounts.get(`${condition}/${task}`) ?? 1;
      candidates.push(scoreCandidate(condition, task, criteria, typeErrorCount, probe));
    }
  }

  candidates.sort((left, right) => {
    const condOrder = CONDITIONS.indexOf(left.condition) - CONDITIONS.indexOf(right.condition);
    if (condOrder !== 0) return condOrder;
    return TASKS.indexOf(left.task) - TASKS.indexOf(right.task);
  });

  const summaries = summarizeConditions(candidates, criteria);
  const guardChecks = evaluateGuards(candidates, summaries, criteria);

  return {
    evalName: criteria.evalName,
    criteriaVersion: criteria.version,
    judgeSha256: sha256,
    candidates,
    summaries,
    guardChecks,
  };
}

async function main(): Promise<void> {
  const args = new Set(process.argv.slice(2));
  const { criteria, sha256 } = assertFrozenCriteria();

  if (args.has("--run")) {
    const results = await evaluateAll(criteria, sha256);
    mkdirSync(path.dirname(SCORES_PATH), { recursive: true });
    writeFileSync(SCORES_PATH, `${JSON.stringify(results, null, 2)}\n`, "utf8");
    writeFileSync(RESULTS_MD_PATH, renderResultsMarkdown(results), "utf8");
    console.log(
      JSON.stringify(
        {
          judgeSha256: sha256,
          summaries: results.summaries.map((s) => ({
            condition: s.condition,
            meanScore: s.meanScore,
            totalLintViolations: s.totalLintViolations,
            totalNonMigrationLintViolations: s.totalNonMigrationLintViolations,
            totalAxeViolations: s.totalAxeViolations,
            totalLinesOfCode: s.totalLinesOfCode,
          })),
          guardChecks: results.guardChecks,
        },
        null,
        2,
      ),
    );
    if (!results.guardChecks.passed) {
      process.exitCode = 1;
    }
    return;
  }

  if (args.has("--verify-results")) {
    if (!existsSync(SCORES_PATH)) {
      throw new Error(`Missing recorded results at ${SCORES_PATH}. Run with --run first.`);
    }
    const recordedRaw = readFileSync(SCORES_PATH, "utf8");
    const recorded = JSON.parse(recordedRaw) as EvalResults;
    if (recorded.judgeSha256 !== sha256) {
      throw new Error(
        `Recorded judgeSha256 ${recorded.judgeSha256} does not match frozen SHA-256 ${sha256}`,
      );
    }

    const recomputed = await evaluateAll(criteria, sha256);
    const mismatches: string[] = [];

    if (recorded.candidates.length !== recomputed.candidates.length) {
      mismatches.push(
        `Candidate count mismatch: recorded=${recorded.candidates.length} vs recomputed=${recomputed.candidates.length}`,
      );
    }

    for (const fresh of recomputed.candidates) {
      const prev = recorded.candidates.find(
        (item) => item.condition === fresh.condition && item.task === fresh.task,
      );
      if (!prev) {
        mismatches.push(`Missing recorded candidate ${fresh.condition}/${fresh.task}`);
        continue;
      }
      if (
        prev.totalScore !== fresh.totalScore ||
        prev.functionalPassed !== fresh.functionalPassed ||
        prev.a11yPassed !== fresh.a11yPassed ||
        prev.typeErrorCount !== fresh.typeErrorCount ||
        prev.lintViolationCount !== fresh.lintViolationCount ||
        prev.nonMigrationLintCount !== fresh.nonMigrationLintCount ||
        prev.axeViolationCount !== fresh.axeViolationCount ||
        prev.linesOfCode !== fresh.linesOfCode
      ) {
        mismatches.push(
          `Drift in ${fresh.condition}/${fresh.task}: recorded=${JSON.stringify(prev)} vs fresh=${JSON.stringify(fresh)}`,
        );
      }
    }

    if (
      recorded.guardChecks.passed !== recomputed.guardChecks.passed ||
      recorded.guardChecks.failures.length !== recomputed.guardChecks.failures.length ||
      recorded.guardChecks.failures.some(
        (failure, index) => failure !== recomputed.guardChecks.failures[index],
      )
    ) {
      mismatches.push(
        `Guard check drift: recorded=${JSON.stringify(recorded.guardChecks)} vs fresh=${JSON.stringify(recomputed.guardChecks)}`,
      );
    }

    if (mismatches.length > 0) {
      throw new Error(`Deterministic verify-results failed:\n${mismatches.join("\n")}`);
    }
    if (args.has("--assert-guards") && !recomputed.guardChecks.passed) {
      throw new Error(
        `Guard regression gate failed: ${recomputed.guardChecks.failures.join("; ")}`,
      );
    }

    console.log(
      `[eval:verify] OK judgeSha256=${sha256} candidates=${recomputed.candidates.length} guardChecks.passed=${String(recomputed.guardChecks.passed)} guardFailures=${recomputed.guardChecks.failures.length}`,
    );
    if (!recomputed.guardChecks.passed) {
      console.log(
        `[eval:verify] Recorded honest baseline guard findings (${recomputed.guardChecks.failures.length}):\n- ${recomputed.guardChecks.failures.join("\n- ")}`,
      );
    }
    return;
  }

  throw new Error(
    "Usage: node evals/agent-readiness/judge.ts [--run | --verify-results [--assert-guards]]",
  );
}

await main();
