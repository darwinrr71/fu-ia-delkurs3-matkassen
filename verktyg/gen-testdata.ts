import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { generera } from './testdata';

function lasArgument(namn: string, standard: number): number {
  const index = process.argv.indexOf(`--${namn}`);
  if (index === -1) return standard;
  const varde = Number(process.argv[index + 1]);
  if (!Number.isInteger(varde)) throw new Error(`--${namn} måste följas av ett heltal.`);
  return varde;
}

const antal = lasArgument('antal', 200);
const seed = lasArgument('seed', 42);
const data = generera(antal, seed);
const katalog = resolve('testdata');
mkdirSync(katalog, { recursive: true });
writeFileSync(resolve(katalog, 'data.json'), `${JSON.stringify(data, null, 2)}\n`, 'utf8');

const antalKantfall = data.kunder.filter((kund) => kund.kantfall !== null).length;
const antalAllergier = data.kunder.filter((kund) => kund.allergier.length > 0).length;
const kassefordelning = Object.fromEntries(
  (['snabb', 'vego', 'familj'] as const).map((kasse) => [
    kasse,
    data.bestallningar.filter((bestallning) => bestallning.kasse === kasse).length,
  ]),
);

console.log(`Kunder: ${data.kunder.length}`);
console.log(`Beställningar: ${data.bestallningar.length}`);
console.log(`Kantfall: ${antalKantfall} (${((antalKantfall / data.kunder.length) * 100).toFixed(1)} %)`);
console.log(`Kunder med syntetiska allergier: ${antalAllergier}`);
console.log(`Kassefördelning: ${JSON.stringify(kassefordelning)}`);
