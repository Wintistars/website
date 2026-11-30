# DNS-Einträge vor dem Go-live (Stand 2026-11-30)

Sicherung der Zone `wintistars.ch` in Cloudflare, **bevor** die Domain auf die neue Website (Cloudflare Pages) umgehängt
wurde. Dient zum Zurückstellen auf die alte Wix-Website.

## Zurück auf Wix (nur diese drei Einträge betreffen die Website)

Alle «DNS only» (graue Wolke), TTL Auto.

| Typ   | Name            | Inhalt             |
| ----- | --------------- | ------------------ |
| A     | `wintistars.ch` | `185.230.63.107`   |
| A     | `wintistars.ch` | `185.230.63.171`   |
| A     | `wintistars.ch` | `185.230.63.186`   |
| CNAME | `www`           | `cdn3.wixdns.net`  |
| CNAME | `m`             | `www86.wixdns.net` |

Vorgehen:

1. Cloudflare → Workers & Pages → `wintistars` → Custom domains: `www.wintistars.ch` und `wintistars.ch` entfernen.
2. Cloudflare → `wintistars.ch` → Rules → Redirect Rules: Regel «Root zu WWW» löschen oder ausschalten.
3. Cloudflare → `wintistars.ch` → DNS → Records: die von Pages angelegten Einträge für `wintistars.ch` und `www` löschen
   (falls noch vorhanden) und die fünf Einträge oben wieder anlegen.

Das funktioniert nur, solange die Wix-Website und die Domain-Verbindung bei Wix noch bestehen.

## Unverändert (E-Mail und Kontaktformular) – nicht anfassen

| Typ   | Name                  | Inhalt                                        |
| ----- | --------------------- | --------------------------------------------- |
| MX    | `wintistars.ch`       | `route1.mx.cloudflare.net` (Priorität 27)     |
| MX    | `wintistars.ch`       | `route2.mx.cloudflare.net` (Priorität 30)     |
| MX    | `wintistars.ch`       | `route3.mx.cloudflare.net` (Priorität 97)     |
| TXT   | `wintistars.ch`       | `v=spf1 include:_spf.mx.cloudflare.net ~all`  |
| TXT   | `cf2024-1._domainkey` | DKIM von Cloudflare Email Routing             |
| TXT   | `resend._domainkey`   | DKIM von Resend                               |
| TXT   | `_dmarc`              | `v=DMARC1; p=none;`                           |
| CNAME | `send`                | `send.forge.rmta.net` (Resend, DNS only)      |
| CNAME | `rsend`               | `rsend-euw1.forge.rmta.net` (Resend, DNS only) |

Die DKIM-Schlüssel sind hier nicht abgedruckt: Cloudflare (Email Routing → «Add missing records») und Resend
(Domains → `wintistars.ch`) zeigen sie jederzeit wieder an.

Nameserver (bei Swizzonic eingetragen): `igor.ns.cloudflare.com`, `penny.ns.cloudflare.com`.
