# EHC Wintistars – Website

Club-Website des EHC Wintistars (Winterthur). Astro (statisch) + Sanity (CMS) + Cloudflare Pages.
Hintergrund, Entscheide und Status: [docs/projekt.md](docs/projekt.md).

Live: <https://www.wintistars.ch> (Pages-Adresse: <https://wintistars.pages.dev>) · Studio für Editoren: <https://wintistars.sanity.studio>

## Aufbau

```text
 Editoren ──► Sanity Studio (wintistars.sanity.studio) ──► Sanity (Inhalte, Bilder)
                                    │ Veröffentlichen → Webhook
                                    ▼
 GitHub (Code) ──Push auf main──► Cloudflare Pages ──Build──► www.wintistars.ch (und wintistars.pages.dev)
   │ GitHub Actions: täglicher Rebuild,                ▲
   │ Studio-Deploy                                     │ Spielplan (CSV-Export, kein Konto)
   └───────────────────────────────────────────────────┘ Swiss Ice Hockey (sihf.ch)

 Besucher ──Kontaktformular──► Cloudflare Pages Function ──► E-Mail an den Club
 Domain wintistars.ch: heute bei Wix (inkl. DNS), alte Website läuft dort bis zum Go-live
```

## Systeme und Konten

Hier steht, **welches Konto** welches System besitzt – **nie Passwörter**. Bei jedem Wechsel (neuer Admin, Login umgestellt,
Dienst gekündigt) diese Tabelle im selben Pull Request nachführen.

| System | Wofür | Verwaltung | Konto / Login | Admins | Kosten | Stand |
| --- | --- | --- | --- | --- | --- | --- |
| **GitHub** | Code, Pull Requests, Actions (Rebuild, Studio-Deploy) | <https://github.com/Wintistars> → Repo `website` | Organisation `Wintistars` | `SirSiLves` (Yves) | 0 | ✅ |
| **Cloudflare Pages** | Website hosten, Build, Kontaktformular-Function | <https://dash.cloudflare.com> → Workers & Pages → `wintistars` | Account `fd52f99b603613c078b3bbcf2afb2586`, Login `register@ruosch.me` (Yves, persönlich) | Yves | 0 | ✅ |
| **Sanity** | CMS: Inhalte, Bilder, Studio | <https://www.sanity.io/manage> → Projekt `j2uq9efj` (Organisation `ofwcx1pff`) | Login `register@ruosch.me` (Yves, persönlich) | Yves | 0 (Free; Growth-Trial bis ca. 2026-11-02) | ✅ |
| **Wix** | Alte Website (DNS seit 2026-11-30 bei Cloudflare, Registrar ist Swizzonic) | <https://manage.wix.com> → Website «ehcwintistars» | Login: _zu ergänzen_ | Yves hat Zugriff, weitere: _zu ergänzen_ | ca. 200 CHF/Jahr | Wird nach dem Go-live gekündigt |
| **GMX** | Club-Postfach `ehcwintistars@gmx.ch` (Ziel für `info@wintistars.ch` und das Kontaktformular) | <https://www.gmx.ch> → Mein Account | Konto `ehcwintistars@gmx.ch` (Absendername «EHC Wintistars»); Kontoinhaber und Wiederherstellung noch Michael Holzer (nicht mehr im Club) | Michael Holzer, Yves | 0 (FreeMail) | ✅ in Gebrauch, Konto absichern (siehe projekt.md Punkt 12) |
| **Resend** | Versand des Kontaktformulars (E-Mail an das Club-Postfach) | <https://resend.com> → API keys | Konto `ehcwintistars@gmx.ch`; Domain `wintistars.ch` verifiziert (2026-11-30, Region Irland), Absender `website@wintistars.ch` | Yves | 0 (Free) | ✅ seit 2026-11-28 |
| **Swizzonic** (Domain-Registrar) | `wintistars.ch`, bezahlt bis 2028-11-30, automatische Verlängerung; Nameserver zeigen auf Cloudflare | <https://controlpanel.swizzonic.ch> (klassisches Control Panel) | Konto von Marco Wick (Kundennummer MW171-CH), Konto-E-Mail `ehcwintistars@gmx.ch`; Einmal-Code per E-Mail für DNS- und Kontoänderungen | Marco Wick, Yves | _zu ergänzen_ | ✅ in Gebrauch, Zwei-Faktor noch aus |
| **Swiss Ice Hockey** | Spielplan Meisterschaft (öffentlicher CSV-Export) | Link in Studio → Spielplan → Einstellungen | Kein Konto nötig | – | 0 | ✅ |

**Ziel:** Alle Konten laufen auf das Club-Konto `ehcwintistars@gmx.ch`, und jedes System
hat mindestens **zwei Admins** (Yves + jemand vom Vorstand). Sobald das GMX-Konto abgesichert ist, die Logins von Sanity, Cloudflare
und GitHub umstellen und die Tabelle nachführen.

**Passwörter** gehören nicht ins Repo. Ablage: _noch offen_ – Empfehlung: Passwortmanager mit gemeinsamem Club-Tresor
(z. B. Bitwarden-Organisation), auf den mindestens zwei Personen Zugriff haben.

### Tokens, Secrets, Hooks

Werte stehen nie im Repo. Website-Build und `npm run dev` brauchen keine davon.

