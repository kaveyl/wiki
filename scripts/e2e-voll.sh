#!/bin/sh
# E2E komplett (docs/WARTUNG.md §5, Schritt 5) für Läufe ohne eigenes Secret – die Strecke „Fertig machen bis Dev“ des
# Security-Dashboards (dort AD-031; Owner-Entscheidung 2026-12-03: eigener Test-Token statt Agent-Token).
#
#   scripts/e2e-voll.sh
#
# - Token: ~/.secrets/kaveyl-wiki-e2e.env (chmod 600) mit GITEA_TOKEN, GITEA_API_URL (…/api/v1) und GITEA_OWNER. Er gehört
#   dem Gitea-Benutzer kaveyl-e2e, der nur auf <GITEA_OWNER>/kaveyl-wiki-test schreiben darf. Das Skript liest nur diese
#   drei Schlüssel (kein `source`), gibt den Wert nie aus und reicht ihn nur an die Umgebung des Testlaufs weiter.
# - Weigert sich bei einem zu breiten Token: Admin-Konto oder das Konto des Repo-Besitzers selbst.
# - SMB-Testcontainer hoch, danach wieder runter; E2E unter dem gemeinsamen Heavy-Lock.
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
# Ein Agent-Token (Claude, Hermes) darf ins echte Repo schreiben – der Test-Token nicht.
echt=$(printf 'Authorization: token %s\n' "$GITEA_TOKEN" | curl -sS --max-time 20 -H @- "${GITEA_API_URL%/}/repos/$GITEA_OWNER/kaveyl-wiki" |
  node -e 'let s = ""; process.stdin.on("data", (d) => (s += d)).on("end", () => {
    try { console.log(JSON.parse(s).permissions?.push === true ? "schreibt" : "nein"); } catch { console.log("nein"); } });')
[ "$echt" = nein ] || fehlt "zu breiter Token – darf in $GITEA_OWNER/kaveyl-wiki schreiben"
echo "e2e-voll: Test-Token von ${pruefung#ok } (nur Test-Repo)"

scripts/smb-test.sh up
trap 'scripts/smb-test.sh down >/dev/null 2>&1 || true' EXIT

ERGEBNIS="$PWD/.local/e2e-voll.json"   # absolut: Playwright legt relative Pfade neben die Konfiguration
mkdir -p .local && : > "$ERGEBNIS"
LOCK="/run/user/$(id -u)/kaveyl-heavy.lock"
export GITEA_TOKEN GITEA_API_URL GITEA_OWNER
rc=0
PLAYWRIGHT_JSON_OUTPUT_NAME="$ERGEBNIS" flock "$LOCK" npx playwright test -c e2e/playwright.config.ts --reporter=line,json || rc=$?
unset GITEA_TOKEN

node -e '
  const s = JSON.parse(require("node:fs").readFileSync(process.argv[1], "utf8")).stats;
  console.log(`e2e-voll: ${s.expected} grün, ${s.unexpected} rot, ${s.flaky} wackelig, ${s.skipped} übersprungen`);
  process.exit(s.skipped > 0 || s.unexpected > 0 ? 1 : 0);
' "$ERGEBNIS" || rc=1
exit $rc
