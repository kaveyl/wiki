#!/bin/sh
# E2E komplett (docs/WARTUNG.md §5, Schritt 5) für Läufe ohne eigenes Secret: ein eigener, eng begrenzter Test-Token statt
# eines persönlichen oder Agent-Tokens.
#
#   scripts/e2e-voll.sh
#
# - Token: ~/.secrets/kaveyl-wiki-e2e.env (chmod 600) mit GITEA_TOKEN, GITEA_API_URL (…/api/v1) und GITEA_OWNER. Er gehört
#   dem Gitea-Benutzer kaveyl-e2e, der nur auf <GITEA_OWNER>/kaveyl-wiki-test schreiben darf. Das Skript liest nur diese
#   drei Schlüssel (kein `source`), gibt den Wert nie aus und reicht ihn nur an die Umgebung des Testlaufs weiter.
# - Weigert sich bei einem zu breiten Token: Admin-Konto oder das Konto des Repo-Besitzers selbst.
# - Vorher `npm run build`: das Skript baut nicht, bricht aber ab, wenn Quellcode neuer als der Build ist.
# - Gemeinsames Heavy-Lock, darin SMB-Testcontainer hoch, E2E, danach Container wieder runter.
# - Nichts still überspringen: fehlt etwas oder wurde auch nur ein Test übersprungen, endet das Skript mit Exit 1.
set -eu
cd "$(dirname "$0")/.."
DATEI="$HOME/.secrets/kaveyl-wiki-e2e.env"
fehlt() { echo "e2e-voll: $*" >&2; exit 1; }

[ -f "$DATEI" ] || fehlt "Token-Datei fehlt ($DATEI) – Owner: Gitea-Benutzer kaveyl-e2e + Token anlegen (docs/WARTUNG.md §5)"
[ "$(stat -c %a "$DATEI")" = 600 ] || fehlt "Token-Datei muss chmod 600 haben"
wert() { sed -n "s/^\(export \)\{0,1\}$1=['\"]\{0,1\}\([^'\"]*\)['\"]\{0,1\} *\$/\2/p" "$DATEI" | tail -n 1; }
GITEA_TOKEN=$(wert GITEA_TOKEN); GITEA_API_URL=$(wert GITEA_API_URL); GITEA_OWNER=$(wert GITEA_OWNER)
[ -n "$GITEA_TOKEN" ] && [ -n "$GITEA_API_URL" ] && [ -n "$GITEA_OWNER" ] || fehlt "GITEA_TOKEN, GITEA_API_URL oder GITEA_OWNER fehlt in $DATEI"

# Wem gehört der Token? Header per Standardeingabe, nie als Argument (AGENTS.md §9).
konto=$(printf 'Authorization: token %s\n' "$GITEA_TOKEN" | curl -fsS --max-time 20 -H @- "${GITEA_API_URL%/}/user") ||
  fehlt "Token wird von Gitea nicht angenommen (${GITEA_API_URL%/}/user)"
pruefung=$(printf '%s' "$konto" | node -e '
  let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    const u = JSON.parse(s);
    if (u.is_admin) return console.log("Admin-Konto");
    if (u.login === process.argv[1]) return console.log("Konto des Repo-Besitzers");
    console.log("ok " + u.login);
  });' "$GITEA_OWNER")
case "$pruefung" in ok\ *) ;; *) fehlt "zu breiter Token ($pruefung) – nur ein Konto mit Zugriff auf kaveyl-wiki-test" ;; esac
# Ein Agent-Token (Claude, Hermes) darf ins echte Repo schreiben – der Test-Token nicht. Nur eine klare Antwort zählt als
# „nein“ (404 = kein Zugriff, 200 mit push:false); Zeitüberschreitung, 5xx oder Unlesbares brechen ab (code-002, sec-003).
echt=$(printf 'Authorization: token %s\n' "$GITEA_TOKEN" | curl -sS --max-time 20 -w '\n%{http_code}' -H @- "${GITEA_API_URL%/}/repos/$GITEA_OWNER/kaveyl-wiki" |
  node -e 'let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    const i = s.lastIndexOf("\n"), code = s.slice(i + 1).trim(), body = s.slice(0, i);
    if (code === "404") return console.log("nein");
    if (code !== "200") return console.log("unklar (HTTP " + (code || "–") + ")");
    try { const p = JSON.parse(body).permissions; console.log(p?.push === false ? "nein" : p?.push === true ? "schreibt" : "unklar (ohne permissions)"); }
    catch { console.log("unklar (keine JSON-Antwort)"); } });') || echt="unklar (Abruf fehlgeschlagen)"
