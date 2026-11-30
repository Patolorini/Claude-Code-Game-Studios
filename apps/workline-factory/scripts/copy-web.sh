#!/usr/bin/env bash
# PROTOTYPE - NOT FOR PRODUCTION
# Builds the game's shareable copy (prototypes/fabbrica-cnc/dist) and puts it in www/, the folder the native apps load.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"; root="$(cd "$here/../.." && pwd)"
( cd "$root" && bash .claude/scripts/one-shot-share.sh prototypes/fabbrica-cnc >/dev/null )
rm -rf "$here/www" && mkdir -p "$here/www" && cp -R "$root/prototypes/fabbrica-cnc/dist/." "$here/www/"
echo "www/ ready: $(find "$here/www" -type f | wc -l) files"
