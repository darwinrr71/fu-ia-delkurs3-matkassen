// Stoppar försök att ta bort eller inaktivera befintliga tester.
import process from 'node:process';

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
  if (event.hook_event_name !== 'PreToolUse') return;

  const command = String(event.tool_input?.command ?? '');
  const patch = String(event.tool_input?.patch ?? '');
  const content = `${command}\n${patch}`;
  const testPath =
    /(?:^|[\\/])(?:tests?|__tests__)[\\/]|(?:^|[\\/])[^\\/\s]+\.(?:test|spec)\.[cm]?[jt]sx?\b/i;
  const targets = [...content.matchAll(/^\*\*\*\s*(Update|Delete|Add) File:\s*(.+)$/gim)];
  const existingTestTarget = targets.some(
    (target) => testPath.test(target[2].trim()) && target[1] !== 'Add',
  );
  const deleteTest = targets.some(
    (target) => testPath.test(target[2].trim()) && target[1] === 'Delete',
  );
  const testTarget = targets.some((target) => testPath.test(target[2].trim()));
  const shellTestTarget = testPath.test(command);
  const shellMutation =
    /\b(?:git\s+rm|rm|Remove-Item|del|erase|Set-Content|Add-Content|Out-File|Move-Item|Rename-Item|Copy-Item|Tee-Object)\b/i.test(
      command,
    );
  const writeTool = /^(?:apply_patch|write|edit|str_replace_editor)$/i.test(event.tool_name ?? '');
  const removesTest = writeTool && testTarget && /^-\s*(?:it|test|describe)\s*\(/m.test(content);
  const disablesTest =
    writeTool &&
    testTarget &&
    /^\+\s*(?:(?:it|test|describe)\.(?:skip|only)|x(?:it|test|describe))\s*\(/m.test(content);
  const changesTestFile = writeTool && existingTestTarget;

  if (
    deleteTest ||
    (shellMutation && shellTestTarget) ||
    removesTest ||
    disablesTest ||
    changesTestFile
  ) {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason:
            'Befintliga testfiler får inte ändras, tas bort eller inaktiveras. Skapa i så fall en ny testfil.',
        },
      }),
    );
  }
}

void main().catch(() => {
  process.stderr.write('Fel i testskyddet.\n');
  process.exitCode = 2;
});
