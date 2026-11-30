#!/usr/bin/env bash
# PROTOTYPE - NOT FOR PRODUCTION
# Runs the game's check scripts against a local server and prints one line per script.
# Exit code is non-zero if any script prints ERRORS with a non-zero count, a pageerror list, or crashes.
set -u
here="$(cd "$(dirname "$0")" && pwd)"; game="$(cd "$here/.." && pwd)"; port="${PORT:-8765}"
if ! curl -fs "http://127.0.0.1:$port/index.html" >/dev/null 2>&1; then
  ( cd "$game" && python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1 & echo $! > "$here/.server.pid" ); sleep 1; started=1
fi
export NODE_PATH="${NODE_PATH:-$(npm root -g 2>/dev/null)}"
fail=0
for t in qa.js qa2.js vis.t.js walls.t.js off.t.js preload.t.js; do
  out="$(cd "$here" && timeout 300 node "$t" 2>&1)"; rc=$?
  last="$(printf '%s\n' "$out" | tail -2 | tr '\n' ' ')"
  if [ $rc -ne 0 ] || printf '%s' "$out" | grep -Eq 'ERRORS [1-9]|ERR \[[^]]'; then echo "FAIL $t: $last"; fail=1; else echo "ok   $t: $last"; fi
done
[ "${started:-0}" = 1 ] && [ -f "$here/.server.pid" ] && kill "$(cat "$here/.server.pid")" 2>/dev/null && rm -f "$here/.server.pid"
exit $fail
