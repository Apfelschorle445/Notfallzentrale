# Notfallzentrale

Notfallzentrale für Notruf Hamburg RP.

## Lokal starten

Voraussetzungen: Node.js 20+ und Docker.

```sh
npm install
npx supabase start
npx supabase status
```

Lege `.env.local` anhand von `.env.example` an. Setze `VITE_SUPABASE_URL` auf
die lokale API-Adresse (standardmäßig `http://127.0.0.1:54321`) und
`VITE_SUPABASE_ANON_KEY` auf den lokalen `anon`-Key aus `supabase status`.
Die Migration unter `supabase/migrations` wird beim Start der lokalen Datenbank
angewendet.

Für Rollenfreigaben kopiere `supabase/functions/.env.example` nach
`supabase/functions/.env`, setze eigene, lange Zugangscodes und starte in einem
zweiten Terminal:

```sh
npx supabase functions serve set-role --env-file supabase/functions/.env
```

Dann starte die Web-App:

```sh
npm run dev
```

Lokale Konten, Tabellen und Authentifizierung liegen in der lokalen Supabase-
Datenbank. `npx supabase stop` beendet den lokalen Stack. Zugangsdaten für ein
gehostetes Supabase-Projekt müssen separat eingerichtet werden; niemals den
Service-Role-Key in `VITE_*`-Variablen oder im Browser verwenden.
