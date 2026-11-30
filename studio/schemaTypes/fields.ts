import { defineArrayMember, defineField } from 'sanity';

/** Bild mit Hotspot (Zuschnitt) und Pflicht-Alternativtext. */
export function bildField(name: string, title: string, options: { required?: boolean; description?: string } = {}) {
  return defineField({
    name,
    title,
    description: options.description,
    type: 'image',
    options: { hotspot: true },
    fields: [
      defineField({
        name: 'alt',
        title: 'Alternativtext',
        type: 'string',
        description: 'Kurze Bildbeschreibung für Screenreader und Suchmaschinen.',
        validation: (rule) => rule.required(),
      }),
    ],
    validation: options.required ? (rule) => rule.required() : undefined,
  });
}

/** Rich Text mit Überschriften, Listen, Links und Bildern. */
export function richTextField(name: string, title: string) {
  return defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          { title: 'Normal', value: 'normal' },
          { title: 'Überschrift', value: 'h2' },
          { title: 'Zwischentitel', value: 'h3' },
          { title: 'Zitat', value: 'blockquote' },
        ],
      }),
      defineArrayMember({
        type: 'image',
        options: { hotspot: true },
        fields: [
          defineField({ name: 'alt', title: 'Alternativtext', type: 'string' }),
          defineField({ name: 'legende', title: 'Bildlegende', type: 'string' }),
        ],
      }),
    ],
  });
}

/** Dokument-ID ohne Entwurfs-/Versions-Präfix («drafts.x» und «versions.<release>.x» → «x»). */
export function publizierteId(id: string | undefined): string | undefined {
  return id?.replace(/^drafts\./, '').replace(/^versions\.[^.]+\./, '');
}

const SLUG_FORMAT = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * Adresse (URL) eines Dokuments.
 * - `reserviert`: Adressen, die die Website selbst belegt (feste Routen, Weiterleitungen).
 * - `gesperrtFuerId`: Bei diesem Dokument lässt sich die Adresse nicht ändern (z. B. Startseite).
 */
export function slugField(source: string, options: { reserviert?: string[]; gesperrtFuerId?: string } = {}) {
  const { reserviert = [], gesperrtFuerId } = options;
  return defineField({
    name: 'slug',
    title: 'Adresse (URL)',
    type: 'slug',
    description:
      'Wird aus dem Titel erzeugt (Knopf «Generieren»). Nach dem Veröffentlichen nicht mehr ändern, sonst funktionieren Links nicht mehr.',
    options: { source, maxLength: 96 },
    readOnly: gesperrtFuerId ? ({ document }) => publizierteId(document?._id) === gesperrtFuerId : undefined,
    validation: (rule) =>
      rule.required().custom((slug) => {
        const wert = slug?.current;
        if (!wert) return true;
        if (!SLUG_FORMAT.test(wert)) {
          return 'Nur Kleinbuchstaben, Zahlen und Bindestriche, z. B. «saison-2026-27» (keine Leerzeichen, Umlaute oder Schrägstriche). Am einfachsten «Generieren» klicken.';
        }
        if (reserviert.includes(wert)) {
          return `Die Adresse «${wert}» ist auf der Website schon vergeben. Bitte eine andere wählen.`;
        }
        return true;
      }),
  });
}
