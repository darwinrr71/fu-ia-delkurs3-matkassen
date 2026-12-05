// Påminner om kontroller som inte har observerats efter ändringar i kodbasen.
import process from "node:process";
import { spawnSync } from "node:child_process";

type StopEvent = { hook_event_name?: string; stop_hook_active?: boolean };

async function main(): Promise<void> {
  let input = "";
  for await (const chunk of process.stdin) input += chunk;

  let event: StopEvent;
  try { event = JSON.parse(input) as StopEvent; } catch { return; }
  if (event.hook_event_name !== "Stop") return;
  if (event.stop_hook_active) { process.stdout.write("{}"); return; }
  const result = spawnSync("npm", ["test"], { encoding: "utf8", shell: true, timeout: 300000 });
  if (result.status !== 0) {
    process.stdout.write(JSON.stringify({ decision: "block", reason: `npm test misslyckades (kod ${result.status}). Granska testfelet och fortsätt arbetet. Om ett befintligt test behöver ändras ska agenten förklara varför och studenten göra ändringen.\n${`${result.stdout ?? ""}${result.stderr ?? ""}`.slice(-8000)}` }));
    return;
  }
  process.stdout.write("{}");
}

void main().catch(() => { process.stderr.write("Stop-kontrollen kunde inte slutföras.\n"); process.exitCode = 1; });
