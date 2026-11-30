// Erzeugt die Favicons aus dem Vektor-Logo: node docs/logo/favicons.mjs
// Motiv ist die innere Scheibe mit dem Löwen (Mitte 141.73, Radius 97.6 in der 283.46er-Zeichenfläche);
// die Schrift im Ring wäre in diesen Grössen nicht lesbar.
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const QUELLE = new URL('../../public/logo.svg', import.meta.url).pathname;
const ZIEL = new URL('../../public/', import.meta.url).pathname;
const CREME = '#f0e6d4';
const FLAECHE = 283.46;
const MITTE = 141.73;
const RADIUS = 96.6; // knapp innerhalb der braunen Kontur der Scheibe

/** Innere Scheibe als Quadrat in der Kantenlänge `px`; ausserhalb des Kreises transparent, sonst crèmefarben gefüllt */
async function scheibe(px, rund) {
  const gross = 2048;
  const f = gross / FLAECHE;
  const seite = Math.round(RADIUS * 2 * f);
  const ecke = Math.round((MITTE - RADIUS) * f);
  let bild = sharp(QUELLE, { density: (72 * gross) / FLAECHE })
    .resize(gross, gross)
    .extract({ left: ecke, top: ecke, width: seite, height: seite });
  {
    const maske = Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${seite}" height="${seite}"><circle cx="${seite / 2}" cy="${seite / 2}" r="${seite / 2}"/></svg>`,
    );
    bild = sharp(await bild.png().toBuffer()).composite([{ input: maske, blend: 'dest-in' }]);
  }
  let fertig = sharp(await bild.png().toBuffer()).resize(px, px);
  if (!rund) fertig = fertig.flatten({ background: CREME });
  return fertig.png({ compressionLevel: 9 }).toBuffer();
}

/** ICO mit einem eingebetteten PNG */
function ico(png, px) {
  const kopf = Buffer.alloc(22);
  kopf.writeUInt16LE(1, 2);
  kopf.writeUInt16LE(1, 4);
  kopf.writeUInt8(px, 6);
  kopf.writeUInt8(px, 7);
  kopf.writeUInt16LE(1, 10);
  kopf.writeUInt16LE(32, 12);
  kopf.writeUInt32LE(png.length, 14);
  kopf.writeUInt32LE(22, 18);
  return Buffer.concat([kopf, png]);
}

await writeFile(ZIEL + 'favicon.ico', ico(await scheibe(32, true), 32));
await writeFile(ZIEL + 'icon-192.png', await scheibe(192, true));
// iOS rundet die Ecken selbst: vollflächig, ohne Transparenz
await writeFile(ZIEL + 'apple-touch-icon.png', await sharp(await scheibe(180, false)).removeAlpha().png().toBuffer());
console.log('Favicons erzeugt.');
