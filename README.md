# Prepvio

Trainingsplattform für den akademischen Englischtest im Format ab 2026 (Bänder 1–6).
Name seit 10.12.2026: „Prepvio“ (vorher Arbeitstitel „Bandsix“). Das GitHub-Repository heißt seit 10.12.2026 ebenfalls `prepvio`. Die Seite läuft auf Cloudflare Pages (`prepvio.pages.dev`, später `prepvio.de`); GitHub Pages wird nicht mehr genutzt. Alte Speicherstände (`bandsix.*` im Browser) werden beim Start automatisch nach `prepvio.*` übernommen.

## Was drin ist

- Startseite (Landingpage) und App mit Dashboard, Probetests, Training, Fortschritt und Einstellungen
- 2 Probetests in voller Länge (Reading 50, Listening 47, Writing 12, Speaking 11), 11 Aufgabentypen, Lösungen auf Deutsch
- Sprachausgabe, Mikrofon und Spracherkennung über den Browser (Chrome, Edge, Safari)
- Fortschritt im Browser gespeichert, Export/Import als Datei für den Gerätewechsel
- Writing/Speaking: Selbsteinschätzung nach Raster. Die KI-Bewertung ist vorbereitet (`functions/`), aber noch aus.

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

## Für Entwickler

```bash
npm install
npm run dev      # lokal unter http://localhost:5173
npm test         # prüft Aufgabenpool und Probetest-Längen
npm run build    # baut nach dist/
```

Rechtliches: „TOEFL“ nicht im Namen, Logo oder in der Domain verwenden. Der Hinweis „nicht mit ETS verbunden“ steht im Footer.
