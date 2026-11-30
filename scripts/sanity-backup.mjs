// Sicherung der Sanity-Inhalte: alle veröffentlichten Dokumente (data.ndjson) und alle Originaldateien (Bilder, Dateien).
// Das Dataset ist öffentlich, deshalb braucht es weder Token noch Pakete (nur Node ≥ 22).
// Aufruf: node scripts/sanity-backup.mjs [Zielordner]   – läuft wöchentlich in .github/workflows/sanity-backup.yml
// Wiederherstellen: siehe README → «Sicherung der Inhalte».
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const PROJECT_ID = 'j2uq9efj';
const DATASET = 'production';
const API_VERSION = 'v2026-10-01';

const ziel = process.argv[2] ?? 'sanity-backup';

const res = await fetch(`https://${PROJECT_ID}.api.sanity.io/${API_VERSION}/data/export/${DATASET}`);
if (!res.ok) throw new Error(`Export fehlgeschlagen: HTTP ${res.status}`);
const ndjson = await res.text();

const dokumente = ndjson
  .split('\n')
  .filter((zeile) => zeile.trim())
  .map((zeile) => JSON.parse(zeile));
// Bricht der Export serverseitig ab, steht der Fehler als letzte Zeile im Datenstrom.
const fehler = dokumente.find((d) => d.error && !d._id);
if (fehler) throw new Error(`Export unvollständig: ${JSON.stringify(fehler.error)}`);
if (dokumente.length === 0) throw new Error('Export ist leer – Sicherung abgebrochen.');

await mkdir(join(ziel, 'assets'), { recursive: true });
await writeFile(join(ziel, 'data.ndjson'), ndjson);

const assets = dokumente.filter((d) => (d._type === 'sanity.imageAsset' || d._type === 'sanity.fileAsset') && d.url);
for (const asset of assets) {
  const datei = await fetch(asset.url);
  if (!datei.ok) throw new Error(`Datei ${asset._id} nicht ladbar: HTTP ${datei.status}`);
  // Dateiname wie im Sanity-CDN (z. B. <hash>-5136x3552.jpg), damit er sich dem Dokument zuordnen lässt.
  const name = new URL(asset.url).pathname.split('/').pop();
  await writeFile(join(ziel, 'assets', name), Buffer.from(await datei.arrayBuffer()));
}

const typen = {};
for (const d of dokumente) typen[d._type] = (typen[d._type] ?? 0) + 1;
console.log(`Gesichert nach ${ziel}/: ${dokumente.length} Dokumente, ${assets.length} Dateien`);
console.table(typen);
