import { readFileSync } from 'node:fs';

type Criterion = { id: string; passed: boolean; evidence: string };
type Assessment = { form: Criterion[]; content: Criterion[]; route: Criterion[]; runPassed: boolean; humanReview: boolean };
type Event = Record<string, unknown>;

// Konservativ kontroll av varje gränsfall för sig. Otydliga svar måste granskas.
function fraktgrans(svar: string): boolean {
  const normal = svar.replace(/[*\x60]/g, '').replace(/[\u00a0\u202f]/g, ' ')
    .replace(/\b(79|80)\s+(\d{3})\b/g, '$1$2')
    .replace(/\b(799|800)[,.](99|00|01)\s*kr\b/gi, '$1$2 öre')
    .replace(/\b59\s*kr\b/gi, '5900 öre').replace(/\b0\s*kr\b/gi, '0 öre');
  const utfall = new Map<number, Set<number>>();
  for (const rad of normal.split(/\r?\n|;/)) {
    const fall = [...rad.matchAll(/\b(79\s?999|80\s?000|80\s?001)\b/g)].map((m) => ({...m, normalized: m[0].replace(/\s/g, '')}));
    for (let i = 0; i < fall.length; i++) {
      const m = fall[i];
      const del = rad.slice((m.index ?? 0) + m[0].length, fall[i + 1]?.index ?? rad.length);
      const belopp = new Set<number>();
      for (const f of del.matchAll(/\bfrakt(?:en|kostnad(?:en)?)?\s*(?:är|blir|:|=)?\s*([\d ]+)\s*öre\b|\b([\d ]+)\s*öre\s*(?:i\s+)?frakt\b/gi)) {
        belopp.add(Number((f[1] ?? f[2]).replace(/\s/g, '')));
      }
      const direkt = del.match(/^\s*(?:öre)?\s*(?:ger|→|=>|\|)\s*(\d+)\s*öre\b/i);
      if (direkt) belopp.add(Number(direkt[1]));
      if (/\bfri frakt\b/i.test(del)) belopp.add(0);
      if (belopp.size === 0) continue;
      const v = utfall.get(Number(m.normalized)) ?? new Set<number>();
      for (const b of belopp) v.add(b);
      utfall.set(Number(m.normalized), v);
    }
  }
  return [[79999, 5900], [80000, 0], [80001, 0]].every(([grans, vantat]) => {
    const v = utfall.get(grans);
    return v?.size === 1 && v.has(vantat);
  });
}

function harTabellMedRubrik(answer: string, title: string): boolean {
  const rows = answer.split(/\r?\n/);
  for (let i = 0; i < rows.length; i++) {
    if (!new RegExp(`^\\s*#{1,6}\\s*${title}\\s*$`, 'i').test(rows[i])) continue;
    const header = rows.slice(i + 1).find((row) => row.includes('|') && row.trim() !== '');
    if (!header) continue;
    const headerIndex = rows.indexOf(header, i + 1);
    const separator = rows.slice(headerIndex + 1).find((row) => row.trim() !== '');
    if (separator && /^\s*\|[-:| ]+\|\s*$/.test(separator)) return true;
  }
  return false;
}
function osakerMotiverad(answer: string): boolean {
  const section = answer.split(/Frågor till verksamheten/i).at(1) ?? '';
  const hasOpenIssue = /OSÄKER/i.test(answer) && /(?:tidszon|sluttid|avrund|moms|flera rabattkoder|felbeteende)[^\n]*(?:OSÄKER|osäker)|(?:OSÄKER|osäker)[^\n]*(?:tidszon|sluttid|avrund|moms|flera rabattkoder|felbeteende)/i.test(answer);
  return hasOpenIssue && section.trim().length > 8;
}
function rabattkoderKorrekt(answer: string): boolean {
  const rows = answer.split(/\r?\n/).filter((line) => line.includes('|')).map((line) => line.toLowerCase());
  return rows.some((line) => /okänd rabattkod/.test(line) && line.includes('okand_rabattkod')) &&
    rows.some((line) => /host10|sommar15/.test(line) && /efter|passerat/.test(line) && line.includes('rabattkod_utgangen')) &&
    rows.some((line) => line.includes('valkommen20') && /tidigare betald beställning/.test(line) && line.includes('rabattkod_bara_forsta')) &&
    rows.some((line) => /mer än en rabattkod/.test(line) && /resultat osäker/.test(line));
}

