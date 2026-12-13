import { spawn, spawnSync } from 'node:child_process';
import {
  createWriteStream,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { performance } from 'node:perf_hooks';

type Uppgift = {
  namn: string;
  prompt: string;
  skill: string | null;
  commit: string;
  repetitioner: number;
  model: string;
  reasoning_effort: string;
};
type VgUppgift = {
  namn: string;
  commit: string;
  repetitioner: number;
  model: string;
  reasoning_effort: string;
  sandbox: string;
  prompt: string;
};

const root = process.cwd();
const config = JSON.parse(readFileSync('matning/uppgifter.json', 'utf8')) as Uppgift[];
const skillPath = '.agents/skills/testplan/SKILL.md';
const modelId = 'gpt-6-luna';

function locateCodex(): string {
  const command = spawnSync(
    process.env.ComSpec ?? 'cmd.exe',
    ['/d', '/s', '/c', 'code --locate-extension openai.chatgpt'],
    { encoding: 'utf8', windowsHide: true },
  );
  if (command.error) {
    throw new Error(`Kunde inte köra code --locate-extension: ${command.error.message}`);
  }
  const extension = (command.stdout ?? '').trim();
  const binary = join(extension, 'bin', 'windows-x86_64', 'codex.exe');
  if (command.status !== 0 || !extension || !existsSync(binary)) {
    throw new Error('Kan inte hitta Codex-binären via code --locate-extension openai.chatgpt.');
  }
  return binary;
}

function run(args: string[], cwd = root): void {
  const r = spawnSync('git', args, { cwd, encoding: 'utf8', windowsHide: true });
  if (r.error) throw new Error(`Kunde inte starta git ${args.join(' ')}: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} misslyckades: ${r.stderr}`);
}

function prepare(task: Uppgift, index: number): string {
  const name = `${task.namn}-${index}`;
  const target = resolve('.arbetskopior', name);
  if (target.startsWith(root) === false) throw new Error('Körkopian hamnar utanför projektet.');
  if (existsSync(target)) throw new Error(`Körkopian finns redan; avbryter utan att radera den: ${target}`);
  run(['worktree', 'add', '--detach', target, task.commit]);
  const skill = join(target, skillPath);
  if (task.skill === null && existsSync(skill)) rmSync(skill);
  if (task.skill === null) {
    rmSync(join(target, 'matning'), { recursive: true, force: true });
    for (const file of ['sessions/19-matning-design.md', 'sessions/20-matning-verktyg.md']) {
      rmSync(join(target, file), { force: true });
    }
  }
  if (task.skill !== null && !existsSync(skill)) throw new Error('Skill saknas i den fastställda committen.');
  const traces = resolve('matning/korningar');
  mkdirSync(traces, { recursive: true });
  const trace = resolve(traces, `${name}.jsonl`);
  if (trace.startsWith(root) === false || trace.startsWith(target)) throw new Error('Ogiltig spårplats.');

  return trace;
}

async function main(): Promise<void> {
  const binary = locateCodex();
  const help = spawnSync(binary, ['exec', '--help'], { encoding: 'utf8', windowsHide: true });
  if (help.status !== 0) throw new Error('Codex exec --help misslyckades; körning stoppad.');
  for (const flag of ['--json', '--ephemeral', '--model', '--config', '--sandbox', '--cd', '--output-last-message']) {
    if (!help.stdout.includes(flag)) throw new Error(`Installerad Codex saknar verifierad flagga ${flag}.`);
  }
  for (const task of config) {
    if (task.model !== modelId || !task.reasoning_effort || task.commit !== '57e3d63' || task.repetitioner !== 3) {
      throw new Error('Uppgiftsfilen avviker från fastställd modell, effort, commit eller antal.');
    }
  }
  const [selection = '', runNumberText = ''] = process.argv.slice(2);
  const selected = config.filter((task) => !selection || task.namn === selection);
  if (!selected.length) throw new Error('Ange variantnamn us2-med eller us2-utan.');
  for (const task of selected) {
    const numbers = runNumberText ? [Number(runNumberText)] : Array.from({ length: task.repetitioner }, (_, i) => i + 1);
    for (const i of numbers) {
      if (!Number.isInteger(i) || i < 1 || i > task.repetitioner) throw new Error('Ogiltigt körningsnummer.');
      const trace = prepare(task, i);
      const cwd = resolve('.arbetskopior', `${task.namn}-${i}`);
      const answer = resolve('matning/korningar', `${task.namn}-${i}.md`);
      const args = [
        '--no-daemon', '--ask-for-approval', 'on-request', 'exec', '--json', '--ephemeral',
        '--model', modelId, '-c', `model_reasoning_effort="${task.reasoning_effort}"`,
        '--sandbox', 'read-only', '-C', cwd, '--output-last-message', answer, task.prompt,
      ];
      await new Promise<void>((ok, fail) => {
        const child = spawn(binary, args, { cwd, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
        const out = createWriteStream(trace, { flags: 'wx' });
        child.stdout.pipe(out);
        child.on('error', fail);
        child.on('close', (code) => out.end(() => code === 0 ? ok() : fail(new Error(`Codex avslutades med kod ${code}; spår: ${trace}`))));
      });
    }
  }
}

type VgRunMeta = {
  runId: string;
  baseCommit: string;
  startedAt: string;
  durationMs: number;
  exitCode: number | null;
  inputTokens: number | null;
  outputTokens: number | null;
  traceFile: string;
  answerFile: string;
};

const vgTask = JSON.parse(readFileSync('matning/vg-uppgift.json', 'utf8')) as VgUppgift;

function parseUsage(traceFile: string): { inputTokens: number | null; outputTokens: number | null } {
  const rows = readFileSync(traceFile, 'utf8').split(/\r?\n/).filter((line) => line.trim());
  let latest: { inputTokens: number | null; outputTokens: number | null } = {
    inputTokens: null,
    outputTokens: null,
  };
  for (const row of rows) {
    const event = JSON.parse(row) as { type?: string; usage?: Record<string, unknown> };
    if (event.type !== 'turn.completed' || !event.usage) continue;
    latest = {
      inputTokens: Number.isFinite(event.usage.input_tokens) ? Number(event.usage.input_tokens) : null,
      outputTokens: Number.isFinite(event.usage.output_tokens) ? Number(event.usage.output_tokens) : null,
    };
  }
  return latest;
}

function prepareVg(runId: string): { cwd: string; trace: string; answer: string; meta: string } {
  const target = resolve('.arbetskopior', runId);
  if (!target.startsWith(`${root}${process.platform === 'win32' ? '\\' : '/'}`)) {
    throw new Error('VG-körkopian hamnar utanför projektet.');
  }
  if (existsSync(target)) throw new Error(`VG-körkopia finns redan; avbryter utan att radera den: ${target}`);

  mkdirSync(resolve('.arbetskopior'), { recursive: true });
  const artifactDir = resolve('matning/korningar');
  mkdirSync(artifactDir, { recursive: true });
  const trace = resolve(artifactDir, `${runId}.jsonl`);
  const answer = resolve(artifactDir, `${runId}.md`);
  const meta = resolve(artifactDir, `${runId}.meta.json`);
  if ([trace, answer, meta].some(existsSync)) {
    throw new Error(`VG-resultat finns redan för ${runId}; avbryter utan att skriva över.`);
  }

  run(['worktree', 'add', '--detach', target, vgTask.commit]);
  return { cwd: target, trace, answer, meta };
}

async function runVg(index: number): Promise<void> {
  if (vgTask.commit !== '25e9964' || vgTask.repetitioner !== 5 || vgTask.namn !== 'vg-frakt' ||
      vgTask.model !== modelId || vgTask.sandbox !== 'workspace-write' || !vgTask.reasoning_effort || !vgTask.prompt) {
    throw new Error('matning/vg-uppgift.json avviker från fastställd VG-konfiguration.');
  }
  const binary = locateCodex();
  const help = spawnSync(binary, ['exec', '--help'], { encoding: 'utf8', windowsHide: true });
  if (help.error || help.status !== 0) throw new Error('Codex exec --help misslyckades; VG-körning stoppad.');
  for (const flag of ['--json', '--ephemeral', '--model', '--sandbox', '--output-last-message']) {
    if (!help.stdout.includes(flag)) throw new Error(`Installerad Codex saknar verifierad flagga ${flag}.`);
  }

  const runId = `vg-frakt-${index}`;
  const paths = prepareVg(runId);
  const startedAt = new Date().toISOString();
  const start = performance.now();
  const args = [
    '--no-daemon', '--ask-for-approval', 'on-request', 'exec', '--json', '--ephemeral',
    '--model', vgTask.model, '-c', `model_reasoning_effort="${vgTask.reasoning_effort}"`,
    '--sandbox', vgTask.sandbox, '-C', paths.cwd, '--output-last-message', paths.answer, vgTask.prompt,
  ];

  let exitCode: number | null = null;
  await new Promise<void>((resolvePromise, rejectPromise) => {
    const child = spawn(binary, args, { cwd: paths.cwd, stdio: ['ignore', 'pipe', 'inherit'], windowsHide: true });
    const out = createWriteStream(paths.trace, { flags: 'wx' });
    child.stdout.pipe(out);
    child.on('error', (error) => rejectPromise(error));
    child.on('close', (code) => {
      exitCode = code;
      out.end(() => resolvePromise());
    });
  });

  const durationMs = Math.round(performance.now() - start);
  const usage = existsSync(paths.trace)
    ? parseUsage(paths.trace)
    : { inputTokens: null, outputTokens: null };
  const result: VgRunMeta = {
    runId,
    baseCommit: vgTask.commit,
    startedAt,
    durationMs,
    exitCode,
    ...usage,
    traceFile: paths.trace,
    answerFile: paths.answer,
  };
  writeFileSync(paths.meta, `${JSON.stringify(result, null, 2)}\n`, { flag: 'wx' });
  if (exitCode !== 0) throw new Error(`Codex avslutades med kod ${exitCode}; körningen finns i ${paths.meta}`);
}

async function mainVg(): Promise<void> {
  const [runNumberText, ...extra] = process.argv.slice(3);
  const index = Number(runNumberText);
  if (extra.length || !Number.isInteger(index) || index < 1 || index > vgTask.repetitioner) {
    throw new Error('Användning: npm run matning -- --vg <körningsnummer 1–5>');
  }
  await runVg(index);
}

const isVgMode = process.argv[2] === '--vg';
(isVgMode ? mainVg() : main()).catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Mätning stoppad: ${message}`);
  process.exitCode = 1;
});
