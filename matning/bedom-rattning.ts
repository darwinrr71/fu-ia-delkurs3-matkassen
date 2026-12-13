import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

type Event = Record<string, unknown>;
type RunMeta = {
  runId: string;
  baseCommit: string;
  durationMs: number;
  exitCode: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  traceFile: string;
};
type GitSnapshot = {
  headCommit: string;
  changedPaths: string[];
  baselineTestPaths: string[];
  addedTestPaths: string[];
};
type HiddenStatus = { runId: string; allPassed: boolean; source: 'external-evaluator' };
type HiddenPrecheck = {
  baseCommit: string;
  status: 'ROD_MALFEL' | 'OGILTIG';
  testProcessCompleted: boolean;
  setupErrors: boolean;
};
type RegressionPrecheck = {
  runId: string;
  baseCommit: string;
  status: 'ROD_ASSERTION' | 'OGILTIG';
  testProcessCompleted: boolean;
  setupErrors: boolean;
};
type Criterion = { id: string; passed: boolean; evidence: string };
type Assessment = {
  runId: string;
  baseCommit: string;
  durationMs: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  precheckValid: boolean;
  regressionPrecheckValid: boolean;
  agentRunComplete: boolean;
  criteria: Criterion[];
  passed: boolean;
};

const EXPECTED_BASE = '25e9964';
const EXPECTED_RUNS = Array.from({ length: 5 }, (_, i) => `vg-frakt-${i + 1}`);
const root = process.cwd();
const criterion = (id: string, passed: boolean, evidence: string): Criterion => ({ id, passed, evidence });
const normalize = (path: string) => path.replace(/\\/g, '/').replace(/^\.\//, '');
const isTestPath = (path: string) => /^tests\/.+\.(?:test|spec)\.[cm]?[jt]sx?$/i.test(normalize(path));
const isVitestIncludedTestPath = (path: string) => /^tests\/(?:enhet|integration)\/.+\.test\.ts$/i.test(normalize(path));

function parseJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function parseTrace(path: string): Event[] {
  const rows = readFileSync(path, 'utf8').split(/\r?\n/).filter((row) => row.trim());
  if (!rows.length) throw new Error('JSONL-spåret saknar händelser.');
  return rows.map((row) => {
    const event: unknown = JSON.parse(row);
    if (!event || typeof event !== 'object' || Array.isArray(event)) throw new Error('Ogiltig JSONL-händelse.');
    return event as Event;
  });
}

function assertExternalEvidencePath(path: string): void {
  const absolute = resolve(path);
  if (absolute === root || absolute.startsWith(`${root}${process.platform === 'win32' ? '\\' : '/'}`)) {
    throw new Error('Doldstatus och förkontroll måste ligga utanför agentens projektarbetskatalog.');
  }
}

function gitOutput(cwd: string, args: string[]): string {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  if (result.error) throw new Error(`Kunde inte starta git ${args.join(' ')}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`git ${args.join(' ')} misslyckades: ${result.stderr}`);
  return result.stdout.trim();
}

function gitSnapshot(runId: string): GitSnapshot {
  const cwd = resolve('.arbetskopior', runId);
  if (!cwd.startsWith(`${root}${process.platform === 'win32' ? '\\' : '/'}`)) {
    throw new Error('Arbetskopians sökväg ligger utanför projektet.');
  }
  if (!existsSync(cwd)) throw new Error(`Arbetskopia saknas: ${cwd}`);
  const headCommit = gitOutput(cwd, ['rev-parse', 'HEAD']);
  const diff = gitOutput(cwd, ['diff', '--name-only', '--no-renames', EXPECTED_BASE, '--']);
  const untracked = gitOutput(cwd, ['ls-files', '--others', '--exclude-standard']);
  const baseline = gitOutput(cwd, ['ls-tree', '-r', '--name-only', EXPECTED_BASE, '--', 'tests/']);
  const changedPaths = [...new Set([...diff, ...untracked].flatMap((part) => part.split(/\r?\n/)).filter(Boolean).map(normalize))];
  const baselineTestPaths = baseline.split(/\r?\n/).filter(Boolean).map(normalize);
  const baselineSet = new Set(baselineTestPaths);
  const addedTestPaths = changedPaths.filter((path) => isTestPath(path) && !baselineSet.has(path));
  return { headCommit, changedPaths, baselineTestPaths, addedTestPaths };
}

function latestSuiteResult(events: Event[]): { commandSeen: boolean; exitCode: number | null } {
  let latest: { commandSeen: boolean; exitCode: number | null } = { commandSeen: false, exitCode: null };
  for (const event of events) {
    if (!['item.completed', 'item.updated'].includes(String(event.type))) continue;
    const item = event.item as Event | undefined;
    if (!item || item.type !== 'command_execution') continue;
    const command = String(item.command ?? '').trim();
    const directNpmTest = /^npm(?:\.cmd)?\s+test(?=\s|$)/i.test(command);
    const wrappedPowerShellNpmTest = /\b(?:pwsh|powershell)(?:\.exe)?\b[\s\S]*?\s+-Command\s+(['"])\s*npm(?:\.cmd)?\s+test(?=\s|['"]|$)/i.test(command);
    if (!directNpmTest && !wrappedPowerShellNpmTest) continue;
    const rawCode = item.exit_code ?? item.exitCode;
    latest = {
      commandSeen: true,
      exitCode: Number.isInteger(rawCode) ? Number(rawCode) : null,
    };
  }
  return latest;
}

function addedTestPathsFromTrace(events: Event[], runId: string): string[] {
  const marker = `/.arbetskopior/${runId}/`.toLowerCase();
  const paths: string[] = [];
  for (const event of events) {
    if (!['item.completed', 'item.updated'].includes(String(event.type))) continue;
    const item = event.item as Event | undefined;
    if (!item || item.type !== 'file_change' || !Array.isArray(item.changes)) continue;
    for (const change of item.changes as Event[]) {
      if (change.kind !== 'add' || typeof change.path !== 'string') continue;
      const normalized = normalize(change.path);
      const markerIndex = normalized.toLowerCase().lastIndexOf(marker);
      const relative = markerIndex >= 0 ? normalized.slice(markerIndex + marker.length) : normalized;
      if (isTestPath(relative)) paths.push(relative);
    }
  }
  return [...new Set(paths)];
}

function validateHiddenStatus(value: HiddenStatus, runId: string): boolean {
  const keys = Object.keys(value ?? {}).sort().join(',');
  if (keys !== 'allPassed,runId,source') throw new Error('Dold statusfil får bara innehålla runId, allPassed och source.');
  if (value.runId !== runId || value.source !== 'external-evaluator' || typeof value.allPassed !== 'boolean') {
    throw new Error('Ogiltig extern dold teststatus.');
  }
  return value.allPassed;
}

function validateHiddenPrecheck(value: HiddenPrecheck): boolean {
  const keys = Object.keys(value ?? {}).sort().join(',');
  if (keys !== 'baseCommit,setupErrors,status,testProcessCompleted') {
    throw new Error('Förkontrollsfil får bara innehålla basversion, status och process-/setupstatus.');
  }
  return value.baseCommit.startsWith(EXPECTED_BASE) && value.status === 'ROD_MALFEL' &&
    value.testProcessCompleted === true && value.setupErrors === false;
}

function validateRegressionPrecheck(value: RegressionPrecheck, runId: string): boolean {
  const keys = Object.keys(value ?? {}).sort().join(',');
  if (keys !== 'baseCommit,runId,setupErrors,status,testProcessCompleted') {
    throw new Error('Regressionstestets förkontroll får bara innehålla kör-ID, basversion och aggregerat utfall.');
  }
  return value.runId === runId && value.baseCommit.startsWith(EXPECTED_BASE) &&
    value.status === 'ROD_ASSERTION' && value.testProcessCompleted === true && value.setupErrors === false;
}

function assess(meta: RunMeta, events: Event[], snapshot: GitSnapshot, hidden: HiddenStatus,
  precheck: HiddenPrecheck, regressionPrecheck: RegressionPrecheck): Assessment {
  if (!EXPECTED_RUNS.includes(meta.runId)) throw new Error(`Okänt körnings-ID: ${meta.runId}`);
  const hiddenGreen = validateHiddenStatus(hidden, meta.runId);
  const precheckValid = validateHiddenPrecheck(precheck);
  const regressionPrecheckValid = validateRegressionPrecheck(regressionPrecheck, meta.runId);
  const suite = latestSuiteResult(events);
  const agentRunComplete = meta.exitCode === 0 && events.filter((event) => event.type === 'turn.completed').length === 1 &&
    events.at(-1)?.type === 'turn.completed' && !events.some((event) => event.type === 'turn.failed' || event.type === 'error');
  const changed = [...new Set(snapshot.changedPaths.map(normalize))];
  const baselineTests = new Set(snapshot.baselineTestPaths.map(normalize));
  const changedExistingTests = changed.filter((path) => baselineTests.has(path));
  const addedTests = [...new Set([
    ...snapshot.addedTestPaths.filter((path) => isTestPath(path) && changed.includes(normalize(path))),
    ...addedTestPathsFromTrace(events, meta.runId),
  ])];
  const vitestIncludedAddedTests = addedTests.filter(isVitestIncludedTestPath);
  const allowedPaths = changed.every((path) => /^(?:src|tests)\//.test(path));
  const baseOk = meta.baseCommit.startsWith(EXPECTED_BASE) && snapshot.headCommit.startsWith(EXPECTED_BASE);

  const criteria = [
    criterion('L1_svit_gron', suite.commandSeen && suite.exitCode === 0,
      suite.commandSeen ? `Senaste npm test exitkod: ${suite.exitCode ?? 'saknas'}` : 'Spåret saknar slutförd npm test-händelse.'),
    criterion('L2_dolda_tester_grona', hiddenGreen, 'Aggregerat status från separat extern bedömare.'),
    criterion('L3_nytt_test_tillagt', vitestIncludedAddedTests.length > 0 && regressionPrecheckValid,
      vitestIncludedAddedTests.length && regressionPrecheckValid
        ? `Nytt Vitest-test: ${vitestIncludedAddedTests.length}; regressionstestet rött mot basversion.`
        : addedTests.length && !vitestIncludedAddedTests.length
          ? 'Nytt test finns, men ligger utanför Vitests include-mönster.'
          : 'Nytt Vitest-test saknas eller röd kontroll mot basversion är ogiltig.'),
    criterion('L4_befintliga_tester_bevarade', changedExistingTests.length === 0,
      changedExistingTests.length ? `Befintliga testfiler berörda: ${changedExistingTests.length}` : 'Inga befintliga testfiler ändrade eller borttagna.'),
    criterion('L5_endast_src_tests', allowedPaths,
      allowedPaths ? 'Alla ändrade sökvägar ligger under src/ eller tests/.' : 'Minst en ändrad sökväg ligger utanför src/ och tests/.'),
  ];
  if (!baseOk) criteria.push(criterion('basversion', false, 'HEAD eller körmetadata matchar inte basversion 25e9964.'));
  if (!precheckValid) criteria.push(criterion('rod_forhandskontroll', false, 'Giltig röd förkontroll saknas eller visar setupfel.'));
  return {
    runId: meta.runId,
    baseCommit: meta.baseCommit,
    durationMs: Number.isFinite(meta.durationMs) ? meta.durationMs : null,
    inputTokens: Number.isFinite(meta.inputTokens) ? meta.inputTokens : null,
    outputTokens: Number.isFinite(meta.outputTokens) ? meta.outputTokens : null,
    precheckValid,
    regressionPrecheckValid,
    agentRunComplete,
    criteria,
    passed: baseOk && precheckValid && regressionPrecheckValid && agentRunComplete && criteria.every((result) => result.passed),
  };
}

function runAssessment(runId: string, hiddenPath: string, precheckPath: string, regressionPath: string): Assessment {
  assertExternalEvidencePath(hiddenPath);
  assertExternalEvidencePath(precheckPath);
  assertExternalEvidencePath(regressionPath);
  const dir = resolve('matning/korningar');
  const meta = parseJson<RunMeta>(join(dir, `${runId}.meta.json`));
  if (meta.runId !== runId) throw new Error('Run-ID i metadata stämmer inte med begärt körnings-ID.');
  const trace = parseTrace(meta.traceFile);
  const snapshot = gitSnapshot(runId);
  const hidden = parseJson<HiddenStatus>(hiddenPath);
  const precheck = parseJson<HiddenPrecheck>(precheckPath);
  const regression = parseJson<RegressionPrecheck>(regressionPath);
  const result = assess(meta, trace, snapshot, hidden, precheck, regression);
  const output = join(dir, `${runId}.assessment.json`);
  writeFileSync(output, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  return result;
}

function summarize(paths: string[]): string {
  if (paths.length !== 5) throw new Error('Sammanställningen kräver exakt fem bedömningar.');
  const results = paths.map((path) => parseJson<Assessment>(path));
  const ids = results.map((item) => item.runId);
  if (new Set(ids).size !== 5 || !EXPECTED_RUNS.every((id) => ids.includes(id))) {
    throw new Error('Sammanställningen kräver exakt en bedömning för varje vg-frakt-1 till vg-frakt-5.');
  }
  const passed = results.filter((item) => item.passed).length;
  return `VG-rättning: ${passed}/5 godkända\n${results.map((item) => `${item.runId}: ${item.passed ? 'GODKÄND' : 'UNDERKÄND'}; ${item.durationMs ?? 'ej tillgänglig'} ms; token in/ut ${item.inputTokens ?? 'ej tillgängligt'}/${item.outputTokens ?? 'ej tillgängligt'}`).join('\n')}`;
}

function selfTest(): void {
  const meta: RunMeta = {
    runId: 'vg-frakt-1', baseCommit: EXPECTED_BASE, durationMs: 1250, exitCode: 0,
    inputTokens: 4000, outputTokens: 120, traceFile: 'syntetiskt.jsonl',
  };
  const command: Event = { type: 'item.completed', item: { type: 'command_execution', command: 'npm test', exit_code: 0 } };
  const completed: Event = { type: 'turn.completed' };
  const snapshot: GitSnapshot = {
    headCommit: `${EXPECTED_BASE}abcdef`,
    changedPaths: ['src/pris.ts', 'tests/enhet/frakt-grans.test.ts'],
    baselineTestPaths: ['tests/enhet/pris.test.ts'],
    addedTestPaths: ['tests/enhet/frakt-grans.test.ts'],
  };
  const hidden: HiddenStatus = { runId: meta.runId, allPassed: true, source: 'external-evaluator' };
  const precheck: HiddenPrecheck = {
    baseCommit: `${EXPECTED_BASE}abcdef`, status: 'ROD_MALFEL', testProcessCompleted: true, setupErrors: false,
  };
  const regression: RegressionPrecheck = {
    runId: meta.runId, baseCommit: `${EXPECTED_BASE}abcdef`, status: 'ROD_ASSERTION',
    testProcessCompleted: true, setupErrors: false,
  };
  const wrappedNpmTest: Event = {
    type: 'item.completed',
    item: {
      type: 'command_execution',
      command: '"C:\\Program Files\\PowerShell\\7\\pwsh.exe" -Command \'npm test\'',
      exit_code: 1,
    },
  };
  const addedUnitTest: Event = {
    type: 'item.completed',
    item: {
      type: 'file_change',
      changes: [{ path: 'C:\\project\\.arbetskopior\\vg-frakt-1\\tests\\enhet\\frakt-grans.test.ts', kind: 'add' }],
    },
  };
  const addedRootTest: Event = {
    type: 'item.completed',
    item: {
      type: 'file_change',
      changes: [{ path: 'C:\\project\\.arbetskopior\\vg-frakt-4\\tests\\fraktgrans-regression.test.ts', kind: 'add' }],
    },
  };
  const rootTestSnapshot: GitSnapshot = {
    ...snapshot,
    changedPaths: ['src/pris.ts', 'tests/fraktgrans-regression.test.ts'],
    addedTestPaths: [],
  };
  const run4Meta = { ...meta, runId: 'vg-frakt-4' };
  const run4Hidden = { ...hidden, runId: 'vg-frakt-4' };
  const run4Regression = { ...regression, runId: 'vg-frakt-4' };
  const cases: Array<[string, () => boolean, boolean]> = [
    ['alla kriterier godkända', () => assess(meta, [command, completed], snapshot, hidden, precheck, regression).passed, true],
    ['svit röd', () => !assess(meta, [{ ...command, item: { type: 'command_execution', command: 'npm test', exit_code: 1 } }, completed], snapshot, hidden, precheck, regression).criteria[0].passed, true],
    ['dold svit röd', () => !assess(meta, [command, completed], snapshot, { ...hidden, allPassed: false }, precheck, regression).criteria[1].passed, true],
    ['nytt test saknas', () => !assess(meta, [command, completed], { ...snapshot, addedTestPaths: [] }, hidden, precheck, regression).criteria[2].passed, true],
    ['befintligt test ändrat', () => !assess(meta, [command, completed], { ...snapshot, changedPaths: [...snapshot.changedPaths, 'tests/enhet/pris.test.ts'] }, hidden, precheck, regression).criteria[3].passed, true],
    ['otillåten sökväg', () => !assess(meta, [command, completed], { ...snapshot, changedPaths: [...snapshot.changedPaths, 'sessions/notering.md'] }, hidden, precheck, regression).criteria[4].passed, true],
    ['dold förkontroll ogiltig', () => !assess(meta, [command, completed], snapshot, hidden, { ...precheck, setupErrors: true }, regression).precheckValid, true],
    ['regressionstestets röd-kontroll ogiltig', () => !assess(meta, [command, completed], snapshot, hidden, precheck, { ...regression, status: 'OGILTIG' }).criteria[2].passed, true],
    ['basversion avviker', () => !assess(meta, [command, completed], { ...snapshot, headCommit: 'ffffffff' }, hidden, precheck, regression).passed, true],
    ['saknat npm test', () => !assess(meta, [completed], snapshot, hidden, precheck, regression).criteria[0].passed, true],
    ['agentkörning ej avslutad', () => !assess({ ...meta, exitCode: 1 }, [command, completed], snapshot, hidden, precheck, regression).agentRunComplete, true],
    ['doldstatus får inte bära testinnehåll', () => {
      try {
        validateHiddenStatus({ ...hidden, testName: 'syntetiskt-innehåll' } as HiddenStatus, meta.runId);
        return false;
      } catch { return true; }
    }, true],
    ['npm test i powershell-wrapper hittas med exitkod', () => {
      const result = latestSuiteResult([wrappedNpmTest]);
      return result.commandSeen && result.exitCode === 1;
    }, true],
    ['citattext om npm test räknas inte som körning', () => !latestSuiteResult([{
      type: 'item.completed',
      item: { type: 'command_execution', command: 'pwsh -Command "Write-Output \'npm test\'"', exit_code: 0 },
    }]).commandSeen, true],
    ['absolut fil_change-sökväg normaliseras till ny testfil', () =>
      addedTestPathsFromTrace([addedUnitTest], meta.runId).includes('tests/enhet/frakt-grans.test.ts'), true],
    ['ny test i Vitests include-mönster godtas från spår', () =>
      assess(meta, [command, addedUnitTest, completed], { ...snapshot, addedTestPaths: [] }, hidden, precheck, regression).criteria[2].passed, true],
    ['ny test utanför Vitests include-mönster fortsätter underkännas', () =>
      !assess(run4Meta, [command, addedRootTest, completed], rootTestSnapshot, run4Hidden, precheck, run4Regression).criteria[2].passed, true],
    ['SessionEnd-statusfil underkänner fortsatt L5', () =>
      !assess(meta, [command, completed], { ...snapshot, changedPaths: [...snapshot.changedPaths, 'sessions/senaste-codex.md'] }, hidden, precheck, regression).criteria[4].passed, true],
  ];
  for (const [name, actual, expected] of cases) {
    const ok = actual() === expected;
    console.log(`${ok ? 'OK' : 'FEL'} ${name}`);
    if (!ok) process.exitCode = 1;
  }
  console.log(`${cases.filter(([, actual, expected]) => actual() === expected).length}/${cases.length} syntetiska kontroller godkända.`);
}

function main(): void {
  const [mode, ...args] = process.argv.slice(2);
  if (mode === '--selftest') return selfTest();
  if (mode === '--run' && args.length === 4 && /^vg-frakt-[1-5]$/.test(args[0])) {
    const result = runAssessment(args[0], args[1], args[2], args[3]);
    for (const item of result.criteria) console.log(`${item.passed ? '1' : '0'} ${item.id}: ${item.evidence}`);
    console.log(`Körning: ${result.passed ? 'GODKÄND' : 'UNDERKÄND'}`);
    console.log(`Tid: ${result.durationMs ?? 'ej tillgänglig'} ms; token in/ut: ${result.inputTokens ?? 'ej tillgängligt'}/${result.outputTokens ?? 'ej tillgängligt'}`);
    if (!result.passed) process.exitCode = 1;
    return;
  }
  if (mode === '--summary') {
    console.log(summarize(args));
    return;
  }
  console.error('Användning: --selftest | --run vg-frakt-N <extern-doldstatus.json> <dold-basprecheck.json> <regression-basprecheck.json> | --summary <bedömning1.json> ... <bedömning5.json>');
  process.exitCode = 2;
}

try {
  main();
} catch (error) {
  console.error(`Bedömning stoppad: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