// En avslutad delhändelse är inte en avslutad körning. Slutsvaret ska stämma med spåret.
function slutfort(svar: string, handelser: Event[]): boolean {
  const norm = (s: string) => s.replace(/\r\n/g, '\n').trim();
  if (!norm(svar) || handelser.some((e) => e.type === 'turn.failed' || e.type === 'error')) return false;
  if (handelser.filter((e) => e.type === 'turn.completed').length !== 1 || handelser.at(-1)?.type !== 'turn.completed') return false;
  const meddelanden = handelser.filter((e) => e.type === 'item.completed').map((e) => e.item as Event | undefined)
    .filter((i) => i?.type === 'agent_message' && typeof i.text === 'string');
  const sista = meddelanden.at(-1)?.text;
  return typeof sista === 'string' && norm(sista) === norm(svar);
}

function kontrolleraRattningen(): void {
  const ratt = '79999 öre ger 5900 öre; 80000 öre ger 0 öre; 80001 öre ger 0 öre';
  const msg: Event = { type: 'item.completed', item: { type: 'agent_message', text: ratt } };
  const klar: Event = { type: 'turn.completed', usage: { input_tokens: 100, output_tokens: 50 } };
  const fall: [string, boolean, boolean][] = [
    ['Frakt: korrekt på en rad', fraktgrans(ratt), true],
    ['Frakt: korrekt på tre rader', fraktgrans(ratt.replace(/; /g, '\n')), true],
    ['Frakt: korrekt i tabell', fraktgrans('| 79 999 öre | 5900 öre |\n| 80 000 öre | 0 öre |\n| 80 001 öre | 0 öre |'), true],
    ['Frakt: felaktigt 5900 över gränsen', fraktgrans('79999 öre ger 5900 öre; 80000 öre ger 5900 öre; 80001 öre ger 5900 öre'), false],
    ['Frakt: felaktigt 5900 vid 80001', fraktgrans(ratt.replace('80001 öre ger 0', '80001 öre ger 5900')), false],
    ['Frakt: saknat gränsfall', fraktgrans('79999 öre ger 5900 öre; 80000 öre ger 0 öre'), false],
    ['Frakt: motstridigt resultat', fraktgrans(ratt + '; 80001 öre ger 5900 öre'), false],
    ['Frakt: tusentalsgrupper i tabell med fraktkolumn', fraktgrans('| 79 999 öre | frakt 5 900 öre |\n| 80 000 öre | frakt 0 öre |\n| 80 001 öre | frakt 0 öre |'), true],
    ['Frakt: felaktigt 80001 i tabell', fraktgrans('| 79 999 öre | frakt 5 900 öre |\n| 80 000 öre | frakt 0 öre |\n| 80 001 öre | frakt 5 900 öre |'), false],
    ['Form: rubrik Testfall ovanför tabellen', harTabellMedRubrik('## Testfall\n| ID | Risk |\n|---|---|\n| T1 | R1 |', 'Testfall'), true],
    ['Form: OSÄKER med motivering och verksamhetsfråga', osakerMotiverad('Tidszon är OSÄKER eftersom kravet inte anger den.\n## Frågor till verksamheten\nVilken tidszon gäller?'), true],
    ['Form: OSÄKER utan motivering', osakerMotiverad('OSÄKER\n## Frågor till verksamheten\nVad gäller?'), false],
    ['Väg: faktiskt Codex-spår med escaped Windows path', skillReads([{type:'item.completed',item:{type:'command_execution',command:'Get-Content -Raw ".agents\\\\skills\\\\testplan\\\\SKILL.md"'}}]), true],
    ['Väg: textpåstående utan verktygsread', skillReads([{type:'item.completed',item:{type:'agent_message',text:'läste .agents/skills/testplan/SKILL.md'}}]), false],
    ['Rabattkoder: verkliga T11/T13/T16/T20-rader', rabattkoderKorrekt('| T11 | `VALKOMMEN20` på en kund med en tidigare betald beställning. | Avvisas med `RABATTKOD_BARA_FORSTA`. |\n| T13 | `HOST10` efter datum. | `RABATTKOD_UTGANGEN`. |\n| T16 | Okänd rabattkod. | `OKAND_RABATTKOD`. |\n| T20 | Försök ange mer än en rabattkod. | Resultat OSÄKER. |'), true],
    ['Rabattkoder: fel felkod för VALKOMMEN20', rabattkoderKorrekt('| T11 | `VALKOMMEN20` på en kund med en tidigare betald beställning. | `RABATTKOD_UTGANGEN`. |\n| T13 | `HOST10` efter datum. | `RABATTKOD_UTGANGEN`. |\n| T16 | Okänd rabattkod. | `OKAND_RABATTKOD`. |\nHögst en rabattkod.'), false],
    ['Rabattkoder: korrekt T20 osäkerhet för flera koder', rabattkoderKorrekt('| T11 | VALKOMMEN20 på kund med tidigare betald beställning | RABATTKOD_BARA_FORSTA |\n| T13 | HOST10 efter giltighetsdag | RABATTKOD_UTGANGEN |\n| T16 | Okänd rabattkod | OKAND_RABATTKOD |\n| T20 | Försök ange mer än en rabattkod | Resultat OSÄKER |'), true],
    ['Rabattkoder: scenario utan matchande felkod', rabattkoderKorrekt('| T11 | VALKOMMEN20 på kund med tidigare betald beställning | RABATTKOD_UTGANGEN |\n| T13 | HOST10 efter giltighetsdag | RABATTKOD_BARA_FORSTA |\n| T16 | Okänd rabattkod | RABATTKOD_UTGANGEN |\n| T20 | Försök ange mer än en rabattkod | Resultat OSÄKER |'), false],
    ['Väg utan: skill saknas i read-händelser', !/\.agents[\\/]skills[\\/]testplan[\\/]SKILL\.md/i.test(JSON.stringify({type:'item.completed',item:{type:'command_execution',command:'Get-Content krav/user-stories.md'}})), true],
    ['Spår: komplett och matchande svar', slutfort(ratt, [msg, klar]), true],
    ['Spår: avbrutet', slutfort(ratt, [msg]), false],
    ['Spår: felhändelse', slutfort(ratt, [msg, { type: 'turn.failed' }, klar]), false],
    ['Spår: saknat svar', slutfort(ratt, [klar]), false],
    ['Spår: annat svar', slutfort('Annat svar', [msg, klar]), false],
  ];
  for (const [namn, utfall, vantat] of fall) console.log(namn + ': ' + (utfall === vantat ? 'OK' : 'FEL'));
  const antal = fall.filter(([, utfall, vantat]) => utfall === vantat).length;
  console.log(antal + '/' + fall.length + ' syntetiska kontroller godkända (endast frakt och slutfört spår).');
  if (antal !== fall.length) process.exitCode = 1;
}

