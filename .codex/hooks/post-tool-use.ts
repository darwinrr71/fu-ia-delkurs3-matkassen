// Loggar utförda kvalitets- och Git-kontroller utan kommandoutdata eller hemligheter.
import process from 'node:process';
import { spawnSync } from 'node:child_process';

type ToolEvent = {
  hook_event_name?: string;
  tool_name?: string;
  tool_input?: Record<string, unknown>;
};

async function main(): Promise<void> {
  let input = '';
  for await (const chunk of process.stdin) input += chunk;

  let event: ToolEvent;
  try {
    event = JSON.parse(input) as ToolEvent;
  } catch {
    return;
  }
  if (event.hook_event_name !== 'PostToolUse') return;

  const toolInput = event.tool_input ?? {};
  const command = String(toolInput.command ?? '');
  const toolName = event.tool_name ?? '';
  const mutating =
    /^(?:apply_patch|write|edit|str_replace_editor|Bash)$/i.test(toolName) &&
    (/^(?:apply_patch|write|edit|str_replace_editor)$/i.test(toolName) ||
      /\b(?:apply_patch|sed\s+-i|perl\s+-i|tee|cat\s*>|python.*write_text|python.*open\(|Set-Content|Add-Content|Out-File|Remove-Item|Move-Item|Rename-Item|Copy-Item|Tee-Object)\b/i.test(
        command,
      ));
  if (!mutating) return;

  const payload = `${JSON.stringify(toolInput)}\n${String(toolInput.patch ?? '')}`.replaceAll(
    '\\',
    '/',
  );
  if (!/(?:^|["'\s])(?:src|tests\/enhet|tests\/integration)\//m.test(payload)) return;
  const testCommand = 'npm test';
  const result = spawnSync('npm test', { encoding: 'utf8', shell: true, timeout: 300000 });
  if (result.status !== 0) {
    const output = `${result.stdout ?? ''}${result.stderr ?? ''}`;
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          additionalContext: `Automatiskt körda tester misslyckades (${testCommand}, kod ${result.status}).\n${output.slice(-6000)}`,
        },
      }),
    );
  } else {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PostToolUse',
          additionalContext: 'PostToolUse: npm test godkänt.',
        },
      }),
    );
  }
}

void main().catch(() => {
  process.stderr.write('Kunde inte logga verktygskontrollen.\n');
  process.exitCode = 1;
});