| Name | Wo gespeichert | Rechte | Wofür |
| --- | --- | --- | --- |
| `SANITY_AUTH_TOKEN` (Token «Local Development») | Lokal in `.env` im Repo-Root (Vorlage `.env.example`) | Alle Rollen | Lokale Skripte/CLI (`set -a; source .env; set +a`) |
| `SANITY_AUTH_TOKEN` (Token «GitHub Actions – Studio deploy») | GitHub → Repo `website` → Settings → Secrets | Nur «Deploy Studio» | `.github/workflows/studio-deploy.yml` |
| `CLOUDFLARE_DEPLOY_HOOK` | GitHub → Repo `website` → Settings → Secrets | Löst nur einen Build aus | `.github/workflows/rebuild.yml` (täglicher Rebuild) |
| Deploy-Hook `sanity-publish` | Cloudflare → Pages → `wintistars` → Settings → Builds | Löst nur einen Build aus | Ziel des Sanity-Webhooks |
| Sanity-Webhook «Cloudflare Rebuild» | sanity.io/manage → Projekt → API → Webhooks | – | Rebuild bei Veröffentlichung im Studio |
| GitHub-App «Cloudflare Workers and Pages» | GitHub → Organisation `Wintistars` → Settings → GitHub Apps | Nur Repo `website` | Cloudflare liest den Code |
| `RESEND_API_KEY`, `KONTAKT_AN`, `KONTAKT_VON` | Cloudflare → Pages → `wintistars` → Settings → Variables and Secrets | Senden über Resend | Kontaktformular – `RESEND_API_KEY` (Secret, Resend-Key «Website Kontaktformular», nur Sendezugriff) und `KONTAKT_AN` = `ehcwintistars@gmx.ch` gesetzt (2026-11-28). `KONTAKT_VON` = `Website EHC Wintistars <website@wintistars.ch>` (2026-11-30, Domain bei Resend verifiziert). Nur für Production gesetzt: Preview-Deployments antworten mit 503 |

Tokens verwalten/widerrufen: sanity.io/manage → Projekt → API → Tokens. Den lokalen Token mit allen Rollen nie als
GitHub-Secret verwenden. Die Hook-URLs sind geheim (wer sie kennt, kann Builds auslösen).

## Lokal starten

```bash
nvm use                     # Node 22
npm install
npm --prefix studio install
npm run dev                 # Website: http://localhost:4321
npm run studio              # Studio:  http://localhost:3333
```

Optional für lokale Skripte/CLI mit Schreibrechten in Sanity: `cp .env.example .env` und `SANITY_AUTH_TOKEN` eintragen
(Token aus sanity.io/manage → API → Tokens). `.env` wird nie committet. Übersicht aller Tokens/Secrets:
[Tokens, Secrets, Hooks](#tokens-secrets-hooks).

## Befehle

| Befehl | Zweck |
| --- | --- |
| `npm run dev` | Website lokal |
| `npm run build` | Statischer Build nach `dist/` |
| `npm run check` | Typecheck Website |
| `npm run studio` | Sanity Studio lokal |
| `npm run studio:deploy` | Studio manuell nach wintistars.sanity.studio veröffentlichen |

## Deployment

- **Website:** Cloudflare Pages baut bei jedem Push auf `main` (Framework «Astro», `npm run build`, Output `dist`,
  keine Umgebungsvariablen). Zusätzlich ruft ein Sanity-Webhook beim Veröffentlichen den Deploy-Hook auf, und
  `.github/workflows/rebuild.yml` baut täglich neu (Spielplan/Resultate von Swiss Ice Hockey).
- **Studio:** `.github/workflows/studio-deploy.yml` deployt bei Änderungen unter `studio/` auf `main`.
- GitHub-Secrets: `SANITY_AUTH_TOKEN` (nur Rolle «Deploy Studio»), `CLOUDFLARE_DEPLOY_HOOK`.

## Sicherung der Inhalte

`.github/workflows/sanity-backup.yml` sichert jeden Sonntag alle veröffentlichten Inhalte aus Sanity: `data.ndjson`
(alle Dokumente) und `assets/` (Originalbilder). Die Sicherung liegt 90 Tage als Artefakt unter GitHub → Actions →
«Sanity-Sicherung» → Lauf → Artifacts. Von Hand: Workflow dort mit «Run workflow» starten oder lokal
`node scripts/sanity-backup.mjs` (schreibt nach `sanity-backup/`, braucht kein Token). Entwürfe sind nicht enthalten.

Wiederherstellen (aus `studio/`, mit `npx sanity login`):

- Gelöschte oder überschriebene Dokumente: betroffene Zeilen aus `data.ndjson` in eine Datei kopieren, dann
  `npx sanity dataset import <datei.ndjson> production --replace`. Alles zurückspielen: ganze `data.ndjson` importieren.
- Wurden auch Bilder gelöscht: Die Dateien aus `assets/` im Studio neu hochladen und in den Dokumenten wieder auswählen
  (der Import stellt nur die Dokumente wieder her, nicht die Bilddateien).

## Content-Modell

Siehe [studio/schemaTypes/](studio/schemaTypes/). Die Startseite zeigt die Seite mit der Adresse `home`.
Die Seite «Startseite» (ID `seite-home`) lässt sich im Studio nicht löschen und ihre Adresse nicht ändern.
Der Club hat ein Team: «Teaminfos & Kader» (`team`, Seite `/team/`) und «Spielplan – Einstellungen» (`spielplan`,
SIHF-Link für die Meisterschaftsspiele) gibt es im Studio je genau einmal.