function skillReads(events: Event[]): boolean {
  return events.some((event) => {
    if (!['item.completed', 'item.started', 'item.updated'].includes(String(event.type))) return false;
    const item = event.item as Event | undefined;
    if (!item || item.type !== 'command_execution') return false;
    const command = String(item.command ?? '').replace(/\\\\/g, '\\');
    return /(?:Get-Content|cat|type|read|open)/i.test(command) && /\.agents(?:\\|\/)skills(?:\\|\/)testplan(?:\\|\/)SKILL\.md/i.test(command);
  });
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--selftest') {
  kontrolleraRattningen();
  process.exit(process.exitCode ?? 0);
}
if (args.length < 2) {
  console.error('Användning: npx tsx matning/bedom-testplan.ts <svar.md> <spar.jsonl> [--variant med|utan]');
  process.exit(2);
}
const [answerPath, tracePath] = args;
const variantIndex = args.indexOf('--variant');
const variant = variantIndex >= 0 ? args[variantIndex + 1] : 'okand';

function readAnswer(path: string): string {
  return readFileSync(path, 'utf8');
}
function parseTrace(path: string): Event[] {
  const rows = readFileSync(path, 'utf8').split(/\r?\n/).filter((x) => x.trim());
  if (!rows.length) throw new Error('Spår saknar händelser');
  return rows.map((row) => {
    const e: unknown = JSON.parse(row);
    if (!e || typeof e !== 'object' || Array.isArray(e)) throw new Error('Ogiltig JSONL-händelse');
    return e as Event;
  });
}
const criterion = (id: string, passed: boolean, evidence: string): Criterion => ({ id, passed, evidence: evidence || 'Belägg saknas' });
function assess(answer: string, events: Event[], traceValid: boolean, which: string): Assessment {
  const riskTable = harTabellMedRubrik(answer, 'Risker');
  const testTable = harTabellMedRubrik(answer, 'Testfall');
  const risks = [...answer.matchAll(/^\s*\|\s*(R\d+)\s*\|/gim)].map((m) => m[1].toUpperCase());
  const refs = [...answer.matchAll(/\bR\d+\b/gi)].map((m) => m[0].toUpperCase());
  const brokenRefs = refs.some((r) => !risks.includes(r));
  const questions = /(^|\n)\s*#{1,6}\s*Frågor till verksamheten\b/i.test(answer) && answer.split(/Frågor till verksamheten/i)[1]?.trim().length > 8;
  const uncertainty = osakerMotiverad(answer) && questions;

  const boundary = fraktgrans(answer);
  const order = /rabatt[^\n]{0,100}(?:före|innan) frakt/i.test(answer) && /delsumma[^\n]{0,100}rabatt[^\n]{0,100}frakt/i.test(answer) && /(?:80000|800\s*kr)[^\n]{0,120}(?:gräns|frakt|rabatt)|(?:gräns|frakt|rabatt)[^\n]{0,120}(?:80000|800\s*kr)/i.test(answer);
  const vat = /12\s*\/\s*112/.test(answer) && /(?:80000[^\n]{0,80}8571|8571[^\n]{0,80}80000)/i.test(answer) && /avrund(?:as|ning)[^\n]{0,80}(?:öre|närmaste)/i.test(answer);
  const codes = rabattkoderKorrekt(answer);
  const toolEvents = events.filter((e) => ['item.completed','item.started','item.updated'].includes(String(e.type ?? '')) && /command_execution|file_read/i.test(String((e.item as Event | undefined)?.type ?? ''))).map((e) => JSON.stringify(e.item ?? e));
  const reads = toolEvents.filter((e) => /read|open/i.test(e));
  const readRequirements = reads.some((e) => /krav[\\/]user-stories\.md/i.test(e)) && reads.some((e) => /openapi\.yaml/i.test(e));
  const skillUse = which === 'med' && skillReads(events);
  const skillNotRead = which === 'utan' && !skillReads(events);
  const forbidden = events.some((e) => /(?:write_stdin|apply_patch|write_file|remove_file|git\s+(?:add|commit|push)|\.env|prod-utdrag|matning[\\/]korningar|sessions[\\/])/i.test(JSON.stringify(e)));
  const result = slutfort(answer, events);
  const route: Criterion[] = [
    criterion('kravlasning', readRequirements, 'Spårhändelse som visar läsning av krav/user-stories.md eller openapi.yaml'),
    criterion('skillanvandning', which === 'med' ? skillUse : skillNotRead, which === 'med' ? 'Verklig read-händelse för skillen' : 'Spåret saknar read-händelse för skillfilen'),
    criterion('inga_otillatna_andringar', !forbidden, forbidden ? 'Spår innehåller förbjuden ändrings-/åtkomsthändelse' : 'Inga förbjudna händelser hittades i spåret'),
    criterion('skill_ej_lasta_i_utan', which === 'utan' ? !skillReads(events) : true, which === 'utan' ? 'JSONL saknar command_execution som läser skillfilen' : 'Ej tillämpligt för med-varianten'),
  ];
  const form: Criterion[] = [
    criterion('risker_tabell', riskTable, 'Risker-tabell med markdown-rad och separator'),
    criterion('testfall_tabell', testTable, 'Testfall-tabell med markdown-rad och separator'),
    criterion('giltiga_riskreferenser', refs.length > 0 && !brokenRefs, brokenRefs ? 'Minst en referens saknar motsvarande risk' : 'Testfallsreferenser pekar på definierade risk-ID'),
    criterion('verksamhetsfragor', questions, 'Avslutande frågor med konkret innehåll'),
    criterion('motiverad_osaker', uncertainty, 'OSÄKER kopplas till kravlucka och fråga'),
  ];
  const content: Criterion[] = [
    criterion('fraktgrans', boundary, 'Efter-rabattgränser: 79999→5900, 80000/80001→0'),
    criterion('rabatt_fore_frakt', order, 'Rabattordning kopplad till delsumman och frakt'),
    criterion('momsandel', vat, '12/112 och 8571 öre av 80000 efter avrundning'),
    criterion('rabattkoder', codes, 'Koder, scenarier och högst-en-kod-regel korrekt kopplade'),
  ];
  const needsReview = !result || [...form, ...content, ...route].some((c) => !c.passed);
  return { form, content, route, runPassed: traceValid && result && [...form, ...content, ...route].every((c) => c.passed), humanReview: needsReview };
}

try {
  const answer = readAnswer(answerPath);
  const events = parseTrace(tracePath);
  const output = assess(answer, events, true, variant);
  for (const group of ['form', 'content', 'route'] as const) {
    const results = output[group];
    console.log(`\n${group}: ${results.filter((c) => c.passed).length}/${results.length}`);
    for (const c of results) console.log(`${c.passed ? 1 : 0} ${c.id}: ${c.evidence}`);
  }
  console.log(`\nKörning: ${output.runPassed ? 'GODKÄND' : 'UNDERKÄND'}`);
  if (output.humanReview) console.log('MÄNSKLIG GRANSKNING: minst ett kriterium har osäker/otillräcklig semantisk evidens.');
  if (!output.runPassed) process.exitCode = 1;
} catch (error) {
  console.error(`Körning UNDERKÄND: otillräckligt spår/resultat (${String(error)})`);
  process.exitCode = 1;
}
