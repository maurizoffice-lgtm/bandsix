# Prepvio

Trainingsplattform für den akademischen Englischtest im Format ab 2026 (Bänder 1–6).
Name seit 10.12.2026: „Prepvio“ (vorher Arbeitstitel „Bandsix“). Das GitHub-Repository heißt seit 10.12.2026 ebenfalls `prepvio`. Die Seite läuft auf Cloudflare Pages (`prepvio.pages.dev`, später `prepvio.de`); GitHub Pages wird nicht mehr genutzt. Alte Speicherstände (`bandsix.*` im Browser) werden beim Start automatisch nach `prepvio.*` übernommen.

## Was drin ist

- Startseite (Landingpage) und App mit Dashboard, Probetests, Training, Fortschritt und Einstellungen
- 2 Probetests in voller Länge (Reading 50, Listening 47, Writing 12, Speaking 11), 11 Aufgabentypen, Lösungen auf Deutsch
- Sprachausgabe, Mikrofon und Spracherkennung über den Browser (Chrome, Edge, Safari)
- Fortschritt im Browser gespeichert, Export/Import als Datei für den Gerätewechsel
- Writing/Speaking: KI-Feedback über den eigenen Server (`functions/api/ai.ts`, mit Pass), sonst Selbsteinschätzung nach Raster

Die Aufgaben und die Logik stammen unverändert aus dem Prototyp (`prototype/`). Beim Build kopiert
`scripts/import-prototype.mjs` sie nach `public/legacy/` und ändert nur ein paar Texte (Produktname).
Neue Oberfläche: `index.html`, `src/theme.css`, `src/landing.css`, `public/ext/app-ext.js`.

## Für Mauriz: Umzug auf Cloudflare Pages unter prepvio.de (kostenlos)

Cloudflare baut die Seite direkt aus dem GitHub-Repository und liefert sie unter `prepvio.de` aus.

1. Cloudflare → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → GitHub verbinden und das Repository `prepvio` wählen.
2. Build-Einstellungen: Framework „None“, **Build command** `npm run build`, **Build output directory** `dist`. Unter „Environment variables“ `NODE_VERSION` = `22` setzen. `BASE_PATH` nicht setzen, denn unter der eigenen Domain liegt die Seite im Hauptpfad.
3. Nach dem ersten Build: Projekt → **Custom domains** → `prepvio.de` hinzufügen (und `www.prepvio.de`). Die DNS-Einträge legt Cloudflare selbst an, weil die Domain schon dort liegt.
4. Jede Änderung auf `main` wird danach automatisch veröffentlicht. Der Ordner `functions/` antwortet ohne Schlüssel nur mit „nicht konfiguriert“ und ist damit harmlos, bis die KI-Anbindung scharf geschaltet wird.

## Für Mauriz: Seite bis zum Start sperren

Bis zum Start ist die Seite gesperrt (`functions/_middleware.ts`). Ohne Einstellung sieht jeder nur „Bald geht es los“.
Damit du und Tester trotzdem hineinkommen:

1. Cloudflare → **Workers & Pages** → Projekt **prepvio** → **Settings** → **Variables and Secrets** → **Add**.
2. Typ **Secret**, Name `SITE_PASSWORD`, Wert: ein langes Passwort deiner Wahl. Für **Production** und **Preview** speichern.
3. **Deployments** → beim neuesten Eintrag **⋯ → Retry deployment** (Variablen wirken erst nach einem neuen Build).
4. Beim Öffnen der Seite fragt der Browser nach Benutzername und Passwort: Benutzername egal, Passwort wie oben.

Am Starttag: Variable `SITE_PUBLIC` = `true` anlegen und neu deployen. Dann ist die Seite für alle offen.

## Für Mauriz: Konten einschalten (Datenbank, Mails, Google)

Ohne diese Schritte bleibt „Anmelden“ einfach unsichtbar, die Seite funktioniert trotzdem.

**1. Datenbank (D1) anlegen, Standort EU** (einmalig, kostenlos)
1. Cloudflare → **Storage & databases** → **D1 SQL database** → **Create database**.
2. Name `prepvio`. Bei **Location** → **Specify jurisdiction** → **European Union (EU)** wählen (lässt sich später nicht ändern). **Create**.
3. Workers & Pages → Projekt **prepvio** → **Settings** → **Bindings** → **Add** → **D1 database**: Variable name `DB`, Datenbank `prepvio`. Für Production und Preview speichern.
4. Neu deployen (Deployments → ⋯ → Retry deployment). Die Tabellen legt die Seite beim ersten Aufruf selbst an.

