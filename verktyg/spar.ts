import { readFileSync } from 'node:fs';

const file = process.argv[2];
if (!file) {
  console.error('Användning: npm run spar -- <spårfil.jsonl>');
  process.exit(1);
}

let count = 0;
try {
  for (const [i, line] of readFileSync(file, 'utf8').split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const event = JSON.parse(line) as Record<string, unknown>;
    count++;
    const type = String(event.type ?? event.kind ?? 'okänd');
    const payload = (event.item ?? event.message ?? event) as Record<string, unknown>;
    if (type === 'item.completed' || type === 'item.started' || type === 'item.updated') {
      const item = (payload as { type?: string; text?: string; command?: string; name?: string });
      console.log(`${String(i + 1).padStart(4)} ${type.padEnd(16)} ${item.type ?? ''} ${item.name ?? item.command ?? item.text ?? ''}`);
    } else {
      console.log(`${String(i + 1).padStart(4)} ${type}`);
    }
  }
} catch (error) {
  console.error(`Ogiltigt eller oläsbart JSONL-spår efter ${count} händelser: ${String(error)}`);
  process.exit(1);
}
if (count === 0) {
  console.error('Spåret saknar händelser; körningen kan inte bedömas som godkänd.');
  process.exit(1);
}