case "$echt" in
  nein) ;;
  schreibt) fehlt "zu breiter Token – darf in $GITEA_OWNER/kaveyl-wiki schreiben" ;;
  *) fehlt "Schreibrecht auf $GITEA_OWNER/kaveyl-wiki nicht prüfbar: $echt" ;;
esac
echo "e2e-voll: Test-Token von ${pruefung#ok } (nur Test-Repo)"

# Gemeinsames Heavy-Lock schon vor dem SMB-Testcontainer: Bau, Start und Entfernen des Containers (fester Name) gehören
# zum Lauf, ein zweiter Lauf darf ihn nicht wegräumen (code-001). Gehalten bis zum Ende des Skripts.
LAUFDIR="/run/user/$(id -u)"
[ -d "$LAUFDIR" ] || fehlt "$LAUFDIR fehlt (keine Sitzung des Benutzers) – loginctl enable-linger $(id -un)"
exec 9>"$LAUFDIR/kaveyl-heavy.lock"
flock -n 9 || { echo "Ein anderer schwerer Lauf hält kaveyl-heavy.lock – warte …"; flock -w 3600 9 || fehlt "Heavy-Lock nach 1 h nicht frei – Halter: lslocks | grep kaveyl-heavy"; }

# Die Suite läuft gegen den gebauten Stand (e2e/playwright.config.ts): ist etwas, das in Server- oder Web-Build eingeht,
# neuer als dieser Build, prüfte sie einen anderen Stand (code-003). Tests selbst zählen nicht; unter dem Lock, damit kein
# anderer Lauf währenddessen baut.
[ -f apps/web/dist/index.html ] && [ -f apps/server/dist/server.mjs ] || fehlt "kein Build – erst npm run build"
veraltet() { # <Build-Datei> <Quellen …>
  ziel=$1; shift
  find "$@" -type f ! -name '*.test.ts' ! -name '*.test.tsx' -newer "$ziel" -print 2>/dev/null | head -n 1
}
neuer=$(veraltet apps/server/dist/server.mjs apps/server/src apps/server/package.json packages/core/src package-lock.json)
[ -n "$neuer" ] || neuer=$(veraltet apps/web/dist/index.html apps/web/src apps/web/public examples/incident-agent apps/web/index.html apps/web/vite.config.ts apps/web/package.json \
  packages/core/src package-lock.json docs/BENUTZERHANDBUCH.md docs/API.md docs/handbuch docs/i18n)
[ -z "$neuer" ] || fehlt "Build ist älter als $neuer – erst npm run build"

# Das Lock hält nur dieses Skript (9>&-): ein übrig gebliebener Kindprozess sperrte sonst alle weiteren Läufe.
scripts/smb-test.sh up 9>&-
trap 'scripts/smb-test.sh down >/dev/null 2>&1 9>&- || true' EXIT

ERGEBNIS="$PWD/.local/e2e-voll.json"   # absolut: Playwright legt relative Pfade neben die Konfiguration
mkdir -p .local && : > "$ERGEBNIS"
export GITEA_TOKEN GITEA_API_URL GITEA_OWNER
rc=0
PLAYWRIGHT_JSON_OUTPUT_NAME="$ERGEBNIS" npx playwright test -c e2e/playwright.config.ts --reporter=line,json 9>&- || rc=$?
unset GITEA_TOKEN

node -e '
  const s = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")).stats;
  console.log(`e2e-voll: ${s.expected} grün, ${s.unexpected} rot, ${s.flaky} wackelig, ${s.skipped} übersprungen`);
  process.exit(s.skipped > 0 || s.unexpected > 0 ? 1 : 0);
' "$ERGEBNIS" || rc=1
exit $rc