**2. Mails über Resend** (Bestätigung, Passwort vergessen; 3.000 Mails/Monat gratis)
1. resend.com → Konto mit `kontakt@prepvio.de` anlegen → **Domains** → **Add domain** → `prepvio.de`, Region **Ireland (eu-west-1)**.
2. Resend zeigt DNS-Einträge (MX, TXT/SPF, DKIM). Am einfachsten **Sign in to Cloudflare** in Resend klicken, dann trägt Resend sie selbst ein. Sonst jeden Eintrag in Cloudflare → prepvio.de → **DNS** → **Add record** übernehmen. Die bestehende E-Mail-Weiterleitung bleibt unberührt (Resend nutzt die Subdomain `send.prepvio.de`).
3. Resend → **API Keys** → **Create API key** (Permission „Sending access“, Domain prepvio.de) → Schlüssel kopieren.
4. Cloudflare → Projekt prepvio → Settings → Variables and Secrets → **Add**: Typ Secret, Name `RESEND_API_KEY`, Wert = Schlüssel. Neu deployen.

**3. „Mit Google anmelden“** (kostenlos)
1. console.cloud.google.com → neues Projekt `Prepvio`.
2. **APIs & Services** → **OAuth consent screen** → External → App-Name `Prepvio`, Support-Mail `kontakt@prepvio.de`, Domain `prepvio.de`. Scopes: nur `email` und `openid`. Veröffentlichen („Publish app“).
3. **Credentials** → **Create credentials** → **OAuth client ID** → Typ **Web application**. Unter **Authorized redirect URIs** eintragen:
   `https://prepvio.de/api/auth/google/callback` und `https://prepvio.pages.dev/api/auth/google/callback`
4. Client-ID und Client-Secret als Secrets `GOOGLE_CLIENT_ID` und `GOOGLE_CLIENT_SECRET` in Cloudflare eintragen, neu deployen.

So funktioniert das Konto: Anmelden mit E-Mail + Passwort (einmal Bestätigungslink) oder Google. Angemeldet bleibt man 60 Tage ab der letzten Nutzung, höchstens 2 Geräte gleichzeitig (ein drittes meldet das älteste ab). Der Fortschritt aus dem Browser wird beim ersten Anmelden ins Konto übernommen und danach automatisch gesichert. Konto löschen geht unter Einstellungen.

## Pässe, Gutscheine und Probetests

- Pässe gelten pro Test (TOEFL und IELTS getrennt): **Basis** 3 Probetests + Fehlerheft, **Plus** 6 Probetests + Schwächen-Training, **Probetest-Paket** 4 neue Probetests, auch ohne Pass, 30 Tage ab Kauf, **Verlängerung** +30 Tage. Basis → Plus behält das Enddatum. Ein neuer Pass nach Ablauf behält die schon gekauften Probetests und gibt neue dazu. Regeln: `functions/_lib/passes.ts`.
- **Probetests liegen nicht mehr auf der Website.** Der Build trennt sie ab (`functions/_content/`), der Server gibt sie nur nach Pass-Prüfung heraus (`/api/mocks`). Wichtig: Im Repository liegen sie noch unter `prototype/`. Deshalb das Repository auf **privat** stellen.
- **Gutscheine** (für Tester, bis der Shop läuft): Cloudflare → prepvio → Settings → Variables and Secrets → Secret `VOUCHERS`, eine Zeile pro Code: `CODE=test:produkt:anzahl`, z. B.
  ```
  TESTER-TOEFL=toefl:plus:30
  TESTER-IELTS=ielts:plus:30
  ```
  `anzahl` = wie viele Personen den Code einlösen dürfen (jede Person nur einmal). Eingelöst wird unter Einstellungen → „Pass und Gutschein“ (Konto nötig). Der alte Zugangscode `PREPVIO` gilt nicht mehr.

## Für Mauriz: KI-Feedback einschalten (Anthropic)

1. Auf https://console.anthropic.com mit der Geschäfts-E-Mail ein Konto anlegen (eigenes Konto, nicht dein Claude-Abo).
2. **Billing**: Guthaben aufladen (z. B. 20 €) und unter **Limits** ein monatliches Ausgabenlimit setzen (z. B. 30 €). Das ist die Notbremse, falls etwas schiefläuft.
3. **API Keys** → **Create Key**, Name `prepvio`. Den Schlüssel kopieren (er wird nur einmal angezeigt).
4. Cloudflare → prepvio → Settings → Variables and Secrets → **Add** → Typ *Secret*, Name `ANTHROPIC_API_KEY`, Wert einfügen → Save. Danach einmal neu bereitstellen (Deployments → neuester → Retry deployment).

Was der Server erlaubt: KI-Feedback und KI-Aufgaben nur mit aktivem Pass. Im Training gilt das Kontingent des Passes (Basis 15, Plus 40 pro 30 Tage), in Probetests bis zu 8 Bewertungen pro Probetest. Gezieltes Schwächen-Training nur mit Plus. Dazu höchstens 30 Aufrufe pro Stunde und 120 pro Tag pro Konto. Modell: Claude Sonnet 5.5 (≈ 2–3 Cent pro Bewertung).

## Für Entwickler

```bash
npm install
npm run dev      # lokal unter http://localhost:5173
npm test         # prüft Aufgabenpool, Probetest-Längen, Konten (mit node:sqlite statt D1) und die Sperre
npm run build    # baut nach dist/
```

Rechtliches: „TOEFL“ nicht im Namen, Logo oder in der Domain verwenden. Der Hinweis „nicht mit ETS verbunden“ steht im Footer.
